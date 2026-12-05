'use strict';
/**
 * Compositor da leitura por código (etapas 10–12 sem IA).
 * Usa o dossiê para escrever: narrativa central, resposta a cada pergunta, combinações,
 * numerologia, agrupamentos (quando a modalidade pede), síntese e conselho.
 * Nunca repete a mesma frase em duas partes da leitura.
 */

const { escolher } = require('./combinacoes');
const { textoDoModo } = require('./invertidas');
const { ANOS_PESSOAIS } = require('../numerologia/banco/ciclos');
const S = require('./simbologia');

function minuscula(t) {
  if (!t) return t;
  if (/^(O|A|Os|As) [A-ZÁÉÍÓÚ]/.test(t) || /^[A-ZÁÉÍÓÚ]{2}/.test(t)) return t;
  return t.charAt(0).toLowerCase() + t.slice(1);
}
/** "a" + artigo: o → ao, os → aos, a → à, as → às. */
function contracaoA(t) {
  return String(t).replace(/^(os|as|o|a|um|uma) /, (m, art) => ({ os: 'aos ', as: 'às ', o: 'ao ', a: 'à ', um: 'a um ', uma: 'a uma ' }[art]));
}
function semPonto(t) { return String(t).trim().replace(/[.!?]+$/, ''); }
function frase(t) { const s = String(t).trim(); return /[.!?]$/.test(s) ? s : `${s}.`; }

const ABERTURAS = [
  'Para a pergunta “{q}”, a carta que responde é {c}.',
  '“{q}” — quem responde é {c}.',
  'Em “{r}”, saiu {c}, e ela fala diretamente à pergunta “{q}”.',
];

const MOLDURAS = {
  presente: ['Neste momento, o centro da questão é {e}.', 'Agora, o que está em jogo é {e}.'],
  passado: ['O que vem de trás é {e} — e isso ainda ecoa no presente.', 'A bagagem desta questão é {e}.'],
  base: ['Na raiz da situação está {e}.', 'Por baixo de tudo, a base é {e}.'],
  desafio: ['O ponto de atrito está em {e}.', 'O que mais exige de você aqui é {e}.'],
  recurso: ['A seu favor está {e}.', 'O recurso disponível é {e}.'],
  meta: ['O que se busca tem a forma de {e}.', 'O objetivo, mesmo que não dito, é {e}.'],
  conselho: ['O conselho passa por {e}.', 'A orientação das cartas é trabalhar {e}.'],
  futuro: ['A tendência aponta para {e}.', 'O caminho tende a seguir na direção de {e}.'],
  resultado: ['Para onde tudo tende: {e}.', 'Mantido o rumo atual, o desfecho provável é {e}.'],
  oculto: ['Por baixo da superfície, atua {e}.', 'O que ainda não está à vista é {e}.'],
  esperancas: ['Entre desejo e receio, aparece {e}.', 'O que você espera — e teme — gira em torno de {e}.'],
  eu: ['A sua postura agora tem a marca de {e}.', 'Do seu lado, o que se destaca é {e}.'],
  outro: ['Do lado de fora, chega {e}.', 'O que vem ao seu encontro é {e}.'],
  externo: ['O ambiente traz {e}.', 'As influências ao redor carregam {e}.'],
  tema: ['O fio condutor do período é {e}.', 'A energia que atravessa todo o período é {e}.'],
  periodo: ['Este trecho do período traz {e}.', 'Aqui, o tom é de {e}.'],
  licao: ['A lição tem a forma de {e}.', 'O aprendizado que fica é {e}.'],
  gratidao: ['O que merece reconhecimento é {e}.', 'Vale agradecer por {e}.'],
  desapego: ['O que pede para ir é ligado a {e}.', 'O desapego passa por {e}.'],
  oportunidade: ['A oportunidade tem a forma de {e}.', 'O que se abre é {e}.'],
  foco: ['O foco está em {e}.', 'A prioridade é {e}.'],
};

