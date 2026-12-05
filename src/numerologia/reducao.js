'use strict';
/**
 * Redução numérica (soma teosófica) com controle explícito de números mestres.
 */

const MESTRES_PADRAO = Object.freeze([11, 22, 33]);
const MESTRES_SEM_33 = Object.freeze([11, 22]);
const SEM_MESTRES = Object.freeze([]);

function somarDigitos(n) {
  return String(Math.abs(Math.trunc(n)))
    .split('')
    .reduce((acc, d) => acc + Number(d), 0);
}

/**
 * Reduz um inteiro não negativo até 1 dígito, preservando os mestres informados.
 * @param {number} n
 * @param {{ mestres?: number[] }} [opcoes]
 * @returns {{ valor: number, mestre: boolean, bruto: number, etapas: number[], mestreNoCaminho: number|null }}
 *   - etapas: sequência completa (inclui o bruto e o resultado);
 *   - mestreNoCaminho: primeiro 11/22/33 que apareceu na redução, mesmo que não preservado
 *     (útil para sinalizar "vibração mestre" em anos e meses pessoais).
 */
function reduzir(n, opcoes = {}) {
  if (!Number.isInteger(n) || n < 0) {
    throw new Error(`reduzir() exige inteiro não negativo, recebeu: ${n}`);
  }
  const mestres = opcoes.mestres || MESTRES_PADRAO;
  const etapas = [n];
  let mestreNoCaminho = MESTRES_PADRAO.includes(n) ? n : null;
  let atual = n;
  while (atual > 9 && !mestres.includes(atual)) {
    atual = somarDigitos(atual);
    etapas.push(atual);
    if (mestreNoCaminho === null && MESTRES_PADRAO.includes(atual)) mestreNoCaminho = atual;
  }
  return {
    valor: atual,
    mestre: mestres.includes(atual) && atual > 9,
    bruto: n,
    etapas,
    mestreNoCaminho,
  };
}

/** Atalho: reduz até 1–9 sem preservar mestres (o 0 permanece 0). */
function reduzirSimples(n) {
  return reduzir(n, { mestres: SEM_MESTRES }).valor;
}

/** Converte um mestre em sua raiz (11→2, 22→4, 33→6); outros valores ficam iguais. */
function raiz(n) {
  return n > 9 ? reduzirSimples(n) : n;
}

module.exports = {
  MESTRES_PADRAO,
  MESTRES_SEM_33,
  SEM_MESTRES,
  somarDigitos,
  reduzir,
  reduzirSimples,
  raiz,
};
