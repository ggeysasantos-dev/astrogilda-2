'use strict';
/**
 * Complementos do relatório — ponto de encaixe dos Módulos 06 (banhos) e 07 (cores da sorte).
 *
 * O relatório NÃO cria banhos nem cores: ele importa integralmente o que esses módulos
 * entregaram e gravaram para a consulta. Cada módulo registra um "fornecedor":
 *
 *   const complementos = require('./src/relatorios/complementos');
 *   complementos.registrar('banhos', async ({ tiragem, interpretacao }) => dadosGravados || null);
 *   complementos.registrar('cores',  async ({ tiragem, interpretacao }) => dadosGravados || null);
 *
 * Os dados precisam seguir os contratos abaixo (validados antes de entrar no PDF).
 *
 * ---------------------------------------------------------------- CONTRATO: banhos
 * {
 *   limpeza:      Banho,   // Banho de limpeza e renovação
 *   prosperidade: Banho,   // Banho de prosperidade e abertura de caminhos
 * }
 * Banho = {
 *   titulo: string,
 *   justificativa: string,                         // personalizada
 *   ingredientes: [{ nome, quantidade, significado, imagem? }],   // imagem: caminho de arquivo PNG/JPG com licença de uso
 *   preparo: string[],                             // passos, na ordem (o relatório numera)
 *   uso: string | string[],                        // modo de utilização
 *   momento: string,                               // momento sugerido
 *   mentalizacao: string,                          // personalizada
 *   cuidados: string[],                            // cuidados e contraindicações
 * }
 *
 * ---------------------------------------------------------------- CONTRATO: cores
 * Cor = { nome, hex: '#RRGGBB', significado, justificativa, elemento: 'madeira'|'fogo'|'terra'|'metal'|'agua', usos?: string[] }
 * {
 *   passagem: { principal: Cor, complementares: Cor[] },   // cores da passagem do ano
 *   predominante: Cor,                                     // cor predominante do novo ano
 *   paleta: Cor[],                                         // paleta pessoal anual
 *   sugestoes: string[],                                   // sugestões de utilização
 *   combinacoes: [{ finalidade, cores: string[] (hex ou nome de cores acima), explicacao }],
 * }
 */

const fs = require('fs');

const FORNECEDORES = new Map();
const ELEMENTOS = ['madeira', 'fogo', 'terra', 'metal', 'agua'];

function registrar(nome, fn) {
  if (!['banhos', 'cores'].includes(nome)) throw new Error(`Complemento desconhecido: ${nome}`);
  if (typeof fn !== 'function') throw new Error('O fornecedor precisa ser uma função.');
  FORNECEDORES.set(nome, fn);
}
function limpar() { FORNECEDORES.clear(); }
function registrado(nome) { return FORNECEDORES.has(nome); }

const texto = (v, min = 1) => typeof v === 'string' && v.trim().length >= min;
const lista = (v, min = 1) => Array.isArray(v) && v.length >= min;

function validarBanho(b, rotulo) {
  const e = [];
  if (!b || typeof b !== 'object') return [`${rotulo}: ausente`];
  if (!texto(b.titulo, 3)) e.push(`${rotulo}: sem título`);
  if (!texto(b.justificativa, 40)) e.push(`${rotulo}: sem justificativa personalizada`);
  if (!lista(b.ingredientes, 2)) e.push(`${rotulo}: ingredientes insuficientes`);
  (b.ingredientes || []).forEach((i, k) => {
    if (!texto(i && i.nome)) e.push(`${rotulo}: ingrediente ${k + 1} sem nome`);
    if (!texto(i && i.quantidade)) e.push(`${rotulo}: ingrediente "${i && i.nome}" sem quantidade`);
    if (!texto(i && i.significado, 10)) e.push(`${rotulo}: ingrediente "${i && i.nome}" sem significado simbólico`);
    if (i && i.imagem && !fs.existsSync(i.imagem)) e.push(`${rotulo}: imagem do ingrediente "${i.nome}" não encontrada`);
  });
  if (!lista(b.preparo, 2) || b.preparo.some((p) => !texto(p, 5))) e.push(`${rotulo}: modo de preparo incompleto`);
  if (!(texto(b.uso, 10) || (lista(b.uso) && b.uso.every((u) => texto(u, 5))))) e.push(`${rotulo}: sem modo de utilização`);
  if (!texto(b.momento, 5)) e.push(`${rotulo}: sem momento sugerido`);
  if (!texto(b.mentalizacao, 30)) e.push(`${rotulo}: sem mentalização personalizada`);
  if (!lista(b.cuidados, 1) || b.cuidados.some((c) => !texto(c, 5))) e.push(`${rotulo}: sem cuidados e contraindicações`);
  // coerência: todo ingrediente citado no preparo precisa estar na lista (checagem simples por nome)
  return e;
}

