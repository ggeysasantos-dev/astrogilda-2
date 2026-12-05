'use strict';
/**
 * Módulo 07 — Motor de personalização das cores da sorte.
 *
 * Matriz de decisão em quatro dimensões (pesos configuráveis em PESOS ou por ASTROGILDA_PESOS_CORES):
 *   A — numerologia individual (30%)  · B — ciclo numerológico (20%)
 *   C — tarô e alquimia (30%)         · D — correspondências chinesas (20%)
 *
 * Cada dimensão produz três vetores — elementos, temas e finalidades — a partir de regras cadastradas
 * (./correspondencias.js, ./elementos.js). Cada cor do banco recebe uma nota por dimensão; a nota final
 * é a soma ponderada. Os motivos de cada contribuição ficam registrados. Nada é sorteado: a mesma
 * consulta, com os mesmos dados e a mesma versão da metodologia, gera sempre a mesma seleção.
 */

const S = require('../alquimia/simbologia');
const { CARTAS, obterCarta } = require('../tarot/baralho');
const E = require('./elementos');
const K = require('./correspondencias');
const CAL = require('./calendario-chines');

const PESOS_PADRAO = Object.freeze({ A: 0.30, B: 0.20, C: 0.30, D: 0.20 });
function pesosConfigurados() {
  try {
    const p = JSON.parse(process.env.ASTROGILDA_PESOS_CORES || 'null');
    if (p && ['A', 'B', 'C', 'D'].every((k) => typeof p[k] === 'number' && p[k] >= 0)) return p;
  } catch (e) { /* usa o padrão */ }
  return { ...PESOS_PADRAO };
}
/** Redistribuição documentada: o peso de uma dimensão sem dados vai para as demais, na proporção delas. */
function redistribuir(pesos, disponiveis) {
  const total = Object.entries(pesos).filter(([k]) => disponiveis[k]).reduce((a, [, v]) => a + v, 0);
  return Object.fromEntries(Object.entries(pesos).map(([k, v]) => [k, disponiveis[k] && total ? v / total : 0]));
}

