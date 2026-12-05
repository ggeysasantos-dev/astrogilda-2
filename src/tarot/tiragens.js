'use strict';
/**
 * Serviço de tiragem — conduz o ritual no servidor:
 *
 *   prepararTiragem()  → embaralha as 78 cartas (o baralho embaralhado fica SÓ no servidor)
 *   concluirTiragem()  → aplica o corte escolhido, retira as cartas, sorteia orientações,
 *                        associa às posições e REGISTRA tudo antes de qualquer interpretação.
 *
 * Uma consulta = um sorteio. Se a mesma consulta pedir de novo, recebe o MESMO resultado.
 */

const crypto = require('crypto');
const { obterCarta, VERSAO_BARALHO } = require('./baralho');
const { embaralharBaralho, cortar, retirar } = require('./sorteio');
const { obterMesa, posicionarComNaturalidade, PLANO, PROPORCAO_CARTA } = require('./mesas');
const registro = require('./registro');
const { dataNoFuso, formatarData } = require('../numerologia/datas');

const PROBABILIDADE_INVERTIDA = 0.5;
const VALIDADE_PREPARO_MS = 30 * 60 * 1000;

const pendentes = new Map(); // tiragemId → { idConsulta, mesaId, baralho, criadoEm }

function limparExpirados(agora = Date.now()) {
  for (const [id, p] of pendentes) if (agora - p.criadoEm > VALIDADE_PREPARO_MS) pendentes.delete(id);
}

function novoId() {
  return crypto.randomUUID().replace(/-/g, '');
}

/**
 * @param {{ idConsulta?: string, mesaId: string }} params
 * @returns {{ status: 'preparada'|'concluida', tiragemId, mesa, quantidade, totalBaralho }}
 */
function prepararTiragem({ idConsulta, mesaId }) {
  limparExpirados();
  const mesa = obterMesa(mesaId);
  if (!mesa) throw new Error(`Mesa desconhecida: ${mesaId}`);
  const consulta = idConsulta || novoId();

  const jaFeita = registro.tiragemDaConsulta(consulta);
  if (jaFeita) return { status: 'concluida', tiragemId: jaFeita, idConsulta: consulta };

  for (const [id, p] of pendentes) {
    if (p.idConsulta === consulta) {
      if (p.mesaId !== mesaId) throw new Error('Esta consulta já foi preparada com outra mesa.');
      return { status: 'preparada', tiragemId: id, idConsulta: consulta, quantidade: mesa.quantidade, totalBaralho: 78 };
    }
  }

  const tiragemId = novoId();
  pendentes.set(tiragemId, { idConsulta: consulta, mesaId, baralho: embaralharBaralho(), criadoEm: Date.now() });
  return { status: 'preparada', tiragemId, idConsulta: consulta, quantidade: mesa.quantidade, totalBaralho: 78 };
}

/**
 * @param {{ tiragemId: string, monte: 0|1|2, agora?: Date }} params
 * @returns {object} registro completo e congelado da tiragem
 */
function concluirTiragem({ tiragemId, monte, agora = new Date() }) {
  const pendente = pendentes.get(tiragemId);
  if (!pendente) {
    const existente = registro.carregarTiragem(tiragemId);
    if (existente) return existente; // idempotente: nunca sorteia de novo
    throw new Error('Tiragem não encontrada ou expirada. Prepare o baralho novamente.');
  }
  const mesa = obterMesa(pendente.mesaId);
  const cortado = cortar(pendente.baralho, Number(monte));
  const { cartas, restantes } = retirar(cortado, mesa.quantidade, { probabilidadeInvertida: PROBABILIDADE_INVERTIDA });
  const posicoes = posicionarComNaturalidade(mesa, tiragemId);
  const porId = new Map(posicoes.map((p) => [p.id, p]));

  // A k-ésima carta retirada vai para a k-ésima posição da ordem de distribuição.
  const cartasNaMesa = mesa.ordemDistribuicao.map((posicaoId, k) => {
    const p = porId.get(posicaoId);
    const carta = obterCarta(cartas[k].cartaId);
    return {
      posicaoId,
      rotulo: p.rotulo,
      pergunta: p.pergunta,
      ordemDistribuicao: k + 1,
      ordemRevelacao: mesa.ordemRevelacao.indexOf(posicaoId) + 1,
      x: p.x, y: p.y, rot: p.rot, camada: p.camada,
      cartaId: carta.id,
      nome: carta.nome,
      invertida: cartas[k].invertida,
      imagem: carta.imagem.url,
    };
  });

  const reg = registro.salvarTiragem({
    id: tiragemId,
    idConsulta: pendente.idConsulta,
    criadoEm: agora.toISOString(),
    dataConsulta: formatarData(dataNoFuso(agora)),
    mesaId: mesa.id,
    modalidade: mesa.modalidadeNumerologia,
    versaoBaralho: VERSAO_BARALHO,
    probabilidadeInvertida: PROBABILIDADE_INVERTIDA,
    corte: { monte: Number(monte) },
    restantesNoBaralho: restantes,
    mesa: {
      id: mesa.id,
      rotulo: mesa.rotulo,
      formato: mesa.formato,
      larguraCarta: mesa.larguraCarta,
      proporcaoCarta: PROPORCAO_CARTA,
      plano: { ...PLANO },
      ordemDistribuicao: [...mesa.ordemDistribuicao],
      ordemRevelacao: [...mesa.ordemRevelacao],
      ...(mesa.legendas ? { legendas: mesa.legendas.map((l) => ({ ...l })) } : {}),
      ...(mesa.sazonal ? { sazonal: mesa.sazonal } : {}),
    },
    cartas: cartasNaMesa,
  });
  pendentes.delete(tiragemId);
  return reg;
}

/** Conferência completa de um registro (usada em testes e antes de interpretar). */
function verificarTiragem(reg) {
  const erros = [];
  if (registro.calcularIntegridade(reg) !== reg.integridade) erros.push('hash de integridade não confere');
  const ids = reg.cartas.map((c) => c.cartaId);
  if (new Set(ids).size !== ids.length) erros.push('carta repetida');
  ids.forEach((id) => { if (!obterCarta(id)) erros.push(`carta inexistente: ${id}`); });
  const mesa = obterMesa(reg.mesaId);
  if (!mesa) erros.push('mesa inexistente');
  else if (reg.cartas.length !== mesa.quantidade) erros.push('quantidade de cartas diferente da mesa');
  reg.cartas.forEach((c) => {
    const carta = obterCarta(c.cartaId);
    if (carta && carta.imagem.url !== c.imagem) erros.push(`${c.cartaId}: imagem não corresponde à carta`);
  });
  return { ok: erros.length === 0, erros };
}

module.exports = {
  PROBABILIDADE_INVERTIDA,
  prepararTiragem,
  concluirTiragem,
  verificarTiragem,
  _pendentes: pendentes,
};