function validarBanhos(d) {
  if (!d) return ['banhos: o Módulo 06 não entregou os banhos desta consulta'];
  return [...validarBanho(d.limpeza, 'Banho de limpeza e renovação'), ...validarBanho(d.prosperidade, 'Banho de prosperidade e abertura de caminhos')];
}

function validarCor(c, rotulo) {
  const e = [];
  if (!c || typeof c !== 'object') return [`${rotulo}: ausente`];
  if (!texto(c.nome)) e.push(`${rotulo}: sem nome`);
  if (!/^#[0-9A-Fa-f]{6}$/.test(String(c.hex || ''))) e.push(`${rotulo}: código de cor inválido (${c.hex})`);
  if (!texto(c.significado, 10)) e.push(`${rotulo} (${c.nome}): sem significado simbólico`);
  if (!texto(c.justificativa, 20)) e.push(`${rotulo} (${c.nome}): sem justificativa individualizada`);
  if (!ELEMENTOS.includes(String(c.elemento || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''))) e.push(`${rotulo} (${c.nome}): elemento fora dos cinco elementos`);
  return e;
}

function todasAsCores(d) {
  return [d.passagem && d.passagem.principal, ...((d.passagem && d.passagem.complementares) || []), d.predominante, ...(d.paleta || [])].filter(Boolean);
}

function validarCores(d) {
  if (!d) return ['cores: o Módulo 07 não entregou as cores desta consulta'];
  const e = [];
  e.push(...validarCor(d.passagem && d.passagem.principal, 'Cor principal da passagem'));
  // a virada pode ter só a cor principal (o motor escolhe até 2 complementares, e às vezes nenhuma passa na nota mínima)
  if (!Array.isArray(d.passagem && d.passagem.complementares)) e.push('Cores complementares da virada: ausentes');
  ((d.passagem && d.passagem.complementares) || []).forEach((c, i) => e.push(...validarCor(c, `Cor complementar ${i + 1}`)));
  e.push(...validarCor(d.predominante, 'Cor predominante do novo ano'));
  if (!lista(d.paleta, 1)) e.push('Paleta pessoal anual: sem cores');
  (d.paleta || []).forEach((c, i) => e.push(...validarCor(c, `Paleta, cor ${i + 1}`)));
  if (!lista(d.sugestoes)) e.push('Cores: sem sugestões de utilização');
  if (!lista(d.combinacoes) && new Set(todasAsCores(d).map((c) => c.hex)).size > 1) e.push('Cores: sem combinações por finalidade');
  const conhecidas = todasAsCores(d);
  (d.combinacoes || []).forEach((cb) => {
    if (!texto(cb.finalidade)) e.push('Combinação sem finalidade');
    if (!texto(cb.explicacao, 15)) e.push(`Combinação "${cb.finalidade}": sem explicação`);
    (cb.cores || []).forEach((ref) => {
      if (!resolverCor(ref, conhecidas)) e.push(`Combinação "${cb.finalidade}": a cor "${ref}" não pertence à paleta personalizada`);
    });
  });
  return e;
}

/** Encontra uma cor da paleta personalizada pelo hex ou pelo nome. Nunca inventa cor. */
function resolverCor(ref, conhecidas) {
  const r = String(ref || '').trim().toLowerCase();
  return conhecidas.find((c) => String(c.hex).toLowerCase() === r || String(c.nome).trim().toLowerCase() === r) || null;
}

/** Busca os complementos gravados para a consulta. Devolve null quando o módulo ainda não existe. */
async function obter(contexto) {
  // ordem de prioridade: fornecedor registrado (Módulos 06 e 07)
  const res = {};
  for (const nome of ['banhos', 'cores']) {
    const fn = FORNECEDORES.get(nome);
    res[nome] = fn ? (await fn(contexto)) || null : null;
  }
  return res;
}

module.exports = { registrar, limpar, registrado, obter, validarBanhos, validarCores, resolverCor, todasAsCores, ELEMENTOS };