const NOME_EL = CAL.NOME_ELEMENTO;
const ART = { madeira: 'a Madeira', fogo: 'o Fogo', terra: 'a Terra', metal: 'o Metal', agua: 'a Água' };
const art = (e) => ART[e];
const pelo = (e) => ART[e].replace(/^o /, 'pelo ').replace(/^a /, 'pela ');
const Art = (e) => ART[e].charAt(0).toUpperCase() + ART[e].slice(1);
const POS_PASSAGEM = { licao: 0.5, gratidao: 0.4, desapego: 0.9, oportunidades: 0.7, foco: 0.7, conselho: 0.8 };
const POS_ANUAL = { licao: 0.3, gratidao: 0.2, desapego: 0.3, oportunidades: 1.0, foco: 1.2, conselho: 1.0 };
const ROTULO_POS = { licao: 'lição', gratidao: 'gratidão', desapego: 'desapego', oportunidades: 'oportunidades', foco: 'foco', conselho: 'conselho' };
const PALAVRA_TEMA = { coragem: 'poder', confianca: 'poder', acao: 'acao', vinculo: 'uniao', cuidado: 'cuidado', constancia: 'estabilidade', foco: 'disciplina', expansao: 'expansao', criacao: 'comunicacao', prosperidade: 'abundancia', liberdade: 'liberdade', colheita: 'abundancia', clareza: 'clareza', recomeco: 'inicio', serenidade: 'harmonia', leveza: 'liberdade', presenca: 'introspeccao', escuta: 'intuicao', equilibrio: 'harmonia' };
const sa = (t) => String(t || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

// ---------------------------------------------------------------------------------- acumulador com motivos
function novaDimensao() { return { el: {}, temas: {}, fins: {}, bonus: {}, motivos: [] }; }
function soma(dim, tipo, mapa, peso, fonte) {
  Object.entries(mapa || {}).forEach(([k, v]) => {
    if (!v || !peso) return;
    dim[tipo][k] = (dim[tipo][k] || 0) + v * peso;
    dim.motivos.push({ tipo, chave: k, peso: +(v * peso).toFixed(3), fonte });
  });
}
const lista = (arr, v = 1) => Object.fromEntries((arr || []).map((k) => [k, v]));

// ---------------------------------------------------------------------------------- dimensões
function dimensaoA(N) {
  const d = novaDimensao();
  const ind = [['expressao', 0.25, 'número de expressão'], ['alma', 0.25, 'número da alma'], ['caminho', 0.15, 'caminho de vida'], ['maturidade', 0.15, 'número de maturidade'], ['personalidade', 0.1, 'número de personalidade']];
  ind.forEach(([k, p, nome]) => {
    const n = N[k];
    const c = K.NUMEROS_CORES[n];
    if (!c) return;
    const fonte = `${nome} ${n}`;
    soma(d, 'el', c.elementos, p, fonte);
    soma(d, 'fins', lista(c.finalidades), p, fonte);
    soma(d, 'bonus', lista(c.cores, 0.5), p, fonte);
    soma(d, 'temas', lista(S.TEMAS_DOS_NUMEROS[n] || []), p * 0.5, fonte);
  });
  if (N.desafio != null && K.DESAFIO_ELEMENTO[N.desafio]) soma(d, 'el', K.DESAFIO_ELEMENTO[N.desafio], 0.1, `desafio numerológico ${N.desafio}`);
  return d;
}

function dimensaoB(N, escopo, cartaArcano) {
  const d = novaDimensao();
  const usar = (n, p, fonte) => {
    const c = K.NUMEROS_CORES[n];
    if (!c) return;
    soma(d, 'el', c.elementos, p, fonte);
    soma(d, 'fins', lista(c.finalidades), p, fonte);
    soma(d, 'bonus', lista(c.cores, 0.5), p, fonte);
    soma(d, 'temas', lista(S.TEMAS_DOS_NUMEROS[n] || []), p * 0.5, fonte);
  };
  if (escopo === 'passagem') {
    usar(N.apEncerra, 0.25, `ano pessoal ${N.apEncerra}, que se encerra`);
    usar(N.apNovo, 0.4, `novo ano pessoal ${N.apNovo}`);
    usar(N.universal, 0.15, `ano universal ${N.universal}`);
  } else {
    usar(N.apNovo, 0.5, `novo ano pessoal ${N.apNovo}`);
    usar(N.universal, 0.2, `ano universal ${N.universal}`);
  }
  if (cartaArcano) {
    const p = escopo === 'passagem' ? 0.2 : 0.3;
    S.temasDe(cartaArcano.id).forEach((t) => {
      const fonte = `arcano anual ${cartaArcano.nome}`;
      soma(d, 'el', K.TEMA_ELEMENTO[t] || K.TEMA_REMEDIO[t], p / 2, fonte);
      soma(d, 'temas', { [t]: 1 }, p / 2, fonte);
      soma(d, 'fins', lista(K.TEMA_FINALIDADE[t]), p / 2, fonte);
    });
  }
  return d;
}

function dimensaoC(tiragem, it, escopo) {
  const d = novaDimensao();
  const pesos = escopo === 'passagem' ? POS_PASSAGEM : POS_ANUAL;
  tiragem.cartas.forEach((c) => {
    const p = (pesos[c.posicaoId] || 0.5) * (c.invertida ? 0.75 : 1);
    const temas = S.temasDe(c.cartaId);
    const fonte = `${c.nome}${c.invertida ? ' invertida' : ''} (${ROTULO_POS[c.posicaoId] || c.rotulo})`;
    temas.forEach((t) => {
      const negativo = Boolean(K.TEMA_REMEDIO[t]);
      if (c.posicaoId === 'desapego' && !negativo) {
        // desapego: o elemento que o tema gera ajuda a "drenar" e soltar (ciclo de geração)
        Object.entries(K.TEMA_ELEMENTO[t] || {}).forEach(([el, v]) => soma(d, 'el', { [E.GERA[el]]: v }, p, `${fonte} — soltar ${S.TEMA_TEXTO[t] || t}`));
      } else if (negativo) {
        soma(d, 'el', K.TEMA_REMEDIO[t], p, `${fonte} — ${K.TEXTO_REMEDIO[t]} diante de ${S.TEMA_TEXTO[t] || t}`);
      } else {
        soma(d, 'el', K.TEMA_ELEMENTO[t], p, `${fonte} — ${S.TEMA_TEXTO[t] || t}`);
        soma(d, 'temas', { [t]: 1 }, p, fonte);
      }
      if (c.posicaoId !== 'desapego') soma(d, 'fins', lista(K.TEMA_FINALIDADE[t]), p, fonte);
    });
    const naipe = (obterCarta(c.cartaId) || {}).naipe;
    if (naipe && K.NAIPE_FINALIDADE[naipe] && c.posicaoId !== 'desapego') soma(d, 'fins', lista(K.NAIPE_FINALIDADE[naipe], 0.5), p, `${fonte} — naipe de ${naipe}`);
    const l = it.leituras.find((x) => x.posicaoId === c.posicaoId);
    if (c.invertida && l && l.modoInvertida) {
      const m = sa(l.modoInvertida);
      const extra = /bloque|resist|atras/.test(m) ? { madeira: 0.5, fogo: 0.5 } : /interior/.test(m) ? { agua: 1 } : /excess|desequil/.test(m) ? { metal: 0.6, terra: 0.4 } : /ausen/.test(m) ? { fogo: 0.5, terra: 0.5 } : null;
      if (extra) soma(d, 'el', extra, p * 0.4, `${fonte} — inversão como ${l.modoInvertida}`);
    }
  });
  // alquimia: pares e palavra do ano
  (it.alquimia && it.alquimia.pares || []).forEach((par) => {
    const r = sa(par.rotuloTipo || '');
    const m = /ruptura|transforma|transic/.test(r) ? { madeira: 1 } : /contradi|tensao/.test(r) ? { agua: 0.5, metal: 0.5 } : null;
    if (m) soma(d, 'el', m, escopo === 'passagem' ? 0.15 : 0.1, `par ${par.rotulo || par.cartas.join(' + ')} (${par.rotuloTipo.toLowerCase()})`);
  });
  const tema = PALAVRA_TEMA[sa(it.palavraDoAno && it.palavraDoAno.palavra)];
  if (tema) {
    const fonte = `palavra do ano "${it.palavraDoAno.palavra}"`;
    soma(d, 'el', K.TEMA_ELEMENTO[tema], 0.4, fonte);
    soma(d, 'temas', { [tema]: 1 }, 0.4, fonte);
    soma(d, 'fins', lista(K.TEMA_FINALIDADE[tema]), 0.4, fonte);
  }
  return d;
}

/** Relação simbólica entre o elemento do nascimento e o do ano, e o que ela sugere. */
function sugestaoPorRelacao(eNasc, eAno) {
  const rel = E.relacao(eNasc, eAno);
  if (rel === 'mesmo') return { rel, el: E.GERA[eNasc], texto: `o ano tem o mesmo elemento do seu nascimento (${NOME_EL[eNasc]}); quem canaliza bem essa força é ${art(E.GERA[eNasc])}, que ele gera` };
  if (rel === 'gerado') return { rel, el: eNasc, texto: `${art(eAno)} do ano nutre ${art(eNasc).replace(/^(o|a) /, (x) => (x === 'o ' ? 'o seu ' : 'a sua '))} de nascimento; vale reforçar o seu próprio elemento` };
  if (rel === 'gera') return { rel, el: E.GERADO_POR[eNasc], texto: `${art(eNasc).replace(/^(o|a) /, (x) => (x === 'o ' ? 'o seu ' : 'a sua '))} de nascimento alimenta ${art(eAno)} do ano; ${art(E.GERADO_POR[eNasc])} ajuda a repor energia` };
  if (rel === 'controla') { const m = E.mediador(eNasc, eAno); return { rel, el: m, texto: `${art(eNasc).replace(/^(o|a) /, (x) => (x === 'o ' ? 'o seu ' : 'a sua '))} de nascimento orienta ${art(eAno)} do ano; ${art(m)} faz a ponte entre os dois` }; }
  const m = E.mediador(eAno, eNasc);
  return { rel, el: m, texto: `${art(eAno)} do ano pede ajustes ${art(eNasc).replace(/^(o|a) /, (x) => (x === 'o ' ? 'ao seu ' : 'à sua '))} de nascimento — uma relação de ajuste, não de azar; ${art(m)} faz a ponte e suaviza a passagem` };
}

function dimensaoD(nasc, anoRef, anoSecundario) {
  const d = novaDimensao();
  const fonteAno = `ano ${anoRef.artigo} ${anoRef.nome}`;
  soma(d, 'el', { [anoRef.elemento]: 1 }, 0.35, `o ${fonteAno} é regido ${pelo(anoRef.elemento)} (${anoRef.polaridade})`);
  const s = sugestaoPorRelacao(nasc.elemento, anoRef.elemento);
  soma(d, 'el', { [s.el]: 1 }, 0.45, `você nasceu no ano ${nasc.artigo} ${nasc.nome}, e ${s.texto}`);
  soma(d, 'el', { [nasc.elemento]: 1 }, 0.1, `o seu ano de nascimento (${nasc.nome}) é regido ${pelo(nasc.elemento)}`);
  const ra = CAL.relacaoAnimais(nasc.animal, anoRef.animal);
  if (ra === 'trigono') soma(d, 'el', { [anoRef.elementoDoAnimal]: 1 }, 0.1, `o seu animal (${nasc.animal}) e o do ano (${anoRef.animal}) formam um trígono de harmonia`);
  else if (ra === 'oposicao') soma(d, 'el', { [E.GERADO_POR[nasc.elemento]]: 1 }, 0.1, `o seu animal (${nasc.animal}) e o do ano (${anoRef.animal}) ficam em posições opostas no ciclo: um ano de ajustes, que pede mais base e sustentação, sem ser sinal de azar`);
  else soma(d, 'el', { [anoRef.elementoDoAnimal]: 1 }, 0.1, `o animal do ano, ${anoRef.animal}, tem como elemento fixo ${art(anoRef.elementoDoAnimal)}`);
  if (anoSecundario) soma(d, 'el', { [anoSecundario.elemento]: 1 }, 0.15, `o ano ${anoSecundario.artigo} ${anoSecundario.nome}, que começa em ${anoSecundario.inicio.split('-').reverse().join('/')}`);
  return { ...d, relacao: s, relacaoAnimais: ra };
}

// ---------------------------------------------------------------------------------- pontuação
function normalizar(v) {
  const m = Math.max(0, ...Object.values(v));
  return m ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x / m])) : {};
}
function notaNaDimensao(cor, dim) {
  const el = normalizar(dim.el);
  const te = normalizar(dim.temas);
  const fi = normalizar(dim.fins);
  const bo = normalizar(dim.bonus);
  const temas = cor.temas.reduce((a, t) => Math.max(a, te[t] || 0), 0);
  const fins = cor.finalidades.reduce((a, f) => Math.max(a, fi[f] || 0), 0);
  return { total: 0.55 * (el[cor.elemento] || 0) + 0.2 * temas + 0.15 * fins + 0.1 * (bo[cor.id] || 0), elemento: el[cor.elemento] || 0, temas, finalidades: fins, bonus: bo[cor.id] || 0 };
}
function pontuar(dims, pesos) {
  return Object.values(E.CORES).map((cor) => {
    const porDim = {};
    let total = 0;
    Object.entries(dims).forEach(([k, dim]) => {
      if (!dim) return;
      const n = notaNaDimensao(cor, dim);
      porDim[k] = +n.total.toFixed(4);
      total += pesos[k] * n.total;
    });
    return { cor, total: +total.toFixed(4), porDim };
  });
}
/** Desempate pré-definido: nota total → dimensão C → dimensão A → ordem do ciclo de geração a partir do elemento do ano → id. */
function ordenar(lista, elementoAno) {
  const ordemCiclo = [];
  let e = elementoAno;
  for (let i = 0; i < 5; i += 1) { ordemCiclo.push(e); e = E.GERA[e]; }
  return [...lista].sort((a, b) => (b.total - a.total) || ((b.porDim.C || 0) - (a.porDim.C || 0)) || ((b.porDim.A || 0) - (a.porDim.A || 0))
    || (ordemCiclo.indexOf(a.cor.elemento) - ordemCiclo.indexOf(b.cor.elemento)) || a.cor.id.localeCompare(b.cor.id));
}

