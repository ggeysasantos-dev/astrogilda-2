'use strict';
/**
 * Módulo 07 — Controle de qualidade das cores (seção 21).
 */

const E = require('./elementos');
const CAL = require('./calendario-chines');

const sa = (t) => String(t || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const PROMESSA = /\b(garant\w*|atrai(r)? (dinheiro|sorte|amor|riqueza)|traz (sorte|riqueza|dinheiro)|com certeza|sucesso garantido|protecao espiritual)\b/;
const AZAR = /\b(azar|mau agouro|ma sorte|perigo|evite a cor)\b/;

function coresSelecionadas(r) {
  return [r.passagem.principal, ...r.passagem.complementares, r.predominante, ...r.complementaresAno];
}

/**
 * @param {object} r resultado de recomendarCores
 * @param {{ tiragem, interpretacao, perfil, dataNascimento, recalculado?: object }} ctx
 */
function verificarCores(r, ctx) {
  const e = [];
  const { tiragem, interpretacao: it, perfil, dataNascimento } = ctx;
  const nd = it.numerologiaDados || {};
  const du = r.rastreabilidade.dadosUtilizados.numeros;
  const I = perfil.indicadores;
  // 1. numerologia exata (Módulo 01 e consulta)
  if (du.caminhoDeVida !== I.caminhoDeVida.valor || du.caminhoDeVida !== nd.caminhoDeVida) e.push('caminho de vida divergente');
  if (du.expressao !== I.expressao.valor || du.alma !== I.alma.valor || du.personalidade !== I.personalidade.valor || du.maturidade !== I.maturidade.valor) e.push('números pessoais divergentes do Módulo 01');
  if (du.novoAnoPessoal !== nd.novoAnoPessoal || du.anoPessoalQueSeEncerra !== nd.anoPessoalQueSeEncerra || du.anoUniversal !== nd.anoUniversal) e.push('ciclo numerológico divergente da consulta');
  // 2. calendário chinês
  if (r.calendario) {
    const nasc = CAL.anoDeNascimento(dataNascimento);
    if (r.calendario.nascimento.nome !== nasc.nome || r.calendario.nascimento.polaridade !== nasc.polaridade) e.push('ano chinês de nascimento incorreto');
    const { reveillon, novo } = CAL.ciclosDaVirada(it.transicao.anoNovo);
    if (r.calendario.reveillon.nome !== reveillon.nome || r.calendario.novo.nome !== novo.nome || r.calendario.novo.inicio !== novo.inicio) e.push('ciclos chineses da virada incorretos');
    if (!(reveillon.inicio <= `${it.transicao.anoNovo - 1}-12-31` && reveillon.fim >= `${it.transicao.anoNovo}-01-01`)) e.push('o Réveillon precisa cair no ciclo chinês vigente');
    const md = novo.inicio.slice(5);
    if (md < '01-21' || md > '02-20') e.push('data do Ano Novo Lunar fora do intervalo possível');
  }
  // 3. cartas e orientações
  const cartas = r.rastreabilidade.dadosUtilizados.cartas;
  tiragem.cartas.forEach((c) => {
    const x = cartas.find((y) => y.posicao === c.posicaoId);
    if (!x || x.carta !== c.nome || x.invertida !== c.invertida) e.push(`carta da posição ${c.rotulo} não corresponde ao sorteio`);
  });
  const cores = coresSelecionadas(r);
  const textos = cores.map((c) => c.justificativa);
  tiragem.cartas.filter((c) => !c.invertida).forEach((c) => {
    if (textos.some((t) => (t.includes(`${c.nome} invertida`) || t.includes(`${c.nome} invertido`)))) e.push(`${c.nome} saiu na posição normal, mas uma justificativa a trata como invertida`);
  });
  // 4. cor × elemento × banco; pontuação
  cores.forEach((c) => {
    const b = E.CORES[c.id];
    if (!b) { e.push(`cor fora do banco: ${c.nome}`); return; }
    if (b.hex !== c.hex || b.elemento !== c.elemento) e.push(`cor ${c.nome}: código ou elemento diferente do banco`);
    if (!c.justificativa || c.justificativa.length < 80) e.push(`cor ${c.nome}: sem explicação individualizada`);
    if (!c.motivos || !c.motivos.length) e.push(`cor ${c.nome}: sem motivos registrados`);
    if (!c.representa || !c.quando || !c.usos || c.usos.length < 2 || !c.papel) e.push(`cor ${c.nome}: explicação incompleta`);
    [c.justificativa, c.representa, c.quando, c.papel, ...(c.usos || [])].forEach((t) => {
      if (PROMESSA.test(sa(t))) e.push(`cor ${c.nome}: promessa de resultado`);
      if (AZAR.test(sa(t)) && !/nao (e|seja) (sinal de )?azar|nao de azar|sem ser sinal de azar/.test(sa(t))) e.push(`cor ${c.nome}: uso de azar ou medo como argumento`);
    });
  });
  const ordenado = (lista) => lista.every((x, i) => i === 0 || lista[i - 1].total >= x.total);
  if (!ordenado(r.rastreabilidade.pontuacaoPassagem) || !ordenado(r.rastreabilidade.pontuacaoAno)) e.push('pontuação fora de ordem');
  if (r.rastreabilidade.pontuacaoPassagem[0].cor !== r.passagem.principal.id) e.push('a cor principal da virada não é a de maior pontuação');
  const porTexto = new Map();
  cores.forEach((c) => { if (!porTexto.has(c.justificativa)) porTexto.set(c.justificativa, new Set()); porTexto.get(c.justificativa).add(c.id); });
  if ([...porTexto.values()].some((ids) => ids.size > 1)) e.push('justificativas idênticas para cores diferentes');
  // 5. finalidades fundamentadas e sem invenções
  r.combinacoes.forEach((cb) => { if (!r.rastreabilidade.finalidadesFundamentadas.includes(cb.finalidadeId)) e.push(`combinação para finalidade não fundamentada: ${cb.finalidade}`); });
  const tudo = sa(JSON.stringify({ ...r, metodologia: '', rastreabilidade: '' }));
  if (/mapa (de |do )?bazi|quatro pilares calculados|analise completa de feng shui/.test(tudo)) e.push('afirmação de BaZi ou Feng Shui completo');
  // 6. reprodutibilidade
  if (ctx.recalculado) {
    const ids = (x) => coresSelecionadas(x).map((c) => c.id).join('|');
    if (ids(ctx.recalculado) !== ids(r)) e.push('a seleção não é reprodutível');
  }
  return e;
}

module.exports = { verificarCores, coresSelecionadas };
