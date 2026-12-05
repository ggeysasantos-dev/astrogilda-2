'use strict';
/**
 * Alquimia das combinações — identifica como as cartas da mesa se relacionam.
 *
 * Tipos: reforço, complementação, contradição, espelhamento, bloqueio, transformação,
 * progressão, resolução, transição, continuidade, ruptura e causa-consequência.
 *
 * Fontes (da mais forte para a mais fraca):
 *  1. alquimias curadas (combinacoes-curadas.js)       5
 *  2. diálogos registrados nas fichas das cartas          3
 *  3. eixos definidos pela modalidade                     2
 *  4. passagens e oposições de temas                      2–2,5
 *  5. números (repetição e sequência)                     2
 *  6. orientação × papel (desafio, recurso)               2
 *  7. dignidades elementais e naipe                       0,5–1
 * Cada par recebe um tipo principal e a lista completa de motivos (para a IA aprofundar).
 */

const { obterCarta } = require('../tarot/baralho');
const S = require('./simbologia');
const { CURADAS } = require('./combinacoes-curadas');
const { ORDEM_PAPEL } = require('./modalidades');

const ROTULO_TIPO = Object.freeze({
  reforco: 'Reforço', complementacao: 'Complementação', contradicao: 'Contradição', espelhamento: 'Espelhamento',
  bloqueio: 'Bloqueio', transformacao: 'Transformação', progressao: 'Progressão', resolucao: 'Resolução',
  transicao: 'Transição', continuidade: 'Continuidade', ruptura: 'Ruptura', 'causa-consequencia': 'Causa e consequência',
});

const TIPOS_DE_FLUXO = new Set(['transformacao', 'progressao', 'resolucao', 'transicao', 'causa-consequencia', 'continuidade']);

function escolher(lista, semente, chave) {
  let h = 2166136261;
  const t = `${semente}|${chave}`;
  for (let i = 0; i < t.length; i += 1) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h = (h ^ (h >>> 13)) >>> 0;
  return lista[h % lista.length];
}

/** Ordem temporal de uma posição na mesa (passado antes de presente, meses em sequência...). */
function ordemTemporal(c, papel) {
  const num = String(c.posicaoId).match(/(\d+)$/);
  const base = (ORDEM_PAPEL[papel] || 5) * 100;
  return base + (papel === 'periodo' && num ? Number(num[1]) : 0) + c.ordemRevelacao / 100;
}

/** Enriquece as cartas sorteadas com dados simbólicos (sem alterar o registro). */
function prepararCartas(tiragem, regras) {
  return tiragem.cartas.map((c) => {
    const carta = obterCarta(c.cartaId);
    const papel = regras.papeis[c.posicaoId];
    return {
      posicaoId: c.posicaoId, rotulo: c.rotulo, pergunta: c.pergunta, cartaId: c.cartaId, nome: c.nome,
      invertida: c.invertida, ordemRevelacao: c.ordemRevelacao,
      carta, papel, ordem: ordemTemporal(c, papel), temas: S.temasDe(c.cartaId), carga: S.carga(c.cartaId),
      elemento: S.elementoDe(carta), essencia: S.essencia(carta),
      numero: carta.ficha.correspondenciasNumerologicas.numeroNumerologico,
    };
  });
}

function nomeComOrientacao(c) {
  return c.invertida ? `${c.nome} (invertida)` : c.nome;
}

