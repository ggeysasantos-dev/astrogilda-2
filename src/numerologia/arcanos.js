'use strict';
/**
 * Correspondência entre números e Arcanos Maiores.
 *
 * A ordem de Força/Justiça muda conforme o baralho:
 *  - 'rider-waite' (padrão): 8 = A Força, 11 = A Justiça
 *  - 'marselha':             8 = A Justiça, 11 = A Força
 * Defina ASTROGILDA_SISTEMA_ARCANOS=marselha se o baralho do app seguir Marselha.
 */

const { somarDigitos } = require('./reducao');

const NOMES_ARCANOS = Object.freeze({
  louco: 'O Louco', mago: 'O Mago', sacerdotisa: 'A Sacerdotisa', imperatriz: 'A Imperatriz',
  imperador: 'O Imperador', hierofante: 'O Hierofante', enamorados: 'Os Enamorados', carro: 'O Carro',
  forca: 'A Força', eremita: 'O Eremita', roda: 'A Roda da Fortuna', justica: 'A Justiça',
  enforcado: 'O Enforcado', morte: 'A Morte', temperanca: 'A Temperança', diabo: 'O Diabo',
  torre: 'A Torre', estrela: 'A Estrela', lua: 'A Lua', sol: 'O Sol', julgamento: 'O Julgamento',
  mundo: 'O Mundo',
});

const BASE_ORDEM = ['louco', 'mago', 'sacerdotisa', 'imperatriz', 'imperador', 'hierofante', 'enamorados', 'carro',
  null, 'eremita', 'roda', null, 'enforcado', 'morte', 'temperanca', 'diabo', 'torre', 'estrela', 'lua', 'sol',
  'julgamento', 'mundo'];

const ORDENS = Object.freeze({
  'rider-waite': Object.freeze(BASE_ORDEM.map((id, i) => id || (i === 8 ? 'forca' : 'justica'))),
  marselha: Object.freeze(BASE_ORDEM.map((id, i) => id || (i === 8 ? 'justica' : 'forca'))),
});

function sistemaAtual(sistema) {
  const s = (sistema || process.env.ASTROGILDA_SISTEMA_ARCANOS || 'rider-waite').toLowerCase();
  return ORDENS[s] ? s : 'rider-waite';
}

/** Arcano correspondente a um número 0–22 (22 = O Louco). */
function arcanoPorNumero(numero, sistema) {
  if (!Number.isInteger(numero) || numero < 0 || numero > 22) {
    throw new Error(`Número de arcano fora do intervalo 0–22: ${numero}`);
  }
  const n = numero === 22 ? 0 : numero;
  const s = sistemaAtual(sistema);
  const id = ORDENS[s][n];
  return { numero: n, id, nome: NOMES_ARCANOS[id], sistema: s };
}

/** Reduz somando dígitos enquanto o total for maior que 22. */
function reduzirAte22(total) {
  const etapas = [total];
  let atual = total;
  while (atual > 22) {
    atual = somarDigitos(atual);
    etapas.push(atual);
  }
  return { valor: atual, etapas };
}

/**
 * Arcano de nascimento: dia + mês + ano (valores inteiros), reduzido até ≤ 22.
 * Ex.: 15/03/1985 → 15 + 3 + 1985 = 2003 → 5 → O Hierofante.
 */
function arcanoDeNascimento(nascimento, sistema) {
  const total = nascimento.dia + nascimento.mes + nascimento.ano;
  const r = reduzirAte22(total);
  const a = arcanoPorNumero(r.valor, sistema);
  return { ...a, valor: a.numero, bruto: total, etapas: r.etapas };
}

/**
 * Arcano anual: dia + mês de nascimento + ano de referência, reduzido até ≤ 22.
 * Vale de 1º de janeiro a 31 de dezembro do ano de referência.
 */
function arcanoAnual(nascimento, anoReferencia, sistema) {
  const total = nascimento.dia + nascimento.mes + anoReferencia;
  const r = reduzirAte22(total);
  const a = arcanoPorNumero(r.valor, sistema);
  return { ...a, valor: a.numero, ano: anoReferencia, bruto: total, etapas: r.etapas };
}

/**
 * Arcano associado a um indicador numerológico (1–9, 11, 22, 33).
 * 33 não tem arcano próprio: usa a raiz 6 (Os Enamorados). 0 (desafio) → O Louco.
 */
function arcanoDoIndicador(valor, sistema) {
  if (valor === 33) return { ...arcanoPorNumero(6, sistema), observacao: '33 usa o arcano da raiz 6' };
  return arcanoPorNumero(valor, sistema);
}

module.exports = {
  NOMES_ARCANOS,
  ORDENS,
  sistemaAtual,
  arcanoPorNumero,
  reduzirAte22,
  arcanoDeNascimento,
  arcanoAnual,
  arcanoDoIndicador,
};