/** Motivos que sustentam a cor: contribuições para o elemento, os temas e as finalidades dela. */
function motivosDaCor(cor, dims, pesos) {
  const out = [];
  Object.entries(dims).forEach(([k, dim]) => {
    if (!dim) return;
    dim.motivos.forEach((m) => {
      const aplica = (m.tipo === 'el' && m.chave === cor.elemento) || (m.tipo === 'temas' && cor.temas.includes(m.chave))
        || (m.tipo === 'fins' && cor.finalidades.includes(m.chave)) || (m.tipo === 'bonus' && m.chave === cor.id);
      if (aplica) out.push({ dimensao: k, fonte: m.fonte, peso: +(m.peso * pesos[k]).toFixed(4) });
    });
  });
  const porFonte = {};
  out.forEach((m) => { const key = `${m.dimensao}|${m.fonte}`; porFonte[key] = porFonte[key] ? { ...porFonte[key], peso: porFonte[key].peso + m.peso } : { ...m }; });
  return Object.values(porFonte).sort((a, b) => b.peso - a.peso);
}

// ---------------------------------------------------------------------------------- textos
const QUANDO = {
  prosperidade: 'em reuniões de negócio, negociações, ao revisar as finanças ou fechar um orçamento',
  estabilidade: 'nos dias em que precisar de constância: rotina de trabalho, decisões de longo prazo, organização da casa',
  'crescimento-profissional': 'em entrevistas, apresentações, cursos e conversas sobre carreira',
  empreendedorismo: 'ao lançar um projeto, apresentar uma ideia ou dar o primeiro passo de algo novo',
  reconhecimento: 'em apresentações, eventos e momentos em que você quer que o seu trabalho seja visto',
  amor: 'em encontros, datas especiais e conversas importantes com quem você ama',
  relacionamentos: 'em reuniões de família, encontros com amigos e conversas que pedem acolhimento',
  autoconfianca: 'nos dias de desafio, provas, conversas difíceis ou quando precisar se posicionar',
  equilibrio: 'nos dias mais cheios, para desacelerar, descansar e respirar com calma',
  criatividade: 'em momentos de criar, planejar, escrever ou buscar soluções novas',
  organizacao: 'ao planejar a semana, organizar documentos e tomar decisões práticas',
  sabedoria: 'em estudos, momentos de reflexão e decisões que pedem calma e discernimento',
  'novas-oportunidades': 'quando surgir um convite, uma mudança ou uma porta nova',
};
const USOS = {
  prosperidade: ['carteira ou bolsa', 'agenda financeira', 'objeto na mesa de trabalho', 'roupa em reuniões de negócio'],
  estabilidade: ['peças-base do guarda-roupa', 'calçados', 'almofadas e decoração da casa', 'capa da agenda'],
  'crescimento-profissional': ['roupa em entrevistas e reuniões', 'pasta ou bolsa de trabalho', 'objetos do escritório', 'caderno de estudos'],
  empreendedorismo: ['acessórios em apresentações', 'identidade visual de um projeto pessoal', 'agenda de metas', 'roupa no dia de um lançamento'],
  reconhecimento: ['roupa em eventos e apresentações', 'acessórios de destaque', 'detalhes em fotos e perfis', 'celebrações'],
  amor: ['roupa em encontros', 'flores e decoração', 'acessórios delicados', 'presentes'],
  relacionamentos: ['roupa em reuniões de família', 'decoração da sala', 'mesa posta em celebrações', 'acessórios'],
  autoconfianca: ['uma peça de roupa em dias de desafio', 'calçados', 'acessório que você veja ao longo do dia', 'fundo de tela do celular'],
  equilibrio: ['roupa de casa e de descanso', 'roupa de cama', 'decoração do quarto', 'objetos de uso pessoal'],
  criatividade: ['cadernos e canetas', 'decoração do espaço de criação', 'acessórios', 'roupas em dias de criação'],
  organizacao: ['agenda e planner', 'pastas e caixas organizadoras', 'ambiente de trabalho', 'calçados'],
  sabedoria: ['caderno de estudos', 'cantinho de leitura', 'roupas em dias de reflexão', 'objetos pessoais'],
  'novas-oportunidades': ['acessório usado em mudanças e começos', 'agenda do ano', 'bolsa', 'roupa em convites e eventos novos'],
};
const ESCURAS = new Set(['preto', 'azul-marinho', 'marrom', 'cinza']);

