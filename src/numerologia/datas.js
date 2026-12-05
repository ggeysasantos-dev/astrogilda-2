'use strict';
/**
 * Datas: leitura de DD/MM/AAAA, data da consulta no fuso de São Paulo e cálculo de idade.
 */

const FUSO_PADRAO = 'America/Sao_Paulo';

function ehBissexto(ano) {
  return (ano % 4 === 0 && ano % 100 !== 0) || ano % 400 === 0;
}

function diasNoMes(mes, ano) {
  return [31, ehBissexto(ano) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mes - 1];
}

/**
 * Lê uma data. Aceita "DD/MM/AAAA" (padrão do app), "DD-MM-AAAA", "DD.MM.AAAA",
 * "AAAA-MM-DD" (ISO) ou um objeto { dia, mes, ano }.
 * @returns {{ dia:number, mes:number, ano:number } | null}  null se inválida.
 */
function lerData(entrada) {
  if (entrada && typeof entrada === 'object' && !(entrada instanceof Date)) {
    const { dia, mes, ano } = entrada;
    return dataValida(Number(dia), Number(mes), Number(ano)) ? { dia: Number(dia), mes: Number(mes), ano: Number(ano) } : null;
  }
  const s = String(entrada == null ? '' : entrada).trim();
  let m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  let dia; let mes; let ano;
  if (m) {
    dia = Number(m[1]); mes = Number(m[2]); ano = Number(m[3]);
  } else {
    m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return null;
    ano = Number(m[1]); mes = Number(m[2]); dia = Number(m[3]);
  }
  return dataValida(dia, mes, ano) ? { dia, mes, ano } : null;
}

function dataValida(dia, mes, ano) {
  if (![dia, mes, ano].every(Number.isInteger)) return false;
  if (mes < 1 || mes > 12) return false;
  if (ano < 1 || ano > 9999) return false;
  return dia >= 1 && dia <= diasNoMes(mes, ano);
}

/**
 * Data civil (dia/mês/ano) de um instante, no fuso informado.
 * @param {Date} [agora]
 */
function dataNoFuso(agora = new Date(), fuso = FUSO_PADRAO) {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: fuso, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(agora);
  const pega = (t) => Number(partes.find((p) => p.type === t).value);
  return { dia: pega('day'), mes: pega('month'), ano: pega('year') };
}

/** -1, 0 ou 1 */
function compararDatas(a, b) {
  if (a.ano !== b.ano) return a.ano < b.ano ? -1 : 1;
  if (a.mes !== b.mes) return a.mes < b.mes ? -1 : 1;
  if (a.dia !== b.dia) return a.dia < b.dia ? -1 : 1;
  return 0;
}

/** Idade completa em anos na data de referência. */
function idadeEm(nascimento, referencia) {
  let idade = referencia.ano - nascimento.ano;
  if (referencia.mes < nascimento.mes || (referencia.mes === nascimento.mes && referencia.dia < nascimento.dia)) {
    idade -= 1;
  }
  return idade;
}

function formatarData({ dia, mes, ano }) {
  return `${String(dia).padStart(2, '0')}/${String(mes).padStart(2, '0')}/${String(ano).padStart(4, '0')}`;
}

module.exports = {
  FUSO_PADRAO,
  ehBissexto,
  diasNoMes,
  lerData,
  dataValida,
  dataNoFuso,
  compararDatas,
  idadeEm,
  formatarData,
};