const MODELOS = {
  reforco: [
    '{A} e {B} batem na mesma tecla — {tema}. O que aparece em “{pa}” não é um episódio isolado: é o tom dominante da questão, e por isso merece mais atenção do que o resto.',
    'Quando {a} encontra {b}, o tema {tema} deixa de ser detalhe e vira centro. A mesa insiste nele por dois caminhos diferentes.',
  ],
  complementacao: [
    '{B} completa o que {A} começa: a energia de {a} ganha, com {b}, a peça que faltava para sair do plano das intenções.',
    '{A} e {B} se ajudam. Sozinha, a energia de {a} poderia se dispersar; ao lado de {b}, encontra forma e direção.',
  ],
  contradicao: [
    'Há uma tensão entre {A} ({ta}) e {B} ({tb}). Não é contradição da leitura: é o conflito real que a questão carrega, e ele pede uma escolha consciente em vez de esperar que um lado vença sozinho.',
    '{A} puxa para {ta}; {B}, para {tb}. Essa tensão é parte da resposta: mostra que você está entre duas necessidades legítimas, e não diante de uma certa e outra errada.',
  ],
  espelhamento: [
    '{A} e {B} se espelham: o que aparece em “{pa}” volta, com outra roupagem, em “{pb}”. Vale observar onde esse mesmo padrão se repete na sua rotina.',
    'Há um reflexo entre “{pa}” e “{pb}”: {a} e {b} falam da mesma lição por ângulos diferentes.',
  ],
  bloqueio: [
    '{A} trava o fluxo de {B}: {b} existe como possibilidade, mas {a} funciona como freio enquanto não for olhado de frente.',
    'O potencial de {B} esbarra em {A}. Antes de colher o que “{pb}” promete, a mesa pede que se resolva o nó de “{pa}”.',
  ],
  transformacao: [
    'Entre {A} e {B} há uma passagem: o que em “{pa}” é {ta} tende a se converter em {tb} em “{pb}”. A carta posterior não anula a anterior — mostra o que pode nascer dela.',
    'A mesa desenha uma alquimia de {ta} em {tb}: {a} é a matéria-prima, {b} o que ela pode virar se for trabalhada.',
  ],
  progressao: [
    '{A} e {B} formam um degrau: {a} prepara o terreno e {b} é o passo seguinte do mesmo processo.',
    'Há uma escada entre “{pa}” e “{pb}”: o movimento de {a} amadurece em {b}.',
  ],
  resolucao: [
    '{B} responde a {A}: diante de {a}, o caminho apontado é {b}.',
    'Se {A} mostra o nó, {B} mostra onde puxar o fio: {b} é a resposta simbólica para {a}.',
  ],
  transicao: [
    'De {A} para {B}, a mesa desenha uma travessia: sai-se de {a} rumo a {b}, e o meio do caminho costuma ser o trecho mais desconfortável.',
    'Entre “{pa}” e “{pb}” há uma mudança de estação: {a} vai cedendo lugar a {b}.',
  ],
  continuidade: [
    '{A} e {B} pertencem à mesma história: o assunto de “{pa}” segue em curso em “{pb}”, sem ponto final ainda.',
    'O fio que começa em {A} continua em {B}. Não é um tema novo: é o mesmo, num estágio seguinte.',
  ],
  ruptura: [
    '{B} rompe o que {A} sustentava: o que em “{pa}” era {ta} encontra em “{pb}” um corte. Nem toda ruptura é perda; às vezes é o fim do que já não se sustentava.',
    'Há uma quebra entre {A} e {B}: o que havia de {a} não tende a seguir intacto, e {b} marca esse ponto de virada.',
  ],
  'causa-consequencia': [
    '{A} ajuda a explicar {B}: {a}, em “{pa}”, é parte da causa do que aparece como {b} em “{pb}”.',
    'O que se vê em “{pb}” tem raiz em “{pa}”: {a} preparou o cenário para {b}.',
  ],
};

function preencher(modelo, a, b, extras) {
  return S.contrair(modelo
    .replace(/\{A\}/g, nomeComOrientacao(a)).replace(/\{B\}/g, nomeComOrientacao(b))
    .replace(/\{a\}/g, a.essencia).replace(/\{b\}/g, b.essencia)
    .replace(/\{pa\}/g, a.rotulo).replace(/\{pb\}/g, b.rotulo)
    .replace(/\{tema\}/g, extras.tema || 'o mesmo assunto')
    .replace(/\{ta\}/g, extras.ta || a.essencia).replace(/\{tb\}/g, extras.tb || b.essencia));
}

function tipoDoEixo(eixo, a, b) {
  switch (eixo) {
    case 'causa': return 'causa-consequencia';
    case 'transicao': return 'transicao';
    case 'espelho': return 'espelhamento';
    case 'resolucao': return 'resolucao';
    case 'tensao': return S.temasOpostos(a.temas, b.temas).length || Math.sign(a.carga) !== Math.sign(b.carga) ? 'contradicao' : 'complementacao';
    default: return 'complementacao';
  }
}