const REFERENCIA_TIPO = {
  reforco: 'as duas insistem no mesmo ponto, e por isso ele pesa mais',
  complementacao: 'uma completa o que a outra começa',
  contradicao: 'elas puxam em direções diferentes, e essa tensão faz parte da resposta',
  espelhamento: 'uma reflete a outra, como o mesmo tema visto de outro ângulo',
  bloqueio: 'uma trava o fluxo da outra',
  transformacao: 'uma pode se converter na outra',
  progressao: 'uma é o passo seguinte da outra',
  resolucao: 'uma responde ao nó da outra',
  transicao: 'há uma travessia entre elas',
  continuidade: 'é a mesma história em outro estágio',
  ruptura: 'uma rompe o que a outra sustentava',
  'causa-consequencia': 'uma ajuda a explicar a outra',
};

const MOLDURA_CAMPO = {
  aprendizados: 'O aprendizado que fica:', bloqueios: 'O que costuma travar:', oportunidades: 'Como oportunidade:',
  recomecos: 'Como possibilidade à frente:', resistencias: 'A resistência escondida:', desenvolvimentoPessoal: 'Para o seu crescimento:',
  relacionamentos: 'Nas relações:', conselhos: 'O gesto indicado:',
};

const ROTULO_CAMPO = {
  amor: 'na vida afetiva', carreira: 'no trabalho e na carreira', dinheiro: 'nas finanças', trabalho: 'na rotina e no trabalho',
  desenvolvimentoPessoal: 'no seu desenvolvimento pessoal', conselhos: 'no dia de hoje', relacionamentos: 'nas relações',
};

const RESPONSABILIDADE = [
  'Use esta leitura como espelho para refletir, não como sentença: o tarô e a numerologia são ferramentas simbólicas, e decisões importantes merecem também outras fontes e conversas.',
  'Lembre que tarô e numerologia são linguagens simbólicas de autoconhecimento: mostram tendências e perguntas, não destinos fechados. A decisão continua sendo sua.',
];

