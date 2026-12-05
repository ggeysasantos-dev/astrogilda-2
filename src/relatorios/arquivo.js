'use strict';
/**
 * Arquivo dos relatórios originais (Módulo 05) — histórico e novo download, com proteção de dados.
 *
 * - O PDF original é guardado CRIPTOGRAFADO (AES-256-GCM). A chave nasce do segredo do servidor
 *   + nome completo + data de nascimento: sem os três, o arquivo não abre. Assim o servidor não
 *   guarda nome nem data em texto, e o novo download devolve exatamente o mesmo arquivo entregue.
 * - O histórico é indexado por uma "identidade" (HMAC do nome normalizado + data), que não
 *   permite recuperar o nome.
 * - O original é gravado uma única vez (nunca sobrescrito) e tem o SHA-256 conferido a cada download.
 *
 * Variável recomendada no Railway: ASTROGILDA_SEGREDO_RELATORIOS (texto longo e aleatório).
 * Sem ela, um segredo é criado em <dados>/chaves/relatorios.key — mantenha essa pasta em volume persistente.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pastaBase } = require('../tarot/registro');

const ID_VALIDO = /^[A-Za-z0-9_-]{8,80}$/;
const VERSAO = 1;

function pasta(sub) {
  const p = path.join(pastaBase(), sub);
  fs.mkdirSync(p, { recursive: true });
  return p;
}

let segredoEmCache = null;
function segredo() {
  if (process.env.ASTROGILDA_SEGREDO_RELATORIOS) return process.env.ASTROGILDA_SEGREDO_RELATORIOS;
  const arq = path.join(pasta('chaves'), 'relatorios.key');
  if (segredoEmCache && segredoEmCache.arq === arq) return segredoEmCache.valor;
  if (!fs.existsSync(arq)) {
    try { fs.writeFileSync(arq, crypto.randomBytes(48).toString('hex'), { flag: 'wx', mode: 0o600 }); } catch (e) { /* outro processo criou */ }
  }
  segredoEmCache = { arq, valor: fs.readFileSync(arq, 'utf8').trim() };
  return segredoEmCache.valor;
}

function normalizarNome(nome) {
  return String(nome || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Identidade pseudônima do consulente (para histórico e controle de acesso). */
function identidade(nome, dataNascimento) {
  return crypto.createHmac('sha256', segredo()).update(`${normalizarNome(nome)}|${String(dataNascimento).trim()}`).digest('hex');
}

function chave(id, tiragemId) {
  return crypto.scryptSync(`${segredo()}:${id}`, `astrogilda-relatorio:${tiragemId}`, 32);
}

function exigirId(id) {
  if (!ID_VALIDO.test(String(id || ''))) throw new Error('Identificador de consulta inválido.');
  return String(id);
}

const arqMeta = (tiragemId) => path.join(pasta('relatorios'), `${exigirId(tiragemId)}.json`);
const arqPdf = (tiragemId) => path.join(pasta('relatorios'), `${exigirId(tiragemId)}.pdf.enc`);
const arqHistorico = (id) => path.join(pasta('historico'), `${id}.json`);

function lerMeta(tiragemId) {
  const a = arqMeta(tiragemId);
  return fs.existsSync(a) ? JSON.parse(fs.readFileSync(a, 'utf8')) : null;
}

/** Grava o original. Falha se já existir um original para a consulta. */
function guardarOriginal({ tiragem, pdf, nome, dataNascimento, meta }) {
  const id = identidade(nome, dataNascimento);
  const k = chave(id, tiragem.id);
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', k, iv);
  const corpo = Buffer.concat([c.update(pdf), c.final()]);
  const pacote = Buffer.concat([Buffer.from('ASTR1'), iv, c.getAuthTag(), corpo]);
  const registro = {
    versao: VERSAO,
    tiragemId: tiragem.id,
    idConsulta: tiragem.idConsulta || null,
    identidade: id,
    sha256: crypto.createHash('sha256').update(pdf).digest('hex'),
    bytes: pdf.length,
    ...meta,
  };
  fs.writeFileSync(arqPdf(tiragem.id), pacote, { flag: 'wx' });
  fs.writeFileSync(arqMeta(tiragem.id), JSON.stringify(registro, null, 1), { flag: 'wx' });
  // índice do histórico
  const h = arqHistorico(id);
  const lista = fs.existsSync(h) ? JSON.parse(fs.readFileSync(h, 'utf8')) : [];
  if (!lista.some((x) => x.tiragemId === tiragem.id)) lista.push({ tiragemId: tiragem.id, criadoEm: meta.criadoEm, titulo: meta.titulo, modalidade: meta.modalidade, dataConsulta: meta.dataConsulta });
  const tmp = `${h}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(lista, null, 1));
  fs.renameSync(tmp, h);
  return registro;
}

function existeOriginal(tiragemId) { return fs.existsSync(arqMeta(tiragemId)); }

/**
 * Abre o original. Lança erro com status 403 se nome/data não forem os desta consulta.
 */
function abrirOriginal(tiragemId, nome, dataNascimento) {
  const meta = lerMeta(tiragemId);
  if (!meta) return null;
  const id = identidade(nome, dataNascimento);
  const a = Buffer.from(id, 'hex');
  const b = Buffer.from(meta.identidade, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    const e = new Error('O nome ou a data de nascimento não conferem com esta consulta.');
    e.status = 403;
    throw e;
  }
  const pacote = fs.readFileSync(arqPdf(tiragemId));
  if (pacote.subarray(0, 5).toString() !== 'ASTR1') throw new Error('Arquivo do relatório em formato desconhecido.');
  const iv = pacote.subarray(5, 17);
  const tag = pacote.subarray(17, 33);
  const d = crypto.createDecipheriv('aes-256-gcm', chave(id, tiragemId), iv);
  d.setAuthTag(tag);
  const pdf = Buffer.concat([d.update(pacote.subarray(33)), d.final()]);
  if (crypto.createHash('sha256').update(pdf).digest('hex') !== meta.sha256) throw new Error('O relatório original não confere com a assinatura gravada.');
  return { pdf, meta };
}

function historico(nome, dataNascimento) {
  const h = arqHistorico(identidade(nome, dataNascimento));
  if (!fs.existsSync(h)) return [];
  return JSON.parse(fs.readFileSync(h, 'utf8')).filter((x) => existeOriginal(x.tiragemId))
    .sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)));
}

/** Exclusão (LGPD) de um relatório e da sua entrada no histórico. */
function apagar(tiragemId) {
  const meta = lerMeta(tiragemId);
  let n = 0;
  [arqPdf(tiragemId), arqMeta(tiragemId)].forEach((a) => { if (fs.existsSync(a)) { fs.unlinkSync(a); n += 1; } });
  if (meta) {
    const h = arqHistorico(meta.identidade);
    if (fs.existsSync(h)) {
      const lista = JSON.parse(fs.readFileSync(h, 'utf8')).filter((x) => x.tiragemId !== tiragemId);
      if (lista.length) fs.writeFileSync(h, JSON.stringify(lista, null, 1)); else fs.unlinkSync(h);
    }
  }
  return n;
}

module.exports = { identidade, guardarOriginal, existeOriginal, abrirOriginal, historico, apagar, normalizarNome };
