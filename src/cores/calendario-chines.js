'use strict';
/**
 * Módulo 07 — Calendário chinês (ano, animal, elemento e polaridade).
 *
 * Convenção adotada pela Astrogilda:
 *   - O ano chinês começa no ANO NOVO LUNAR (Festival da Primavera), não na transição solar Lichun
 *     usada por algumas escolas de BaZi e Feng Shui.
 *   - Datas de início de 1900 a 2101: src/cores/calendario-chines-dados.json, calculadas por
 *     scripts/gerar-calendario-chines.js (regra moderna com mês bissexto) e conferidas contra datas publicadas.
 *   - Quem nasceu em janeiro ou fevereiro, antes do Ano Novo Lunar, pertence ao ano chinês anterior.
 *   - A data de nascimento é comparada como dia civil; o horário de nascimento não é usado nesta metodologia.
 */

const DADOS = require('./calendario-chines-dados.json');

const ANIMAIS = ['Rato', 'Boi', 'Tigre', 'Coelho', 'Dragão', 'Serpente', 'Cavalo', 'Cabra', 'Macaco', 'Galo', 'Cão', 'Porco'];
const ARTIGO = { Rato: 'do', Boi: 'do', Tigre: 'do', Coelho: 'do', Dragão: 'do', Serpente: 'da', Cavalo: 'do', Cabra: 'da', Macaco: 'do', Galo: 'do', Cão: 'do', Porco: 'do' };
const ELEMENTOS_TRONCO = ['madeira', 'madeira', 'fogo', 'fogo', 'terra', 'terra', 'metal', 'metal', 'agua', 'agua'];
/** Elemento fixo de cada animal (ramo terrestre). */
const ELEMENTO_ANIMAL = { Rato: 'agua', Boi: 'terra', Tigre: 'madeira', Coelho: 'madeira', Dragão: 'terra', Serpente: 'fogo', Cavalo: 'fogo', Cabra: 'terra', Macaco: 'metal', Galo: 'metal', Cão: 'terra', Porco: 'agua' };
const NOME_ELEMENTO = { madeira: 'Madeira', fogo: 'Fogo', terra: 'Terra', metal: 'Metal', agua: 'Água' };
/** Trígonos de harmonia (San He) e pares de oposição (Chong). */
const TRIGONOS = [['Rato', 'Dragão', 'Macaco'], ['Boi', 'Serpente', 'Galo'], ['Tigre', 'Cavalo', 'Cão'], ['Coelho', 'Cabra', 'Porco']];
const OPOSICOES = [['Rato', 'Cavalo'], ['Boi', 'Cabra'], ['Tigre', 'Macaco'], ['Coelho', 'Galo'], ['Dragão', 'Cão'], ['Serpente', 'Porco']];

function inicioDoAno(ano) {
  const d = DADOS.inicios[ano];
  if (!d) throw new Error(`Calendário chinês disponível de 1900 a 2100 (ano pedido: ${ano}).`);
  return d;
}

function menosUmDia(iso) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

function dadosDoAnoChines(anoChines) {
  const tronco = (((anoChines - 4) % 10) + 10) % 10;
  const ramo = (((anoChines - 4) % 12) + 12) % 12;
  const animal = ANIMAIS[ramo];
  const elemento = ELEMENTOS_TRONCO[tronco];
  return {
    ano: anoChines, animal, elemento, polaridade: tronco % 2 === 0 ? 'Yang' : 'Yin',
    nome: `${animal} de ${NOME_ELEMENTO[elemento]}`, artigo: ARTIGO[animal],
    elementoDoAnimal: ELEMENTO_ANIMAL[animal],
    inicio: inicioDoAno(anoChines), fim: menosUmDia(inicioDoAno(anoChines + 1)),
  };
}

/** @param {string} iso 'AAAA-MM-DD' — dia civil */
function anoChinesDaData(iso) {
  const ano = Number(iso.slice(0, 4));
  return dadosDoAnoChines(iso >= inicioDoAno(ano) ? ano : ano - 1);
}

/** @param {string} dataBr 'DD/MM/AAAA' */
function anoDeNascimento(dataBr) {
  const [d, m, a] = String(dataBr).split('/');
  return anoChinesDaData(`${a}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`);
}

function relacaoAnimais(a, b) {
  if (a === b) return 'mesmo-animal';
  if (TRIGONOS.some((t) => t.includes(a) && t.includes(b))) return 'trigono';
  if (OPOSICOES.some((p) => p.includes(a) && p.includes(b))) return 'oposicao';
  return 'neutra';
}

/**
 * Ciclos da virada: o ano vigente na noite de 31/12 e o ano chinês que começa depois.
 * Ex.: virada 2026→2027 → Réveillon no Cavalo de Fogo; a Cabra de Fogo começa em 06/02/2027.
 */
function ciclosDaVirada(anoNovo) {
  const reveillon = anoChinesDaData(`${anoNovo - 1}-12-31`);
  const novo = dadosDoAnoChines(anoNovo);
  return { reveillon, novo };
}

module.exports = { anoDeNascimento, anoChinesDaData, dadosDoAnoChines, ciclosDaVirada, relacaoAnimais, NOME_ELEMENTO, ELEMENTO_ANIMAL, CONVENCAO: DADOS.convencao };
