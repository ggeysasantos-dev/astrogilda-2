'use strict';
/**
 * ASTROGILDA 2.0 — Módulo 04: Portal de Ano Novo — O que fica, o que vai e o que vem.
 *
 * Configuração sazonal. O período se atualiza sozinho a cada ano:
 *   consultas de julho a dezembro de 2026  → virada de 2026 para 2027
 *   consultas de janeiro a junho de 2027   → virada de 2026 para 2027
 *   consultas em dezembro de 2027          → virada de 2027 para 2028 (sem mudar código)
 *
 * Disponibilidade: dezembro e janeiro.
 * Lançamento comercial: DESLIGADO por padrão até a conclusão dos testes técnicos e interpretativos.
 *   ASTROGILDA_PORTAL_COMERCIAL=1  → libera para o público (nos meses de disponibilidade)
 *   ASTROGILDA_PORTAL_TESTE=1      → libera em qualquer mês, para testes internos
 */

const { dataNoFuso, FUSO_PADRAO } = require('../numerologia/datas');

const CONFIG = Object.freeze({
  id: 'portal-ano-novo',
  nome: 'Portal de Ano Novo',
  subtitulo: 'O que fica, o que vai e o que vem',
  mesaId: 'portal-ano-novo',
  modalidadeNumerologia: 'portal-ano-novo',
  mesesDisponiveis: [12, 1],
  mesDeCorte: 7,
  quantidadeCartas: 6,
  baralho: 'Rider-Waite-Smith',
});

function flag(nome) {
  return ['1', 'true', 'sim', 'on'].includes(String(process.env[nome] || '').toLowerCase());
}

/** Período da virada para uma data de consulta (fuso de São Paulo). */
function periodoDaVirada(agora = new Date()) {
  const d = dataNoFuso(agora, FUSO_PADRAO);
  const anoNovo = d.mes >= CONFIG.mesDeCorte ? d.ano + 1 : d.ano;
  return { anoQueEncerra: anoNovo - 1, anoNovo, descricao: `virada de ${anoNovo - 1} para ${anoNovo}`, rotulo: `${anoNovo - 1} → ${anoNovo}` };
}

/**
 * @param {Date} [agora]
 * @param {{ teste?: boolean }} [opcoes]  teste = acesso interno (ignora mês e trava comercial)
 * @returns {{ disponivel: boolean, motivo: string|null, periodo: object, comercial: boolean }}
 */
function disponibilidade(agora = new Date(), opcoes = {}) {
  const periodo = periodoDaVirada(agora);
  const comercial = flag('ASTROGILDA_PORTAL_COMERCIAL');
  const teste = Boolean(opcoes.teste) || flag('ASTROGILDA_PORTAL_TESTE');
  const { mes } = dataNoFuso(agora, FUSO_PADRAO);
  if (teste) return { disponivel: true, motivo: null, periodo, comercial, modo: 'teste' };
  if (!comercial) return { disponivel: false, motivo: 'O Portal de Ano Novo ainda está em fase de testes e não foi liberado.', periodo, comercial };
  if (!CONFIG.mesesDisponiveis.includes(mes)) {
    return { disponivel: false, motivo: 'O Portal de Ano Novo abre em dezembro e fica disponível até o fim de janeiro.', periodo, comercial };
  }
  return { disponivel: true, motivo: null, periodo, comercial, modo: 'comercial' };
}

module.exports = { CONFIG, periodoDaVirada, disponibilidade };
