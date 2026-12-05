'use strict';
/**
 * Validação dos dados do consulente ANTES de qualquer cálculo.
 * Só dois campos são aceitos: nome completo de nascimento e data de nascimento.
 */

const { normalizarNome } = require('./tabela');
const { lerData, dataNoFuso, compararDatas, idadeEm, FUSO_PADRAO } = require('./datas');

const LIMITES = Object.freeze({
  nomeMinCaracteres: 5,
  nomeMaxCaracteres: 150,
  nomeMinPartes: 2,
  anoMinimo: 1900,
  idadeMaxima: 120,
});

/**
 * @param {{ nome: string, dataNascimento: string|object }} dados
 * @param {{ agora?: Date, fuso?: string }} [opcoes]
 * @returns {{ ok: boolean, erros: {campo:string, mensagem:string}[], dados?: object }}
 */
function validarConsulente(dados, opcoes = {}) {
  const erros = [];
  const entrada = dados || {};
  const hoje = dataNoFuso(opcoes.agora || new Date(), opcoes.fuso || FUSO_PADRAO);

  // ---------- Nome ----------
  const nomeBruto = typeof entrada.nome === 'string' ? entrada.nome.trim().replace(/\s+/g, ' ') : '';
  let nome = null;
  if (!nomeBruto) {
    erros.push({ campo: 'nome', mensagem: 'Informe o nome completo de nascimento.' });
  } else if (nomeBruto.length < LIMITES.nomeMinCaracteres) {
    erros.push({ campo: 'nome', mensagem: 'O nome parece curto demais. Informe o nome completo, como está na certidão de nascimento.' });
  } else if (nomeBruto.length > LIMITES.nomeMaxCaracteres) {
    erros.push({ campo: 'nome', mensagem: `O nome pode ter no máximo ${LIMITES.nomeMaxCaracteres} caracteres.` });
  } else if (/\d/.test(nomeBruto)) {
    erros.push({ campo: 'nome', mensagem: 'O nome não pode conter números.' });
  } else if (/[^\p{L}\p{M}\s'’`´ʼ.\-–—]/u.test(nomeBruto)) {
    erros.push({ campo: 'nome', mensagem: 'O nome contém símbolos não permitidos. Use apenas letras, espaços, hífen ou apóstrofo.' });
  } else {
    const norm = normalizarNome(nomeBruto);
    const letrasOriginais = (nomeBruto.match(/\p{L}/gu) || []).length;
    if (norm.letras.length < letrasOriginais * 0.8) {
      erros.push({ campo: 'nome', mensagem: 'Use o nome escrito com letras do alfabeto latino (como no documento brasileiro).' });
    } else if (norm.partes.length < LIMITES.nomeMinPartes) {
      erros.push({ campo: 'nome', mensagem: 'Informe nome e sobrenome de nascimento (nome completo).' });
    } else {
      nome = { original: norm.original, partes: norm.partes };
    }
  }

  // ---------- Data de nascimento ----------
  let nascimento = null;
  if (entrada.dataNascimento == null || entrada.dataNascimento === '') {
    erros.push({ campo: 'dataNascimento', mensagem: 'Informe a data de nascimento no formato DD/MM/AAAA.' });
  } else {
    const d = lerData(entrada.dataNascimento);
    if (!d) {
      erros.push({ campo: 'dataNascimento', mensagem: 'Data de nascimento inválida. Use o formato DD/MM/AAAA com uma data que exista no calendário.' });
    } else if (d.ano < LIMITES.anoMinimo) {
      erros.push({ campo: 'dataNascimento', mensagem: `O ano de nascimento deve ser a partir de ${LIMITES.anoMinimo}.` });
    } else if (compararDatas(d, hoje) > 0) {
      erros.push({ campo: 'dataNascimento', mensagem: 'A data de nascimento não pode estar no futuro.' });
    } else if (idadeEm(d, hoje) > LIMITES.idadeMaxima) {
      erros.push({ campo: 'dataNascimento', mensagem: 'Confira o ano de nascimento informado.' });
    } else {
      nascimento = d;
    }
  }

  if (erros.length) return { ok: false, erros };
  return { ok: true, erros: [], dados: { nome, nascimento, dataConsulta: hoje } };
}

module.exports = { validarConsulente, LIMITES };
