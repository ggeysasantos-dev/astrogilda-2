'use strict';
/**
 * Funções matemáticas de cada indicador numerológico.
 * Cada função recebe dados já validados/normalizados e devolve um objeto com
 * { valor, mestre, etapas, ... } — nunca texto interpretativo.
 */

const { detalharParte } = require('./tabela');
const { reduzir, reduzirSimples, raiz, MESTRES_PADRAO, MESTRES_SEM_33, SEM_MESTRES } = require('./reducao');
const { idadeEm } = require('./datas');

// ---------------------------------------------------------------------------
// Indicadores do nome
// ---------------------------------------------------------------------------

/**
 * Soma por parte do nome (cada parte é reduzida preservando mestres) e depois
 * reduz o total preservando mestres.
 * @param {string[]} partes  partes normalizadas (A–Z)
 * @param {'todas'|'vogal'|'consoante'} filtro
 */
function somaPorPartes(partes, filtro) {
  const detalhes = partes.map((parte) => {
    const letras = detalharParte(parte).filter((l) => filtro === 'todas' || l.tipo === filtro);
    const soma = letras.reduce((acc, l) => acc + l.valor, 0);
    const r = reduzir(soma, { mestres: MESTRES_PADRAO });
    return { parte, letrasConsideradas: letras.map((l) => l.letra).join(''), soma, reduzido: r.valor };
  });
  const totalPartes = detalhes.reduce((acc, d) => acc + d.reduzido, 0);
  const r = reduzir(totalPartes, { mestres: MESTRES_PADRAO });
  return { valor: r.valor, mestre: r.mestre, etapas: r.etapas, partes: detalhes };
}

/** Número de expressão (destino): todas as letras. */
function numeroDeExpressao(partes) {
  return somaPorPartes(partes, 'todas');
}

/** Número da alma (motivação, desejo do coração): vogais. */
function numeroDaAlma(partes) {
  return somaPorPartes(partes, 'vogal');
}

/** Número de personalidade (impressão externa): consoantes. */
function numeroDePersonalidade(partes) {
  return somaPorPartes(partes, 'consoante');
}

/** Contagem de 1–9 nas letras do nome completo. */
function contarFrequencias(partes) {
  const freq = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  partes.forEach((p) => detalharParte(p).forEach((l) => { freq[l.valor] += 1; }));
  return freq;
}

/** Lições cármicas: números de 1 a 9 que não aparecem em nenhuma letra do nome. */
function licoesCarmicas(partes) {
  const freq = contarFrequencias(partes);
  const ausentes = Object.keys(freq).map(Number).filter((n) => freq[n] === 0);
  return { valores: ausentes, quantidade: ausentes.length, frequencias: freq };
}

/** Paixões ocultas: número(s) de maior frequência no nome (empates retornam todos). */
function paixoesOcultas(partes) {
  const freq = contarFrequencias(partes);
  const maximo = Math.max(...Object.values(freq));
  const valores = Object.keys(freq).map(Number).filter((n) => freq[n] === maximo && maximo > 0);
  return { valores, ocorrencias: maximo, frequencias: freq };
}

// ---------------------------------------------------------------------------
// Indicadores da data de nascimento
// ---------------------------------------------------------------------------

/**
 * Caminho de vida: reduz dia, mês e ano separadamente (preservando mestres),
 * soma os três e reduz o total preservando 11, 22 e 33.
 */
function caminhoDeVida(nascimento) {
  const d = reduzir(nascimento.dia, { mestres: MESTRES_PADRAO });
  const m = reduzir(nascimento.mes, { mestres: MESTRES_PADRAO });
  const a = reduzir(nascimento.ano, { mestres: MESTRES_PADRAO });
  const soma = d.valor + m.valor + a.valor;
  const r = reduzir(soma, { mestres: MESTRES_PADRAO });
  return {
    valor: r.valor,
    mestre: r.mestre,
    etapas: r.etapas,
    componentes: { dia: d.valor, mes: m.valor, ano: a.valor },
  };
}

/** Número de nascimento: o dia, reduzido preservando 11 e 22. Mantém o dia original. */
function numeroDeNascimento(nascimento) {
  const r = reduzir(nascimento.dia, { mestres: MESTRES_SEM_33 });
  return { valor: r.valor, mestre: r.mestre, etapas: r.etapas, dia: nascimento.dia };
}

/** Número de maturidade: caminho de vida + expressão (com mestres), reduzido preservando mestres. */
function numeroDeMaturidade(caminho, expressao) {
  const soma = caminho.valor + expressao.valor;
  const r = reduzir(soma, { mestres: MESTRES_PADRAO });
  return { valor: r.valor, mestre: r.mestre, etapas: r.etapas, componentes: { caminhoDeVida: caminho.valor, expressao: expressao.valor } };
}

/** Componentes de 1 dígito usados em pináculos e desafios. */
function componentesSimples(nascimento) {
  return {
    mes: reduzirSimples(nascimento.mes),
    dia: reduzirSimples(nascimento.dia),
    ano: reduzirSimples(nascimento.ano),
  };
}

/**
 * Faixas etárias dos 4 ciclos (pináculos e desafios compartilham as mesmas faixas).
 * 1º ciclo: do nascimento até (36 − raiz do caminho de vida), exclusivo.
 * 2º e 3º: 9 anos cada. 4º: até o fim da vida.
 */
