'use strict';
/**
 * Embaralhamento e sorteio — Fisher-Yates com aleatoriedade criptográfica (crypto.randomInt).
 *
 * Regras invioláveis:
 *  - Nenhum dado pessoal (nome, data, numerologia) entra no sorteio.
 *  - O sorteio de uma consulta acontece UMA vez. Não existe "sortear de novo".
 *  - A IA não escolhe, troca, remove nem reordena cartas: ela só recebe o resultado registrado.
 */

const crypto = require('crypto');
const { IDS } = require('./baralho');

/** Inteiro uniforme em [0, max) — fonte segura. */
function aleatorioSeguro(max) {
  return crypto.randomInt(0, max);
}

/**
 * Fisher-Yates (Durstenfeld): percorre do fim ao início trocando cada posição por uma
 * posição aleatória entre 0 e i. Devolve uma CÓPIA embaralhada.
 * @param {Array} itens
 * @param {(max:number)=>number} [rng]  só para testes; em produção é sempre crypto.randomInt
 */
function fisherYates(itens, rng = aleatorioSeguro) {
  const a = itens.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = rng(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Embaralha as 78 cartas. */
function embaralharBaralho(rng) {
  return fisherYates(IDS, rng);
}

/**
 * Corte simbólico: o consulente escolhe um dos três montes; o monte escolhido vai para o topo
 * e os demais o seguem na ordem original. Não altera quais cartas existem, só a ordem.
 * @param {string[]} baralho
 * @param {0|1|2} monte
 */
function cortar(baralho, monte) {
  if (![0, 1, 2].includes(monte)) throw new Error('Corte inválido: escolha o monte 0, 1 ou 2.');
  const t = Math.floor(baralho.length / 3);
  const montes = [baralho.slice(0, t), baralho.slice(t, 2 * t), baralho.slice(2 * t)];
  const resto = montes.filter((_, i) => i !== monte);
  return [...montes[monte], ...resto[0], ...resto[1]];
}

/**
 * Orientação de cada carta. Probabilidade padrão de invertida: 50%.
 * Usa resolução de 1/1.000.000 para permitir outras proporções no futuro.
 */
function sortearOrientacao(probabilidadeInvertida = 0.5, rng = aleatorioSeguro) {
  if (!(probabilidadeInvertida >= 0 && probabilidadeInvertida <= 1)) throw new Error('Probabilidade inválida.');
  return rng(1000000) < Math.round(probabilidadeInvertida * 1000000);
}

/**
 * Retira N cartas do topo (sem reposição: repetição impossível) e sorteia a orientação de cada uma.
 * @returns {{ cartas: Array<{cartaId:string, invertida:boolean}>, restantes: number }}
 */
function retirar(baralho, quantidade, { probabilidadeInvertida = 0.5, rng } = {}) {
  if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > baralho.length) {
    throw new Error(`Quantidade inválida de cartas: ${quantidade}`);
  }
  const tiradas = baralho.slice(0, quantidade);
  if (new Set(tiradas).size !== tiradas.length) throw new Error('Carta repetida detectada na tiragem.');
  return {
    cartas: tiradas.map((cartaId) => ({ cartaId, invertida: sortearOrientacao(probabilidadeInvertida, rng) })),
    restantes: baralho.length - quantidade,
  };
}

module.exports = {
  aleatorioSeguro,
  fisherYates,
  embaralharBaralho,
  cortar,
  sortearOrientacao,
  retirar,
};