function eixoDoPar(regras, a, b) {
  return regras.eixos.find((e) => (e.a === a.posicaoId && e.b === b.posicaoId) || (e.a === b.posicaoId && e.b === a.posicaoId)) || null;
}

/** Todos os motivos de relação entre duas cartas (a vem antes de b no tempo). */
function motivosDoPar(a, b, regras) {
  const m = [];
  const relFicha = a.carta.ficha.relacoes.find((r) => r.com === b.cartaId) || b.carta.ficha.relacoes.find((r) => r.com === a.cartaId);
  if (relFicha) m.push({ tipo: 'complementacao', peso: 3, fonte: 'ficha', detalhe: relFicha.nota });

  const eixo = eixoDoPar(regras, a, b);
  if (eixo) m.push({ tipo: eixo.tipo || tipoDoEixo(eixo.tipoEixo, a, b), peso: 2, fonte: 'eixo', detalhe: `eixo da mesa: ${eixo.rotulo || eixo.tipoEixo}` });

  const trans = S.passagens(S.TRANSFORMACOES, a.temas, b.temas);
  if (trans.length) {
    const tipo = ['conselho', 'resultado', 'recurso'].includes(b.papel) ? 'resolucao' : 'transformacao';
    m.push({ tipo, peso: 2.5, fonte: 'temas', ta: S.TEMA_TEXTO[trans[0][0]], tb: S.TEMA_TEXTO[trans[0][1]], detalhe: `${trans[0][0]} → ${trans[0][1]}` });
  }
  const rup = S.passagens(S.RUPTURAS, a.temas, b.temas);
  if (rup.length) m.push({ tipo: 'ruptura', peso: 2.5, fonte: 'temas', ta: S.TEMA_TEXTO[rup[0][0]], tb: S.TEMA_TEXTO[rup[0][1]], detalhe: `${rup[0][0]} → ${rup[0][1]}` });
  const opostos = S.temasOpostos(a.temas, b.temas);
  if (opostos.length && !trans.length && !rup.length) {
    m.push({ tipo: 'contradicao', peso: 2, fonte: 'temas', ta: S.TEMA_TEXTO[opostos[0][0]], tb: S.TEMA_TEXTO[opostos[0][1]], detalhe: `${opostos[0][0]} × ${opostos[0][1]}` });
  }
  const comuns = a.temas.filter((t) => b.temas.includes(t));
  if (comuns.length >= 2 || (comuns.length === 1 && a.elemento && a.elemento === b.elemento)) {
    m.push({ tipo: 'reforco', peso: 1.5 + comuns.length * 0.25, fonte: 'temas', tema: comuns.map((t) => S.TEMA_TEXTO[t]).join(' e '), detalhe: `temas em comum: ${comuns.join(', ')}` });
  }

  const A = a.carta; const B = b.carta;
  if (A.arcano === 'menor' && B.arcano === 'menor' && A.numero === B.numero) {
    m.push({ tipo: 'espelhamento', peso: 2, fonte: 'numeros', detalhe: `mesmo número (${A.numero})` });
  } else if (a.numero && a.numero === b.numero) {
    m.push({ tipo: 'espelhamento', peso: 1.5, fonte: 'numeros', detalhe: `mesma vibração numerológica (${a.numero})` });
  }
  const mesmoNaipe = A.naipe && A.naipe === B.naipe;
  if ((mesmoNaipe || (A.arcano === 'maior' && B.arcano === 'maior')) && B.numero - A.numero === 1) {
    m.push({ tipo: 'progressao', peso: 2, fonte: 'numeros', detalhe: `sequência ${A.numero} → ${B.numero}` });
  }

  const papeis = [a.papel, b.papel];
  if (papeis.includes('desafio') && papeis.includes('recurso')) {
    const rec = a.papel === 'recurso' ? a : b;
    const des = a.papel === 'desafio' ? a : b;
    if (rec.invertida && !des.invertida) m.push({ tipo: 'bloqueio', peso: 2, fonte: 'orientacao', detalhe: 'o recurso está invertido diante do desafio' });
    else m.push({ tipo: 'resolucao', peso: 1.5, fonte: 'papel', detalhe: 'o recurso responde ao desafio' });
  }
  if (a.invertida && !b.invertida && a.carga < 0 && b.carga > 0 && TIPOS_DE_FLUXO.has('transformacao')) {
    m.push({ tipo: 'transformacao', peso: 1, fonte: 'orientacao', detalhe: 'peso que se solta (invertida) antes de algo luminoso' });
  }

  const dig = S.dignidadeElemental(a.elemento, b.elemento);
  if (dig === 'contradicao') m.push({ tipo: 'contradicao', peso: 1, fonte: 'elementos', detalhe: `${a.elemento} × ${b.elemento}` });
  else if (dig === 'complementacao') m.push({ tipo: 'complementacao', peso: 0.5, fonte: 'elementos', detalhe: `${a.elemento} + ${b.elemento}` });
  else if (dig === 'reforco') m.push({ tipo: mesmoNaipe ? 'continuidade' : 'reforco', peso: mesmoNaipe ? 1 : 0.5, fonte: 'elementos', detalhe: mesmoNaipe ? `mesmo naipe (${A.naipe})` : `mesmo elemento (${a.elemento})` });
  return m;
}