function faixasDosCiclos(caminho, nascimento) {
  const fim1 = 36 - raiz(caminho.valor);
  const faixas = [
    { idadeInicio: 0, idadeFim: fim1 },
    { idadeInicio: fim1, idadeFim: fim1 + 9 },
    { idadeInicio: fim1 + 9, idadeFim: fim1 + 18 },
    { idadeInicio: fim1 + 18, idadeFim: null },
  ];
  return faixas.map((f) => ({
    ...f,
    anoInicio: nascimento.ano + f.idadeInicio,
    anoFim: f.idadeFim === null ? null : nascimento.ano + f.idadeFim,
  }));
}

function indiceDoCicloAtual(faixas, idade) {
  const i = faixas.findIndex((f) => idade >= f.idadeInicio && (f.idadeFim === null || idade < f.idadeFim));
  return i === -1 ? 0 : i;
}

/** Pináculos: P1 = mês+dia, P2 = dia+ano, P3 = P1+P2, P4 = mês+ano (mestres 11/22 preservados no resultado). */
function pinaculos(nascimento, caminho, referencia) {
  const c = componentesSimples(nascimento);
  const red = (n) => reduzir(n, { mestres: MESTRES_SEM_33 });
  const p1 = red(c.mes + c.dia);
  const p2 = red(c.dia + c.ano);
  const p3 = red(p1.valor + p2.valor);
  const p4 = red(c.mes + c.ano);
  const faixas = faixasDosCiclos(caminho, nascimento);
  const idade = idadeEm(nascimento, referencia);
  const atual = indiceDoCicloAtual(faixas, idade);
  const lista = [p1, p2, p3, p4].map((p, i) => ({
    ordem: i + 1, valor: p.valor, mestre: p.mestre, etapas: p.etapas, ...faixas[i], atual: i === atual,
  }));
  return { lista, atual: lista[atual], idadeNaReferencia: idade, componentes: c };
}

/** Desafios: D1 = |mês−dia|, D2 = |dia−ano|, D3 = |D1−D2| (principal), D4 = |mês−ano|. Valores 0–8. */
function desafios(nascimento, caminho, referencia) {
  const c = componentesSimples(nascimento);
  const d1 = Math.abs(c.mes - c.dia);
  const d2 = Math.abs(c.dia - c.ano);
  const d3 = Math.abs(d1 - d2);
  const d4 = Math.abs(c.mes - c.ano);
  const faixas = faixasDosCiclos(caminho, nascimento);
  const idade = idadeEm(nascimento, referencia);
  const atual = indiceDoCicloAtual(faixas, idade);
  const lista = [d1, d2, d3, d4].map((v, i) => ({
    ordem: i + 1, valor: v, principal: i === 2, ...faixas[i], atual: i === atual,
  }));
  return { lista, atual: lista[atual], principal: lista[2], idadeNaReferencia: idade, componentes: c };
}

// ---------------------------------------------------------------------------
// Ciclos temporais (janeiro a dezembro)
// ---------------------------------------------------------------------------

/** Ano universal: soma dos dígitos do ano, reduzida a 1–9 (sinaliza 11/22 no caminho). */
function anoUniversal(ano) {
  const r = reduzir(ano, { mestres: SEM_MESTRES });
  return { ano, valor: r.valor, etapas: r.etapas, vibracaoMestre: r.mestreNoCaminho };
}

/**
 * Ano pessoal (ciclo de 1º de janeiro a 31 de dezembro):
 * dia reduzido + mês reduzido + ano de referência reduzido → reduzido a 1–9.
 * vibracaoMestre indica se 11 ou 22 surgiu na soma (nuance, não substitui o valor).
 */
function anoPessoal(nascimento, anoReferencia) {
  const d = reduzirSimples(nascimento.dia);
  const m = reduzirSimples(nascimento.mes);
  const a = reduzirSimples(anoReferencia);
  const r = reduzir(d + m + a, { mestres: SEM_MESTRES });
  return { ano: anoReferencia, valor: r.valor, etapas: r.etapas, vibracaoMestre: r.mestreNoCaminho, componentes: { dia: d, mes: m, ano: a } };
}

/** Mês pessoal: ano pessoal + mês do calendário, reduzido a 1–9. */
function mesPessoal(nascimento, anoReferencia, mesReferencia) {
  const ap = anoPessoal(nascimento, anoReferencia);
  const r = reduzir(ap.valor + mesReferencia, { mestres: SEM_MESTRES });
  return { ano: anoReferencia, mes: mesReferencia, valor: r.valor, etapas: r.etapas, vibracaoMestre: r.mestreNoCaminho, anoPessoal: ap.valor };
}

/** Dia pessoal: mês pessoal + dia do calendário, reduzido a 1–9 (usado no tarô do dia). */
function diaPessoal(nascimento, referencia) {
  const mp = mesPessoal(nascimento, referencia.ano, referencia.mes);
  const r = reduzir(mp.valor + referencia.dia, { mestres: SEM_MESTRES });
  return { data: { ...referencia }, valor: r.valor, etapas: r.etapas, vibracaoMestre: r.mestreNoCaminho, mesPessoal: mp.valor };
}

module.exports = {
  somaPorPartes,
  numeroDeExpressao,
  numeroDaAlma,
  numeroDePersonalidade,
  contarFrequencias,
  licoesCarmicas,
  paixoesOcultas,
  caminhoDeVida,
  numeroDeNascimento,
  numeroDeMaturidade,
  componentesSimples,
  faixasDosCiclos,
  pinaculos,
  desafios,
  anoUniversal,
  anoPessoal,
  mesPessoal,
  diaPessoal,
};