function finalidadePrincipal(cor, fins) {
  const fi = normalizar(fins);
  return [...cor.finalidades].sort((a, b) => (fi[b] || 0) - (fi[a] || 0))[0];
}

function listaNatural(i) { return i.length > 1 ? `${i.slice(0, -1).join(', ')} e ${i[i.length - 1]}` : i[0]; }

/** Explicação em frases naturais, agrupada por fonte (tarô, numerologia, calendário chinês). Só usa o que pesou. */
function porque(cor, motivos) {
  const grupo = (dims) => motivos.filter((m) => dims.includes(m.dimensao));
  const partes = [];
  const porCarta = new Map();
  grupo(['C']).forEach((m) => {
    const [quem, oque] = m.fonte.split(' — ');
    if (!porCarta.has(quem)) porCarta.set(quem, new Set());
    if (oque) porCarta.get(quem).add(oque);
  });
  const tarot = [...porCarta.entries()].slice(0, 2);
  if (tarot.length) {
    const frases = tarot.map(([quem, oques]) => {
      const o = [...oques][0];
      if (!o) return quem;
      return /^soltar|diante de|inversão/.test(o) ? `${quem}, que pede ${o.replace(/^inversão como /, 'atenção à inversão como ')}` : `${quem}, ligada a ${o}`;
    });
    partes.push(`No tarô, ela responde a ${listaNatural(frases)}`);
  }
  const nums = grupo(['A', 'B']).slice(0, 3).map((m) => m.fonte.split(' — ')[0]);
  if (nums.length) {
    const n = Number((nums[0].match(/(\d+)/) || [])[1]);
    const just = K.NUMEROS_CORES[n] && K.NUMEROS_CORES[n].elementos[cor.elemento] ? ` — ${K.NUMEROS_CORES[n].justificativa}` : '';
    partes.push(`Na numerologia, conversa com o seu ${listaNatural([...new Set(nums)])}${just}`);
  }
  const ch = grupo(['D'])[0];
  if (ch) partes.push(`No calendário chinês, ${ch.fonte.charAt(0).toLowerCase()}${ch.fonte.slice(1)}`);
  return partes.map((p) => S.contrair(`${p.replace(/\.$/, '')}.`
    .replace(/\ba Os /g, 'aos ').replace(/\ba As /g, 'às ').replace(/\ba O /g, 'ao ').replace(/\ba A /g, 'à ')
    .replace(/\be A ([A-Z])/g, 'e a $1').replace(/\be O ([A-Z])/g, 'e o $1')));
}

