'use strict';
/**
 * Módulo 06 — Status de validação das receitas.
 *
 * Uma receita só pode ser entregue quando existe, em ./aprovacoes.json, um registro com
 * o mesmo id, a mesma versão e a mesma ASSINATURA (SHA-256 do conteúdo completo da receita:
 * ingredientes, quantidades, preparo, uso e cuidados). Se qualquer texto ou quantidade mudar,
 * a assinatura muda e a aprovação deixa de valer automaticamente.
 *
 * Variável opcional: ASTROGILDA_APROVACOES_BANHOS = caminho de outro arquivo de aprovações.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { RECEITAS } = require('./receitas');

function canonico(v) {
  if (Array.isArray(v)) return `[${v.map(canonico).join(',')}]`;
  if (v && typeof v === 'object') return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonico(v[k])}`).join(',')}}`;
  return JSON.stringify(v);
}

function assinatura(receita) {
  return crypto.createHash('sha256').update(canonico(receita)).digest('hex');
}

function lerAprovacoes() {
  const arq = process.env.ASTROGILDA_APROVACOES_BANHOS || path.join(__dirname, 'aprovacoes.json');
  if (!fs.existsSync(arq)) return [];
  const j = JSON.parse(fs.readFileSync(arq, 'utf8'));
  return Array.isArray(j.aprovacoes) ? j.aprovacoes : [];
}

/** @returns {'aprovada'|'aguardando-revisao'|'aprovacao-desatualizada'} */
function status(receitaId, aprovacoes = lerAprovacoes()) {
  const r = RECEITAS[receitaId];
  if (!r) return 'inexistente';
  const a = aprovacoes.filter((x) => x.receita === receitaId);
  if (!a.length) return 'aguardando-revisao';
  const ass = assinatura(r);
  return a.some((x) => x.versao === r.versao && x.assinatura === ass && x.aprovadoPor && x.data) ? 'aprovada' : 'aprovacao-desatualizada';
}

function situacaoDoCatalogo() {
  const aprov = lerAprovacoes();
  return Object.values(RECEITAS).map((r) => ({ id: r.id, nome: r.nome, categoria: r.categoria, versao: r.versao, assinatura: assinatura(r), status: status(r.id, aprov) }));
}

module.exports = { assinatura, status, situacaoDoCatalogo, lerAprovacoes };