function curadasPresentes(cartas) {
  const porId = new Map(cartas.map((c) => [c.cartaId, c]));
  return CURADAS.filter((cur) => cur.cartas.every((id) => porId.has(id))).filter((cur) => {
    if (!cur.emOrdem) return true;
    const ordens = cur.cartas.map((id) => porId.get(id).ordem);
    return ordens.every((o, i) => i === 0 || o > ordens[i - 1]);
  }).map((cur) => ({ curada: cur, membros: cur.cartas.map((id) => porId.get(id)) }));
}

/**
 * @returns {{ relacoes: Array, arco: object|null, porPosicao: Object<string, Array> }}
 */
function analisarCombinacoes(cartasPrep, regras, semente) {
  const ord = [...cartasPrep].sort((x, y) => x.ordem - y.ordem);
  const relacoes = [];

  curadasPresentes(ord).forEach(({ curada, membros }) => {
    relacoes.push({
      tipo: curada.tipo, rotuloTipo: ROTULO_TIPO[curada.tipo], fonte: 'curada', peso: 5 + membros.length,
      posicoes: membros.map((c) => c.posicaoId), cartas: membros.map((c) => c.nome),
      leitura: curada.leitura, motivos: [{ tipo: curada.tipo, fonte: 'curada', detalhe: 'alquimia curada da Astrogilda' }],
    });
  });
  const usoDoTipo = {};
  const modelo = (tipo, chave) => {
    const lista = MODELOS[tipo];
    const n = usoDoTipo[tipo] || 0;
    usoDoTipo[tipo] = n + 1;
    const base = lista.indexOf(escolher(lista, semente, `tipo.${tipo}`));
    return { texto: lista[(base + n) % lista.length], curto: n >= lista.length };
  };
  const primeiraFrase = (t) => (t.match(/^.*?[.!?](\s|$)/) || [t])[0].trim();
  const jaCobertos = new Set(relacoes.flatMap((r) => (r.posicoes.length === 2 ? [r.posicoes.slice().sort().join('|')] : [])));

  for (let i = 0; i < ord.length; i += 1) {
    for (let j = i + 1; j < ord.length; j += 1) {
      const a = ord[i]; const b = ord[j];
      const chave = [a.posicaoId, b.posicaoId].sort().join('|');
      const eixo = eixoDoPar(regras, a, b);
      const prioritario = Boolean(eixo && eixo.prioritario);
      if (jaCobertos.has(chave) && !prioritario) continue;
      const motivos = motivosDoPar(a, b, regras);
      if (!motivos.length) continue;
      const principal = motivos.slice().sort((x, y) => y.peso - x.peso)[0];
      const peso = principal.peso + 0.3 * motivos.filter((x) => x !== principal).reduce((s, x) => s + x.peso, 0);
      if (peso < 2 && !prioritario) continue;
      let leitura;
      if (principal.fonte === 'ficha') {
        // Diálogo registrado na ficha + o motivo estrutural mais forte (quando houver), para não ficar só na nota.
        const segundo = motivos.filter((x) => x.fonte !== 'ficha' && x.fonte !== 'elementos').sort((x, y) => y.peso - x.peso)[0];
        leitura = `${nomeComOrientacao(a)} e ${nomeComOrientacao(b)} conversam diretamente: ${principal.detalhe.charAt(0).toLowerCase()}${principal.detalhe.slice(1)}`;
        const md = modelo(segundo ? segundo.tipo : 'complementacao', chave);
        const extra = preencher(md.texto, a, b, segundo || {});
        leitura += ` ${md.curto ? primeiraFrase(extra) : extra}`;
        if (segundo) principal.tipo = segundo.tipo;
      } else {
        const md = modelo(principal.tipo, chave);
        if (principal.tipo === 'reforco' && !principal.tema) {
          principal.tema = `${a.essencia} e ${b.essencia} ${eixo && eixo.rotulo ? `no eixo ${eixo.rotulo.toLowerCase()}` : 'na mesma direção'}`;
        }
        leitura = preencher(md.texto, a, b, principal);
        if (md.curto) leitura = primeiraFrase(leitura);
      }
      relacoes.push({
        tipo: principal.tipo, rotuloTipo: ROTULO_TIPO[principal.tipo], fonte: principal.fonte, peso: Math.round(peso * 100) / 100,
        posicoes: [a.posicaoId, b.posicaoId], cartas: [a.nome, b.nome], leitura,
        ...(eixo && eixo.rotulo ? { eixo: { rotulo: eixo.rotulo, prioritario } } : {}),
        motivos: motivos.map(({ tipo, fonte, detalhe }) => ({ tipo, fonte, detalhe })),
      });
    }
  }

  // Seleção das relações relevantes: as mais fortes, com diversidade e sem sobrecarregar uma carta.
  const limite = Math.min(8, Math.max(2, Math.ceil(ord.length * 0.8)));
  const usoPorCarta = new Map();
  const selecionadas = [];
  const fixa = (r) => r.fonte === 'curada' || (r.eixo && r.eixo.prioritario);
  relacoes.sort((x, y) => (fixa(y) - fixa(x)) || (y.peso - x.peso)).forEach((r) => {
    if (selecionadas.length >= limite && !fixa(r)) return;
    const saturada = r.posicoes.some((p) => (usoPorCarta.get(p) || 0) >= 3);
    if (saturada && !fixa(r)) return;
    selecionadas.push(r);
    r.posicoes.forEach((p) => usoPorCarta.set(p, (usoPorCarta.get(p) || 0) + 1));
  });

  // Arco narrativo: a maior cadeia temporal ligada por relações de fluxo.
  const fluxo = new Map();
  relacoes.filter((r) => r.posicoes.length === 2 && TIPOS_DE_FLUXO.has(r.tipo)).forEach((r) => {
    fluxo.set(r.posicoes.join('>'), r);
  });
  let melhor = [];
  const ids = ord.map((c) => c.posicaoId);
  function estender(caminho) {
    if (caminho.length > melhor.length) melhor = caminho.slice();
    const ultimo = caminho[caminho.length - 1];
    ids.slice(ids.indexOf(ultimo) + 1).forEach((prox) => {
      if (fluxo.has(`${ultimo}>${prox}`) && caminho.length < 5) estender([...caminho, prox]);
    });
  }
  ids.forEach((id) => estender([id]));
  let arco = null;
  if (melhor.length >= 3) {
    const membros = melhor.map((id) => ord.find((c) => c.posicaoId === id));
    arco = {
      posicoes: melhor,
      cartas: membros.map(nomeComOrientacao),
      leitura: `Lidas em sequência, ${membros.map((c) => `“${c.rotulo}”, com ${c.nome}${c.invertida ? ' invertida' : ''}`).join('; depois ')} formam um único movimento: parte-se de ${membros[0].essencia} e chega-se a ${membros[membros.length - 1].essencia}. As cartas do meio mostram o caminho dessa passagem — ${membros.slice(1, -1).map((c) => c.essencia).join(' e ')}.`,
    };
  }

  const porPosicao = {};
  selecionadas.forEach((r) => r.posicoes.forEach((p) => { (porPosicao[p] = porPosicao[p] || []).push(r); }));
  return { relacoes: selecionadas, todasAsRelacoes: relacoes.length, arco, porPosicao };
}

module.exports = {
  ROTULO_TIPO,
  prepararCartas,
  nomeComOrientacao,
  motivosDoPar,
  analisarCombinacoes,
  escolher,
};