function explicarCor(cor, motivos, fin, papel, ctx) {
  const el = E.ELEMENTOS[cor.elemento];
  const usos = USOS[fin] || USOS.equilibrio;
  const como = (ESCURAS.has(cor.id) ? [...usos.slice(0, 3), 'combinada com uma cor clara, se preferir um visual mais leve'] : usos).map((u, i) => (i === 0 ? u.charAt(0).toUpperCase() + u.slice(1) : u));
  return {
    porque: `${porque(cor, motivos).join(' ')} No ciclo dos cinco elementos, ${cor.nome.toLowerCase()} pertence ${art(cor.elemento) === 'o Fogo' || art(cor.elemento) === 'o Metal' ? 'ao' : 'à'} ${NOME_EL[cor.elemento]}, ligado a ${listaNatural(el.simbolos.slice(0, 3))}.`.replace('à Madeira, ligado', 'à Madeira, ligada').replace('à Terra, ligado', 'à Terra, ligada').replace('à Água, ligado', 'à Água, ligada'),
    representa: `Para você, ${cor.nome.toLowerCase()} representa ${K.FINALIDADES[fin]}: ${ctx.representa[fin] || `um lembrete de ${listaNatural(el.simbolos.slice(0, 2))}`}.`,
    quando: `Use ${QUANDO[fin] || 'nos momentos em que quiser se lembrar da sua intenção para o ano'}.`,
    como,
    papel,
  };
}

// ---------------------------------------------------------------------------------- seleção
function selecionar(ordenadas, opcoes) {
  const { quantidade, limiar, fins, excluir = [] } = opcoes;
  const topo = ordenadas[0];
  const escolhidas = [topo];
  for (const c of ordenadas.slice(1)) {
    if (escolhidas.length >= 1 + quantidade) break;
    if (excluir.includes(c.cor.id)) continue;
    if (c.total < topo.total * limiar) break;
    const mesmoEl = escolhidas.filter((x) => x.cor.elemento === c.cor.elemento).length;
    if (mesmoEl >= 1 && escolhidas.length < 3) continue; // diversidade de elementos nas primeiras escolhas
    if (mesmoEl >= 2) continue;
    if (fins) {
      const f = finalidadePrincipal(c.cor, fins);
      if (escolhidas.slice(1).some((x) => finalidadePrincipal(x.cor, fins) === f)) continue; // cada complementar representa um aspecto diferente
    }
    escolhidas.push(c);
  }
  return escolhidas;
}

/**
 * @param {{ tiragem, interpretacao, perfil, dataNascimento, extras?: { horaNascimento?, cidadeNascimento? } }} p
 */
