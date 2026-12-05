'use strict';
/**
 * Registro das tiragens (arquivos JSON, um por tiragem — mesmo estilo do pedidosStore).
 *
 * Pasta: ASTROGILDA_DADOS_DIR (padrão ./dados). No Railway, monte um Volume nessa pasta para
 * que os registros sobrevivam aos deploys.
 *
 *   dados/tiragens/<tiragemId>.json                 sorteio (gravado ANTES da interpretação; nunca sobrescrito)
 *   dados/tiragens/<tiragemId>.interpretacao.json   interpretação (sem nome nem data de nascimento)
 *   dados/tiragens/<tiragemId>.png                  imagem da composição final
 *   dados/consultas/<idConsulta>.json               vínculo consulta → tiragem (garante 1 sorteio por consulta)
 *
 * Integridade: cada sorteio guarda um SHA-256 do próprio conteúdo; ao carregar, o hash é conferido.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function pastaBase() {
  return process.env.ASTROGILDA_DADOS_DIR || path.join(process.cwd(), 'dados');
}
function pasta(sub) {
  const p = path.join(pastaBase(), sub);
  fs.mkdirSync(p, { recursive: true });
  return p;
}

const ID_VALIDO = /^[A-Za-z0-9_-]{8,80}$/;
function exigirId(id, nome = 'id') {
  if (!ID_VALIDO.test(String(id || ''))) throw new Error(`${nome} inválido.`);
  return String(id);
}

/** JSON canônico (chaves ordenadas) para o hash não depender da ordem das propriedades. */
function canonico(v) {
  if (Array.isArray(v)) return `[${v.map(canonico).join(',')}]`;
  if (v && typeof v === 'object') {
    return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonico(v[k])}`).join(',')}}`;
  }
  return JSON.stringify(v);
}

function calcularIntegridade(registro) {
  const { integridade, ...semHash } = registro;
  return crypto.createHash('sha256').update(canonico(semHash)).digest('hex');
}

function escreverExclusivo(arquivo, conteudo) {
  // 'wx' falha se o arquivo já existir: um sorteio registrado nunca é sobrescrito.
  fs.writeFileSync(arquivo, conteudo, { flag: 'wx' });
}

function escreverAtomico(arquivo, conteudo) {
  const tmp = `${arquivo}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, conteudo);
  fs.renameSync(tmp, arquivo);
}

// ---------------------------------------------------------------------------

function salvarTiragem(registro) {
  const id = exigirId(registro.id, 'tiragemId');
  const final = { ...registro, integridade: calcularIntegridade(registro) };
  escreverExclusivo(path.join(pasta('tiragens'), `${id}.json`), JSON.stringify(final, null, 1));
  if (registro.idConsulta) {
    const vinculo = path.join(pasta('consultas'), `${exigirId(registro.idConsulta, 'idConsulta')}.json`);
    escreverExclusivo(vinculo, JSON.stringify({ tiragemId: id, criadoEm: registro.criadoEm }));
  }
  return final;
}

/** @throws se não existir ou se o conteúdo tiver sido alterado. */
function carregarTiragem(tiragemId) {
  const arq = path.join(pasta('tiragens'), `${exigirId(tiragemId, 'tiragemId')}.json`);
  if (!fs.existsSync(arq)) return null;
  const reg = JSON.parse(fs.readFileSync(arq, 'utf8'));
  if (calcularIntegridade(reg) !== reg.integridade) {
    throw new Error(`Registro da tiragem ${tiragemId} não confere com o hash de integridade.`);
  }
  return reg;
}

function tiragemDaConsulta(idConsulta) {
  const arq = path.join(pasta('consultas'), `${exigirId(idConsulta, 'idConsulta')}.json`);
  if (!fs.existsSync(arq)) return null;
  return JSON.parse(fs.readFileSync(arq, 'utf8')).tiragemId;
}

function salvarInterpretacao(tiragemId, interpretacao) {
  exigirId(tiragemId, 'tiragemId');
  escreverAtomico(path.join(pasta('tiragens'), `${tiragemId}.interpretacao.json`), JSON.stringify(interpretacao, null, 1));
}

function carregarInterpretacao(tiragemId) {
  const arq = path.join(pasta('tiragens'), `${exigirId(tiragemId, 'tiragemId')}.interpretacao.json`);
  return fs.existsSync(arq) ? JSON.parse(fs.readFileSync(arq, 'utf8')) : null;
}

const LIMITE_PNG = 6 * 1024 * 1024;
function salvarImagem(tiragemId, bufferPng) {
  exigirId(tiragemId, 'tiragemId');
  if (!Buffer.isBuffer(bufferPng) || bufferPng.length > LIMITE_PNG) throw new Error('Imagem inválida ou grande demais.');
  const assinatura = bufferPng.subarray(0, 8).toString('hex');
  if (assinatura !== '89504e470d0a1a0a') throw new Error('A imagem precisa ser PNG.');
  escreverAtomico(path.join(pasta('tiragens'), `${tiragemId}.png`), bufferPng);
}

function caminhoImagem(tiragemId) {
  const arq = path.join(pasta('tiragens'), `${exigirId(tiragemId, 'tiragemId')}.png`);
  return fs.existsSync(arq) ? arq : null;
}

/** Exclusão (LGPD): apaga sorteio, interpretação, imagem e vínculo de uma consulta. */
function apagarConsulta(idConsulta) {
  const tiragemId = tiragemDaConsulta(idConsulta);
  let apagados = 0;
  const remover = (arq) => { if (fs.existsSync(arq)) { fs.unlinkSync(arq); apagados += 1; } };
  if (tiragemId) {
    ['json', 'interpretacao.json', 'png'].forEach((ext) => remover(path.join(pasta('tiragens'), `${tiragemId}.${ext}`)));
  }
  remover(path.join(pasta('consultas'), `${exigirId(idConsulta, 'idConsulta')}.json`));
  return apagados;
}

module.exports = {
  pastaBase,
  canonico,
  calcularIntegridade,
  salvarTiragem,
  carregarTiragem,
  tiragemDaConsulta,
  salvarInterpretacao,
  carregarInterpretacao,
  salvarImagem,
  caminhoImagem,
  apagarConsulta,
};
