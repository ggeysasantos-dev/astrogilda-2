'use strict';
/**
 * Proteção de dados pessoais (LGPD) para a camada numerológica.
 *
 * Princípios adotados:
 *  - Minimização: o módulo só recebe nome de nascimento e data de nascimento.
 *  - Sem persistência própria: o perfil é calculado em memória a cada consulta e não é gravado
 *    por este módulo. Se precisar guardar algo, use paraArmazenamento() (sem nome, sem data).
 *  - Isolamento: funções puras, sem cache ou estado global; cada perfil é um objeto congelado novo.
 *  - Logs: nunca registrar nome ou data em texto claro — use paraLog().
 *  - Exclusão: os armazenamentos do app registram um "apagador"; apagarDadosDoTitular() aciona todos.
 */

const crypto = require('crypto');

/** "Maria da Conceição" → "M**** d* C********" */
function mascararNome(nome) {
  return String(nome || '')
    .trim()
    .split(/\s+/)
    .map((p) => (p.length <= 1 ? p : p[0] + '*'.repeat(p.length - 1)))
    .join(' ');
}

/**
 * Pseudônimo estável (HMAC-SHA256) para estatísticas sem expor identidade.
 * Exige a variável de ambiente ASTROGILDA_PSEUDONIMO_SEGREDO (defina no Railway).
 */
function pseudonimo(nome, dataNascimento) {
  const segredo = process.env.ASTROGILDA_PSEUDONIMO_SEGREDO;
  if (!segredo) throw new Error('Defina ASTROGILDA_PSEUDONIMO_SEGREDO para gerar pseudônimos.');
  const base = `${String(nome || '').trim().toLowerCase()}|${String(dataNascimento || '').trim()}`;
  return crypto.createHmac('sha256', segredo).update(base).digest('hex').slice(0, 24);
}

/** Versão segura para logs: sem nome, sem data, só metadados e números. */
function paraLog(perfil) {
  return {
    modalidade: perfil.consulta.modalidade,
    dataConsulta: perfil.consulta.data,
    versao: perfil.meta.versaoMetodologia,
    nome: mascararNome(perfil.consulente.nomeApresentacao),
  };
}

/**
 * Versão mínima para gravar junto da consulta (caso o app precise reimprimir o PDF):
 * apenas os números oficiais, sem nome, data de nascimento ou dados de auditoria.
 */
function paraArmazenamento(perfil) {
  const ind = perfil.indicadores;
  const simples = {};
  Object.keys(ind).forEach((k) => {
    const v = ind[k];
    if (typeof v.valor === 'number') simples[k] = v.valor;
    else if (v.valores) simples[k] = [...v.valores];
    else if (v.atual) simples[k] = v.atual.valor;
  });
  return {
    versaoMetodologia: perfil.meta.versaoMetodologia,
    modalidade: perfil.consulta.modalidade,
    dataConsulta: perfil.consulta.data,
    indicadores: simples,
  };
}

// ---------------------------------------------------------------------------
// Registro de exclusão (direito do titular — art. 18 da LGPD)
// ---------------------------------------------------------------------------

const apagadores = new Map();

/**
 * Registra uma função que apaga dados do titular em um armazenamento do app.
 * @param {string} nome  ex.: 'pedidosStore', 'historicoConsultas'
 * @param {(criterio: {email?:string, token?:string, idConsulta?:string}) => Promise<number>|number} fn
 *   deve devolver a quantidade de registros apagados.
 */
function registrarApagador(nome, fn) {
  if (typeof fn !== 'function') throw new Error('registrarApagador exige uma função.');
  apagadores.set(nome, fn);
}

function apagadoresRegistrados() {
  return [...apagadores.keys()];
}

/**
 * Executa todos os apagadores registrados. Não interrompe se um falhar: devolve o relatório.
 * @returns {Promise<{ ok: boolean, total: number, detalhes: Array<{ armazenamento, apagados?, erro? }> }>}
 */
async function apagarDadosDoTitular(criterio) {
  if (!criterio || (!criterio.email && !criterio.token && !criterio.idConsulta)) {
    throw new Error('Informe email, token ou idConsulta para localizar os dados do titular.');
  }
  const detalhes = [];
  for (const [nome, fn] of apagadores) {
    try {
      const apagados = Number(await fn(criterio)) || 0;
      detalhes.push({ armazenamento: nome, apagados });
    } catch (e) {
      detalhes.push({ armazenamento: nome, erro: e.message });
    }
  }
  return {
    ok: detalhes.every((d) => !d.erro),
    total: detalhes.reduce((acc, d) => acc + (d.apagados || 0), 0),
    detalhes,
    executadoEm: new Date().toISOString(),
  };
}

/** Só para testes. */
function _limparApagadores() {
  apagadores.clear();
}

module.exports = {
  mascararNome,
  pseudonimo,
  paraLog,
  paraArmazenamento,
  registrarApagador,
  apagadoresRegistrados,
  apagarDadosDoTitular,
  _limparApagadores,
};