function comporLeitura(dossie) {
  const sem = dossie.semente;
  const usadas = new Set();
  const usar = (t) => {
    if (!t) return null;
    const k = semPonto(t).toLowerCase();
    if (usadas.has(k)) return null;
    usadas.add(k);
    return t;
  };
  const cartaPorPos = new Map(dossie.cartas.map((c) => [c.posicaoId, c]));
  const nomeO = (c) => (c.invertida ? `${c.nome}, invertida` : c.nome);
  const rels = dossie.combinacoes.relacoes;

  // ---------- resposta a cada pergunta ----------
  const leituras = dossie.cartas.map((c, idx) => {
    const partes = [];
    partes.push(escolher(ABERTURAS, sem, `ab.${c.posicaoId}`).replace('{q}', c.pergunta.trim()).replace('{r}', c.rotulo).replace('{c}', nomeO(c)));
    const moldura = escolher(MOLDURAS[c.papel] || MOLDURAS.presente, sem, `mo.${c.posicaoId}`);
    partes.push(moldura.replace('{e}', c.essencia));

    if (c.invertida) {
      const a = c.invertidaAnalise;
      const opcao = escolher(a.possibilidadesDaFicha, sem, `inv.${c.posicaoId}`);
      partes.push(`Invertida, a leitura mais coerente aqui é de ${a.rotulo}: ${textoDoModo(a.modo, c.essencia, idx)}.`);
      partes.push(`Na prática, pode indicar ${minuscula(semPonto(opcao))} — sem descartar ${a.alternativas.join(' ou ')}.`);
    } else {
      const n = usar(c.normal);
      if (n) partes.push(n);
    }

    if (c.campoPapel && c.campoPapelNome !== 'normal' && c.campoPapelNome !== 'fundamental') {
      const t = usar(c.campoPapel);
      if (t) partes.push(`${MOLDURA_CAMPO[c.campoPapelNome] || 'Também:'} ${minuscula(frase(t))}`);
    }

    const r = c.relacoes.map((i) => rels[i]).find(Boolean);
    if (r) {
      const outra = r.posicoes.filter((p) => p !== c.posicaoId).map((p) => cartaPorPos.get(p)).filter(Boolean);
      if (outra.length === 1) {
        partes.push(`${c.nome} conversa com ${nomeO(outra[0])} (“${outra[0].rotulo}”): ${REFERENCIA_TIPO[r.tipo] || 'há um diálogo entre elas'}.`);
      } else if (outra.length > 1) {
        partes.push(`${c.nome}, ${outra.map((o) => `${nomeO(o)} (“${o.rotulo}”)`).join(' e ')} formam juntas uma única alquimia de ${r.rotuloTipo.toLowerCase()} — ${c.papel === 'passado' || c.papel === 'base' ? 'e é aqui que ela começa' : c.papel === 'futuro' || c.papel === 'resultado' || c.papel === 'conselho' ? 'e é aqui que ela se completa' : 'e esta carta é a passagem entre o antes e o depois'}.`);
      }
    }

    const num = c.numerologia[0];
    if (num) partes.push(num.texto);

    if (c.campoModalidade && c.campoModalidadeNome !== c.campoPapelNome) {
      const t = usar(c.campoModalidade);
      if (t) partes.push(`${ROTULO_CAMPO[c.campoModalidadeNome] ? `${ROTULO_CAMPO[c.campoModalidadeNome].charAt(0).toUpperCase()}${ROTULO_CAMPO[c.campoModalidadeNome].slice(1)}, ` : ''}isso pode aparecer assim: ${minuscula(frase(t))}`);
    }

    if (['conselho', 'desafio', 'futuro', 'resultado'].includes(c.papel) || dossie.cartas.length === 1) {
      const t = usar(c.conselho);
      if (t) partes.push(`Direção prática: ${minuscula(frase(t))}`);
    }
    if (dossie.cartas.length === 1) {
      partes.push(`Na luz, ${minuscula(frase(c.luz))} Na sombra, ${minuscula(frase(c.sombra))}`);
      partes.push(`O simbolismo ajuda a entender: ${minuscula(frase(c.simbolismo))}`);
      // carta única: garante profundidade mínima mesmo com as fichas mais curtas
      const minimo = (dossie.modalidade.regras.entrega && dossie.modalidade.regras.entrega.leituraMin) || 0;
      if (partes.map(frase).join(' ').length < minimo && c.arquetipo) partes.push(`Como arquétipo, ${minuscula(frase(c.arquetipo))}`);
      if (partes.map(frase).join(' ').length < minimo) partes.push('Leve esta carta com você ao longo do dia e observe onde ela aparece: numa conversa, numa escolha ou num sentimento que pede atenção');
    }

    return {
      posicaoId: c.posicaoId, rotulo: c.rotulo, pergunta: c.pergunta, cartaId: c.cartaId, nome: c.nome,
      invertida: c.invertida, texto: S.contrair(partes.map(frase).join(' ')),
    };
  });

  // ---------- combinações ----------
  const combinacoes = rels.map((r) => ({
    posicoes: r.posicoes, cartas: r.posicoes.map((p) => cartaPorPos.get(p).nome), tipo: r.tipo, rotuloTipo: r.rotuloTipo, texto: r.leitura,
  }));

  // ---------- composição e números ----------
  const obs = dossie.composicao.observacoes;
  const numGlobal = dossie.numerologia.global;
  const numItens = dossie.numerologia.itens;

  // ---------- narrativa central ----------
  const narr = [];
  if (obs[0]) narr.push(obs[0].texto);
  if (dossie.combinacoes.arco) narr.push(dossie.combinacoes.arco.leitura);
  else if (rels[0]) {
    narr.push(`A combinação que organiza a mesa é ${rels[0].cartas.join(' com ')} — uma relação de ${rels[0].rotuloTipo.toLowerCase()}, que atravessa ${rels[0].posicoes.map((p) => `“${cartaPorPos.get(p).rotulo}”`).join(' e ')} e dá o tom das demais respostas.`);
  }
  if (numGlobal[0]) narr.push(numGlobal[0].texto);
  else if (dossie.consulente && dossie.numerologia.indicadores.length) {
    const ap = dossie.numerologia.indicadores.find((i) => i.chave === 'anoPessoalPeriodo');
    if (ap) narr.push(`Tudo isso acontece num ano pessoal ${ap.valor}: ${minuscula(semPonto(ANOS_PESSOAIS[ap.valor].tema[1]))}, o que dá o pano de fundo do período.`);
  }
  if (narr.length < 2) narr.push(`A pergunta central desta mesa de ${dossie.modalidade.rotulo} gira em torno de ${dossie.cartas.map((c) => c.essencia).slice(0, 3).join(', ')}.`);

  // ---------- agrupamentos (ex.: trimestres) ----------
  const ag = dossie.modalidade.regras.entrega.agrupamentos;
  let usoTrim = 0;
  const tonsUsados = {};
  const INVERTIDAS_TRIMESTRE = [
    'Várias cartas invertidas sugerem um trecho mais interno, de processos que amadurecem antes de aparecer.',
    'Aqui também as inversões pedem paciência: o movimento existe, mas acontece primeiro por dentro.',
    'De novo, as cartas invertidas indicam ajustes silenciosos antes da expressão.',
  ];
  const agrupamentos = ag ? ag.map((g) => {
    const cs = g.posicoes.map((p) => cartaPorPos.get(p)).filter(Boolean);
    const media = cs.reduce((s, c) => s + c.carga, 0) / Math.max(1, cs.length);
    const temas = {};
    cs.forEach((c) => c.temas.forEach((t) => { temas[t] = (temas[t] || 0) + 1; }));
    const top = Object.entries(temas).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([t]) => t);
    const tom = media > 0.6 ? 'de fluidez e colheita' : media < -0.6 ? 'de ajustes e travessias' : 'de construção gradual';
    const inv = cs.filter((c) => c.invertida).length;
    // a mesma conclusão não se repete com as mesmas palavras em trimestres diferentes
    const chaveTom = `${tom}|${top.join('|')}`;
    const vezes = (tonsUsados[chaveTom] = (tonsUsados[chaveTom] || 0) + 1);
    const destaque = top.length ? ` ${top.join(' e ')}` : '';
    const conclusao = [
      `O trimestre tende a ser ${tom}${top.length ? `, com destaque para${destaque}` : ''}.`,
      `Mais uma vez o clima é ${tom}${top.length ? `, e os temas que se repetem são${destaque}` : ''}.`,
      `Este trecho mantém o tom ${tom}${top.length ? ` — de novo,${destaque} em evidência` : ''}.`,
      `O ritmo ${tom} continua${top.length ? `, agora com${destaque} pedindo atenção` : ''}.`,
    ][Math.min(vezes - 1, 3)];
    return {
      id: g.id, rotulo: g.rotulo,
      texto: `${g.rotulo}: ${cs.map((c) => `${c.rotulo} com ${nomeO(c)}`).join('; ')}. ${conclusao}${inv >= 2 ? ` ${INVERTIDAS_TRIMESTRE[(usoTrim += 1) - 1] || `${inv} cartas invertidas neste trecho.`}` : ''}`,
    };
  }) : null;

  // ---------- numerologia ----------
  let textoNumerologia = null;
  if (dossie.numerologia.disponivel) {
    const partes = [];
    numGlobal.forEach((g) => { if (!narr.includes(g.texto)) partes.push(g.texto); });
    const ativos = [...new Map(numItens.map((x) => [x.indicador, x])).values()];
    const ind = dossie.numerologia.indicadores;
    if (ativos.length) {
      const descr = ativos.map((x) => {
        const i = ind.find((k) => k.chave === x.indicador);
        return `${x.rotuloIndicador} ${i && i.arcano ? `(${i.arcano})` : x.valor}, ligado ${i ? contracaoA(i.funcao) : ''}`;
      });
      const conv = numItens.filter((x) => x.tipo === 'convergencia').length;
      const div = numItens.length - conv;
      partes.push(`Nesta mesa, os números que mais conversam com as cartas são: ${descr.join('; ')}.`);
      partes.push(`Houve ${conv} ${conv === 1 ? 'ponto' : 'pontos'} de convergência${div ? ` e ${div} de tensão simbólica` : ''}: onde os números confirmam a carta, a leitura foi aprofundada; onde divergem, a tensão foi explorada; nas demais cartas, nada foi forçado.`);
    }
    if (!partes.length) partes.push('Nesta mesa, os seus números pessoais não criam ligações fortes com as cartas — e isso também é informação: a leitura se apoia sobretudo no simbolismo das cartas e das posições, sem forçar paralelos.');
    textoNumerologia = partes.join(' ');
  }

  // ---------- síntese ----------
  const sint = [];
  obs.slice(1, 3).forEach((o) => sint.push(o.texto));
  const tensoes = rels.filter((r) => ['contradicao', 'ruptura', 'bloqueio'].includes(r.tipo));
  const apoios = rels.filter((r) => ['resolucao', 'complementacao', 'transformacao', 'progressao'].includes(r.tipo));
  if (tensoes.length) sint.push(`O nó da consulta está em ${tensoes.slice(0, 2).map((r) => r.cartas.join(' × ')).join(' e em ')}; é ali que a sua atenção rende mais.`);
  if (apoios.length && tensoes.length) sint.push(`O que ajuda a desatar esse nó aparece em ${apoios.slice(0, 2).map((r) => r.cartas.join(' + ')).join(' e em ')}.`);
  else if (apoios.length) sint.push(`A leitura se sustenta em ${apoios.slice(0, 2).map((r) => r.cartas.join(' + ')).join(' e em ')}: as cartas não brigam entre si, elas se encadeiam.`);
  const cargaTotal = dossie.cartas.reduce((s2, c) => s2 + (c.invertida ? Math.min(c.carga, 0) * 0.5 + (c.carga > 0 ? 0.3 : 0) : c.carga), 0);
  if (dossie.cartas.length > 1) {
    if (cargaTotal >= dossie.cartas.length * 0.5) sint.push('No conjunto, a mesa pende para o lado luminoso: as dificuldades existem, mas há mais recursos do que obstáculos.');
    else if (cargaTotal <= -dossie.cartas.length * 0.5) sint.push('No conjunto, a mesa pede atenção: há mais pontos de atrito do que de apoio — o que não é sentença, e sim um mapa do que cuidar primeiro.');
    else sint.push('No conjunto, a mesa equilibra apoios e desafios: nada está decidido de antemão, e as suas escolhas pesam.');
  }
  if (!tensoes.length && !apoios.length && dossie.cartas.length > 1) sint.push('As cartas falam de forma relativamente independente entre si, então cada resposta vale pelo próprio contexto.');
  const invertidas = dossie.cartas.filter((c) => c.invertida);
  if (invertidas.length && invertidas.length <= 3) sint.push(`As cartas invertidas — ${invertidas.map((c) => `${c.nome} (${c.invertidaAnalise.rotulo})`).join(', ')} — mostram onde a energia pede ajuste, não onde está o "problema".`);
  sint.push(escolher(RESPONSABILIDADE, sem, 'resp'));

  // ---------- conselho ----------
  const cons = [];
  const cartaConselho = dossie.cartas.find((c) => c.papel === 'conselho') || dossie.cartas[dossie.cartas.length - 1];
  cons.push(`${cartaConselho.nome}${cartaConselho.invertida ? ' invertida' : ''} resume o conselho: ${minuscula(frase(cartaConselho.conselho))}`);
  const ap = dossie.numerologia.indicadores.find((i) => i.chave === 'anoPessoalPeriodo');
  if (ap && ANOS_PESSOAIS[ap.valor]) cons.push(`Pelo seu ano pessoal ${ap.valor}, a orientação do período é: ${minuscula(frase(ANOS_PESSOAIS[ap.valor].conselho[0]))}`);
  cons.push('Comece pelo passo que depende só de você.');

  return {
    origem: 'leitura-base',
    narrativaCentral: S.contrair(narr.join(' ')),
    leituras,
    combinacoes,
    agrupamentos,
    numerologia: textoNumerologia,
    sintese: S.contrair(sint.join(' ')),
    conselho: S.contrair(cons.join(' ')),
  };
}

module.exports = { comporLeitura, RESPONSABILIDADE };
