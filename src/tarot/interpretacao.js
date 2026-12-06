'use strict';
/**
 * Interpretação da tiragem — a partir do Módulo 03, delega ao motor de alquimia interpretativa
 * (src/alquimia). Este arquivo mantém a mesma interface usada pelas rotas do Módulo 02.
 */

const numerologia = require('../numerologia');
const { obterCarta, NAIPES } = require('./baralho');
const motor = require('../alquimia/motor');
const { montarDossie } = require('../alquimia/dossie');
const { comporLeitura } = require('../alquimia/narrativa');
const { verificarConsulta } = require('../alquimia/qualidade');
const { PERSONA, montarFerramenta } = require('../alquimia/identidade');

/** Cartas sorteadas que coincidem com os arcanos e o ano pessoal da pessoa. */
function ressonanciasNumerologicas(tiragem, perfil) {
  if (!perfil) return [];
  const ind = perfil.indicadores;
  const res = [];
  tiragem.cartas.forEach((c) => {
    const carta = obterCarta(c.cartaId);
    if (carta.arcanoId && carta.arcanoId === ind.arcanoNascimento.id) res.push({ posicaoId: c.posicaoId, cartaId: c.cartaId, tipo: 'arcano-de-nascimento', texto: `${carta.nome} é também o seu arcano de nascimento.` });
    if (carta.arcanoId && carta.arcanoId === ind.arcanoAnual.id) res.push({ posicaoId: c.posicaoId, cartaId: c.cartaId, tipo: 'arcano-anual', texto: `${carta.nome} é também o seu arcano do ano ${ind.arcanoAnual.ano}.` });
    const n = carta.ficha.correspondenciasNumerologicas.numeroNumerologico;
    if (n && n === ind.anoPessoalPeriodo.valor) res.push({ posicaoId: c.posicaoId, cartaId: c.cartaId, tipo: 'ano-pessoal', texto: `${carta.nome} vibra no ${n}, o mesmo número do seu ano pessoal.` });
  });
  return res;
}

function resumoDaMesa(tiragem) {
  const cartas = tiragem.cartas.map((c) => obterCarta(c.cartaId));
  const naipes = {};
  cartas.filter((c) => c.naipe).forEach((c) => { naipes[c.naipe] = (naipes[c.naipe] || 0) + 1; });
  const dominante = Object.entries(naipes).sort((a, b) => b[1] - a[1])[0];
  return {
    total: cartas.length,
    maiores: cartas.filter((c) => c.arcano === 'maior').length,
    invertidas: tiragem.cartas.filter((c) => c.invertida).length,
    naipes,
    naipeDominante: dominante && dominante[1] >= 2 ? { naipe: dominante[0], ...NAIPES[dominante[0]], quantidade: dominante[1] } : null,
  };
}

/** Leitura composta por código (sem IA). */
function montarLeituraBase(tiragem, perfil, contexto) {
  return comporLeitura(montarDossie({ tiragem, perfil, contexto }));
}

/** Pedido completo para a IA (system, ferramenta, mensagem). */
function montarPedidoIA(tiragem, contexto, perfil) {
  return motor.montarPedido(montarDossie({ tiragem, perfil, contexto }));
}

function ferramentaParaTiragem(tiragem) {
  return montarFerramenta(montarDossie({ tiragem }));
}

/**
 * Confere e aplica a resposta da IA. Identidade das cartas sempre do registro.
 * @returns {{ ok: boolean, erros: string[], interpretacao?: object }}
 */
function aplicarRespostaIA(tiragem, entrada, contexto, perfil = null) {
  const dossie = montarDossie({ tiragem, perfil, contexto });
  const q = verificarConsulta(entrada || {}, dossie, contexto);
  if (!q.ok) return { ok: false, erros: q.erros };
  return { ok: true, erros: [], interpretacao: motor.montarEntrega(entrada, dossie, 'ia', q) };
}

async function interpretarTiragem(p) {
  const r = await motor.interpretarConsulta(p);
  // registro no log do servidor (Railway → Deployments → Logs): quem escreveu o texto e por quê.
  // Sem nome, data ou texto da consulta: só a origem e os primeiros avisos técnicos.
  const it = r.interpretacao || {};
  console.log(`[consulta] mesa=${(p.tiragem || {}).mesaId} origem=${it.origem}${(it.avisos || []).length ? ` avisos=${JSON.stringify(it.avisos.slice(0, 3)).slice(0, 600)}` : ''}`);
  return { interpretacao: r.interpretacao, identificacao: r.identificacao };
}

module.exports = {
  INSTRUCOES_IA_TAROT: PERSONA,
  ressonanciasNumerologicas,
  resumoDaMesa,
  montarLeituraBase,
  ferramentaParaTiragem,
  montarPedidoIA,
  aplicarRespostaIA,
  interpretarTiragem,
  numerologia,
};
