'use strict';
/**
 * Módulo 07 — Serviço das cores da sorte.
 *
 * - A recomendação é feita uma vez por consulta e guardada (dados/cores/<tiragemId>.json, nunca sobrescrito),
 *   com a rastreabilidade completa. O relatório (Módulo 05) só lê o que foi guardado.
 * - Não são gravados: nome, data de nascimento, horário ou cidade. Ficam os números e o ano chinês derivados.
 * - Uma nova tiragem gera uma nova avaliação (outro arquivo). A mesma tiragem, com os mesmos dados e a mesma
 *   versão da metodologia, reproduz a mesma seleção (o controle de qualidade recalcula e compara).
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const numerologia = require('../numerologia');
const registro = require('../tarot/registro');
const { recomendarCores } = require('./motor');
const { verificarCores } = require('./qualidade');

const ID = /^[A-Za-z0-9_-]{8,80}$/;
function erro(m, status, detalhes) { const e = new Error(m); e.status = status; if (detalhes) e.detalhes = detalhes; return e; }
function arquivo(tiragemId) {
  if (!ID.test(String(tiragemId || ''))) throw erro('Consulta inválida.', 400);
  const p = path.join(registro.pastaBase(), 'cores');
  fs.mkdirSync(p, { recursive: true });
  return path.join(p, `${tiragemId}.json`);
}

function carregar(tiragemId) {
  const a = arquivo(tiragemId);
  return fs.existsSync(a) ? JSON.parse(fs.readFileSync(a, 'utf8')) : null;
}

function preparar(p) {
  const tiragem = registro.carregarTiragem(p.tiragemId);
  if (!tiragem) throw erro('Consulta não encontrada.', 404);
  const interpretacao = registro.carregarInterpretacao(p.tiragemId);
  if (!interpretacao) throw erro('A leitura desta consulta ainda não foi feita.', 409);
  if (interpretacao.formato !== 'portal-ano-novo') throw erro('As cores da sorte fazem parte do Portal de Ano Novo.', 400);
  const existente = carregar(p.tiragemId);
  if (existente) return { cores: existente, novo: false };

  const v = numerologia.validarConsulente({ nome: p.nome, dataNascimento: p.dataNascimento });
  if (!v.ok) throw erro(v.erros.map((x) => x.mensagem).join(' '), 422);
  const perfil = numerologia.calcularPerfil({ nome: p.nome, dataNascimento: p.dataNascimento }, { modalidade: tiragem.modalidade, agora: new Date(tiragem.criadoEm) });
  const I = perfil.indicadores;
  const nd = interpretacao.numerologiaDados || {};
  if (I.caminhoDeVida.valor !== nd.caminhoDeVida || I.expressao.valor !== nd.expressao || I.alma.valor !== nd.alma
    || (I.anoPessoalPeriodo || I.anoPessoalSeguinte).valor !== nd.novoAnoPessoal) {
    throw erro('O nome ou a data de nascimento não conferem com esta consulta.', 422);
  }
  const extras = { horaNascimento: p.horaNascimento || null, cidadeNascimento: p.cidadeNascimento || null };
  const entrada = { tiragem, interpretacao, perfil, dataNascimento: p.dataNascimento, extras };
  const resultado = recomendarCores(entrada);
  const recalculado = recomendarCores(entrada);
  const problemas = verificarCores(resultado, { ...entrada, recalculado });
  if (problemas.length) throw erro('As cores não passaram no controle de qualidade.', 500, problemas);

  const hashEntrada = crypto.createHash('sha256').update(JSON.stringify({
    versao: resultado.versaoMetodologia, numeros: resultado.rastreabilidade.dadosUtilizados.numeros,
    cartas: resultado.rastreabilidade.dadosUtilizados.cartas, calendario: resultado.rastreabilidade.dadosUtilizados.calendario,
    pesos: resultado.rastreabilidade.pesos,
  })).digest('hex');
  const final = { tiragemId: tiragem.id, criadoEm: new Date().toISOString(), hashEntrada, ...resultado };
  try {
    fs.writeFileSync(arquivo(tiragem.id), JSON.stringify(final, null, 1), { flag: 'wx' });
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    return { cores: carregar(tiragem.id), novo: false };
  }
  return { cores: final, novo: true };
}

/** Versão para o cliente e para o relatório (sem a rastreabilidade interna nem as pontuações). */
function paraCliente(c) {
  if (!c) return null;
  const limpa = (x) => { const { motivos, pontuacao, ...resto } = x; return resto; };
  return {
    versaoMetodologia: c.versaoMetodologia, metodologia: c.metodologia, calendario: c.calendario,
    passagem: { principal: limpa(c.passagem.principal), complementares: c.passagem.complementares.map(limpa), complementam: c.passagem.complementam },
    predominante: limpa(c.predominante), complementaresAno: c.complementaresAno.map(limpa), paleta: c.paleta.map(limpa),
    combinacoes: c.combinacoes, sugestoes: c.sugestoes,
  };
}

function explicar(tiragemId) {
  const c = carregar(tiragemId);
  return c ? { tiragemId, criadoEm: c.criadoEm, hashEntrada: c.hashEntrada, versaoMetodologia: c.versaoMetodologia, rastreabilidade: c.rastreabilidade, motivos: Object.fromEntries([c.passagem.principal, ...c.passagem.complementares, c.predominante, ...c.complementaresAno].map((x) => [`${x.classificacao}:${x.id}`, x.motivos])) } : null;
}

function apagar(tiragemId) {
  const a = arquivo(tiragemId);
  if (fs.existsSync(a)) { fs.unlinkSync(a); return 1; }
  return 0;
}

module.exports = { preparar, carregar, paraCliente, explicar, apagar };