function recomendarCores(p) {
  const { tiragem, interpretacao: it, perfil } = p;
  const I = perfil.indicadores;
  const nd = it.numerologiaDados || {};
  const N = {
    caminho: I.caminhoDeVida.valor, expressao: I.expressao.valor, alma: I.alma.valor, personalidade: I.personalidade.valor,
    maturidade: I.maturidade.valor, apEncerra: nd.anoPessoalQueSeEncerra, apNovo: nd.novoAnoPessoal, universal: nd.anoUniversal,
    desafio: I.desafios.atual ? I.desafios.atual.valor : null, arcanoAnual: I.arcanoAnual,
  };
  const anoNovo = it.transicao.anoNovo;
  const cartaArcano = CARTAS.find((c) => c.arcano === 'maior' && c.numero === I.arcanoAnual.numero) || null;

  let nasc = null;
  let ciclos = null;
  try { nasc = CAL.anoDeNascimento(p.dataNascimento); ciclos = CAL.ciclosDaVirada(anoNovo); } catch (e) { /* fora da tabela: dimensão D redistribuída */ }
  const pesosBase = pesosConfigurados();
  const pesos = redistribuir(pesosBase, { A: true, B: true, C: true, D: Boolean(nasc && ciclos) });

  const dimsPassagem = {
    A: dimensaoA(N), B: dimensaoB(N, 'passagem', cartaArcano), C: dimensaoC(tiragem, it, 'passagem'),
    D: nasc && ciclos ? dimensaoD(nasc, ciclos.reveillon, ciclos.novo) : null,
  };
  const dimsAno = {
    A: dimsPassagem.A, B: dimensaoB(N, 'ano', cartaArcano), C: dimensaoC(tiragem, it, 'ano'),
    D: nasc && ciclos ? dimensaoD(nasc, ciclos.novo, null) : null,
  };
  const elAno = ciclos ? ciclos.novo.elemento : 'terra';
  const rankPassagem = ordenar(pontuar(dimsPassagem, pesos), ciclos ? ciclos.reveillon.elemento : elAno);
  const rankAno = ordenar(pontuar(dimsAno, pesos), elAno);

  // finalidades fundamentadas na consulta (para as complementares e as combinações)
  const fins = {};
  ['A', 'B', 'C'].forEach((k) => Object.entries(dimsAno[k].fins).forEach(([f, v]) => { fins[f] = (fins[f] || 0) + v * pesos[k]; }));
  const finsOrdenadas = Object.entries(normalizar(fins)).sort((a, b) => b[1] - a[1]);
  const finsFundamentadas = finsOrdenadas.filter(([, v]) => v >= 0.45).slice(0, 4).map(([f]) => f);

  const passagem = selecionar(rankPassagem, { quantidade: 2, limiar: 0.72 });

  // ano: a predominante representa a finalidade principal; cada complementar, uma finalidade fundamentada diferente
  const topoAno = rankAno[0].total;
  const finTopo = finsFundamentadas[0];
  const predominante = rankAno.find((r) => r.cor.finalidades.includes(finTopo) && r.total >= topoAno * 0.85) || rankAno[0];
  const ano = [predominante];
  const finsDoAno = [predominante.cor.finalidades.includes(finTopo) ? finTopo : finalidadePrincipal(predominante.cor, fins)];
  finsFundamentadas.filter((f) => !finsDoAno.includes(f)).forEach((f) => {
    if (ano.length >= 5) return;
    const c = rankAno.find((r) => !ano.includes(r) && r.cor.finalidades.includes(f) && r.total >= topoAno * 0.6
      && ano.filter((x) => x.cor.elemento === r.cor.elemento).length < 2);
    if (c) { ano.push(c); finsDoAno.push(f); }
  });

  // textos
  const C6 = Object.fromEntries(tiragem.cartas.map((c) => [c.posicaoId, c]));
  const representa = {
    prosperidade: `cuidar bem dos recursos que chegam e dar valor ao seu trabalho, como pede ${C6.foco.nome}`,
    estabilidade: 'construir uma base firme para o ano, sem pressa',
    'crescimento-profissional': `crescer no trabalho com método, como sugerem ${C6.foco.nome} e ${C6.conselho.nome}`,
    empreendedorismo: `tirar do papel as ideias que ${C6.oportunidades.nome} aponta`,
    reconhecimento: 'deixar o seu valor ser visto, sem se esconder',
    amor: 'abrir espaço para o afeto e cuidar dos vínculos',
    relacionamentos: 'fortalecer as relações que sustentam você',
    autoconfianca: 'confiar mais em si e se posicionar',
    equilibrio: 'atravessar o ano com mais calma e respeito ao próprio ritmo',
    criatividade: 'dar forma às ideias e se expressar',
    organizacao: 'pôr prioridades em ordem e simplificar',
    sabedoria: 'decidir com reflexão e escuta interior',
    'novas-oportunidades': `reconhecer as portas que se abrem, como indica ${C6.oportunidades.nome}`,
  };
  const ctx = { representa };
  const montar = (sel, dims, papelDe, finDe) => sel.map((s, i) => {
    const mot = motivosDaCor(s.cor, dims, pesos);
    const fin = finDe(s, i);
    const ex = explicarCor(s.cor, mot, fin, papelDe(s, i, sel), ctx);
    return {
      id: s.cor.id, nome: s.cor.nome, tonalidade: s.cor.tonalidade, hex: s.cor.hex, elemento: s.cor.elemento, elementoNome: NOME_EL[s.cor.elemento],
      classificacao: i === 0 ? 'principal' : 'complementar', finalidade: fin, finalidadeNome: K.FINALIDADES[fin],
      significado: `${E.ELEMENTOS[s.cor.elemento].nome}: ${listaNatural(E.ELEMENTOS[s.cor.elemento].simbolos.slice(0, 3))}.`,
      justificativa: ex.porque, representa: ex.representa, quando: ex.quando, usos: ex.como, papel: ex.papel,
      pontuacao: s.total, motivos: mot.slice(0, 8),
    };
  });
  const relTexto = (a, b) => {
    const r = E.relacao(a.cor.elemento, b.cor.elemento);
    return r === 'mesmo' ? `as duas são do mesmo elemento (${NOME_EL[a.cor.elemento]}), em tonalidades diferentes`
      : r === 'gera' ? `no ciclo dos elementos, ${art(a.cor.elemento)} gera ${art(b.cor.elemento)}, então uma cor alimenta a outra`
        : r === 'gerado' ? `no ciclo dos elementos, ${art(b.cor.elemento)} gera ${art(a.cor.elemento)}, então ela dá sustentação à principal`
          : `${art(a.cor.elemento)} e ${art(b.cor.elemento)} se equilibram: uma traz o que falta à outra, sem que isso seja sinal de conflito`;
  };
  const usadasPassagem = [];
  const finPassagem = (s) => {
    const fi = normalizar(fins);
    const f = [...s.cor.finalidades].sort((a, b) => (fi[b] || 0) - (fi[a] || 0)).find((x) => !usadasPassagem.includes(x)) || s.cor.finalidades[0];
    usadasPassagem.push(f);
    return f;
  };
  const coresPassagem = montar(passagem, dimsPassagem, (s, i, sel) => (i === 0
    ? `É a cor principal da virada porque foi a que mais se repetiu entre os sinais da sua consulta — cartas, números e calendário chinês — à frente de ${sel[1] ? sel[1].cor.nome.toLowerCase() : 'todas as outras cores avaliadas'}.`
    : `Complementa ${sel[0].cor.nome.toLowerCase()}: ${relTexto(sel[0], s)}.`), finPassagem);
  const coresAno = montar(ano, dimsAno, (s, i, sel) => (i === 0
    ? `É a cor predominante de ${anoNovo} porque representa o principal direcionamento da consulta para o novo ciclo.`
    : `Entra como complementar para ${K.FINALIDADES[finsDoAno[i]]}, outro aspecto que a sua consulta destaca; ${relTexto(sel[0], s)}.`), (s, i) => finsDoAno[i]);

  const complementamPassagem = coresPassagem.length > 1
    ? `${coresPassagem.map((c) => c.nome).join(', ').replace(/, ([^,]*)$/, ' e $1')} se complementam: ${passagem.slice(1).map((s) => relTexto(passagem[0], s)).join('; ')}.`
    : `Para a virada, a sua consulta fundamentou uma única cor com força suficiente; ela pode ser usada sozinha ou com neutros.`;

  // combinações por finalidade (só finalidades fundamentadas)
  const paleta = [...coresPassagem, ...coresAno.filter((c) => !coresPassagem.some((x) => x.id === c.id))];
  const paresUsados = new Set();
  const combinacoes = finsFundamentadas.map((f) => {
    const candidatas = paleta.filter((c) => E.CORES[c.id].finalidades.includes(f));
    if (!candidatas.length) return null;
    const a = candidatas.find((c) => c.finalidade === f) || candidatas[0];
    const b = paleta.filter((c) => c.id !== a.id).sort((x, y) => {
      const ux = paresUsados.has([a.id, x.id].sort().join('|')); const uy = paresUsados.has([a.id, y.id].sort().join('|'));
      if (ux !== uy) return ux ? 1 : -1;
      const rx = E.relacao(a.elemento, x.elemento); const ry = E.relacao(a.elemento, y.elemento);
      const pr = (r) => (r === 'gera' || r === 'gerado' ? 2 : r === 'mesmo' ? 0 : 1);
      return (pr(ry) - pr(rx)) || (E.CORES[y.id].finalidades.includes(f) - E.CORES[x.id].finalidades.includes(f)) || x.id.localeCompare(y.id);
    })[0];
    if (!b) return null;
    paresUsados.add([a.id, b.id].sort().join('|'));
    const r = E.relacao(a.elemento, b.elemento);
    return {
      finalidade: K.FINALIDADES[f].charAt(0).toUpperCase() + K.FINALIDADES[f].slice(1), finalidadeId: f, cores: [a.hex, b.hex],
      explicacao: `${a.nome} traz ${E.ELEMENTOS[a.elemento].simbolos[0]} e ${b.nome.toLowerCase()} traz ${E.ELEMENTOS[b.elemento].simbolos[0]}; ${r === 'gera' ? `${art(a.elemento)} alimenta ${art(b.elemento)}` : r === 'gerado' ? `${art(b.elemento)} alimenta ${art(a.elemento)}` : r === 'mesmo' ? 'são do mesmo elemento e reforçam a intenção' : 'uma equilibra a outra'}. Na sua consulta, ${K.FINALIDADES[f]} aparece em ${(fontesDaFinalidade(f, dimsAno) || 'mais de um indicador')}.`,
    };
  }).filter(Boolean);

  const sugestoes = [
    `Na virada, use ${coresPassagem[0].nome.toLowerCase()} em destaque${coresPassagem[1] ? ` e ${coresPassagem.slice(1).map((c) => c.nome.toLowerCase()).join(' ou ')} em detalhes` : ''}.`,
    `Ao longo de ${anoNovo}, mantenha ${coresAno[0].nome.toLowerCase()} por perto em objetos do dia a dia, como agenda, bolsa ou ambiente de trabalho.`,
    'Se uma cor não combinar com o seu estilo, use-a em detalhes: um acessório, um objeto ou um caderno já cumprem o papel simbólico.',
  ];

  const calendario = nasc && ciclos ? {
    nascimento: { animal: nasc.animal, elemento: NOME_EL[nasc.elemento], polaridade: nasc.polaridade, nome: nasc.nome, inicio: nasc.inicio, fim: nasc.fim },
    reveillon: { animal: ciclos.reveillon.animal, elemento: NOME_EL[ciclos.reveillon.elemento], polaridade: ciclos.reveillon.polaridade, nome: ciclos.reveillon.nome, inicio: ciclos.reveillon.inicio, fim: ciclos.reveillon.fim },
    novo: { animal: ciclos.novo.animal, elemento: NOME_EL[ciclos.novo.elemento], polaridade: ciclos.novo.polaridade, nome: ciclos.novo.nome, inicio: ciclos.novo.inicio, fim: ciclos.novo.fim },
    nota: `A passagem de 31/12/${anoNovo - 1} para 1º/01/${anoNovo} ainda acontece no ano ${ciclos.reveillon.artigo} ${ciclos.reveillon.nome}, que vai até ${ciclos.reveillon.fim.split('-').reverse().join('/')}. O ano ${ciclos.novo.artigo} ${ciclos.novo.nome} começa em ${ciclos.novo.inicio.split('-').reverse().join('/')} (Ano Novo Lunar). Por isso as cores da virada consideram o ciclo vigente, e as cores do ano consideram o novo ciclo.`,
    convencao: CAL.CONVENCAO,
  } : null;

  return {
    versaoMetodologia: K.VERSAO_METODOLOGIA,
    metodologia: 'Integração simbólica própria da Astrogilda, inspirada na numerologia pitagórica, no tarô e nos cinco elementos da tradição chinesa usados no Feng Shui. Não é um mapa de BaZi (os quatro pilares não são calculados) nem uma análise completa de Feng Shui.',
    calendario,
    passagem: { principal: coresPassagem[0], complementares: coresPassagem.slice(1), complementam: complementamPassagem },
    predominante: coresAno[0],
    complementaresAno: coresAno.slice(1),
    paleta: [coresAno[0], ...coresAno.slice(1)],
    combinacoes,
    sugestoes,
    rastreabilidade: {
      dadosUtilizados: {
        numeros: { caminhoDeVida: N.caminho, expressao: N.expressao, alma: N.alma, personalidade: N.personalidade, maturidade: N.maturidade, anoPessoalQueSeEncerra: N.apEncerra, novoAnoPessoal: N.apNovo, anoUniversal: N.universal, desafioAtual: N.desafio, arcanoAnual: I.arcanoAnual.nome },
        cartas: tiragem.cartas.map((c) => ({ posicao: c.posicaoId, carta: c.nome, invertida: c.invertida, temas: S.temasDe(c.cartaId) })),
        calendario: calendario ? { nascimento: calendario.nascimento.nome, reveillon: calendario.reveillon.nome, novo: calendario.novo.nome } : null,
        horaNascimento: p.extras && p.extras.horaNascimento ? 'informado (não utilizado: os pilares de BaZi não são calculados nesta metodologia)' : 'não informado',
        cidadeNascimento: p.extras && p.extras.cidadeNascimento ? 'informada (não utilizada nesta metodologia)' : 'não informada',
      },
      pesos, pesosConfigurados: pesosBase,
      redistribuicao: pesos.D === 0 ? 'Dimensão D sem dados de calendário: peso redistribuído proporcionalmente para A, B e C.' : 'sem redistribuição',
      relacoesChinesas: dimsPassagem.D ? { reveillon: dimsPassagem.D.relacao.rel, novo: dimsAno.D.relacao.rel, animais: dimsAno.D.relacaoAnimais } : null,
      pontuacaoPassagem: rankPassagem.map((r) => ({ cor: r.cor.id, total: r.total, porDimensao: r.porDim })),
      pontuacaoAno: rankAno.map((r) => ({ cor: r.cor.id, total: r.total, porDimensao: r.porDim })),
      finalidades: Object.fromEntries(finsOrdenadas.map(([f, v]) => [f, +v.toFixed(3)])),
      finalidadesFundamentadas: finsFundamentadas,
      criteriosDeDesempate: 'nota total → dimensão C (tarô) → dimensão A (numerologia) → ordem do ciclo de geração a partir do elemento do ano → identificador da cor',
      regrasDeSelecao: 'virada: principal + até 2 complementares com nota ≥ 72% da principal e elementos diferentes; ano: predominante + uma complementar por finalidade fundamentada (≥ 45% da principal), com nota ≥ 60% da predominante',
    },
  };
}

function fontesDaFinalidade(f, dims) {
  const fontes = [];
  ['C', 'A', 'B'].forEach((k) => dims[k].motivos.filter((m) => m.tipo === 'fins' && m.chave === f).sort((a, b) => b.peso - a.peso).slice(0, 1).forEach((m) => fontes.push(m.fonte.split(' — ')[0])));
  return fontes.length ? listaNatural([...new Set(fontes)]) : null;
}

module.exports = { recomendarCores, PESOS_PADRAO, redistribuir, sugestaoPorRelacao, dimensaoC };
