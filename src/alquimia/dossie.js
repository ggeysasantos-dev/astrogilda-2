'use strict';
/**
 * Dossiê alquímico — executa por código as etapas 1 a 9 do processo de interpretação:
 *   1. dados numerológicos       2. ciclos relevantes        3. cartas individualmente
 *   4. orientações               5. posições                 6. padrões (composição)
 *   7. combinações               8. cruzamento numerológico  9. convergências e contradições
 * As etapas 10–12 (narrativa, respostas, síntese) são escritas pela IA ou pelo compositor.
 */

const numerologia = require('../numerologia');
const { obterMesa } = require('../tarot/mesas');
const { regrasDaMesa, DESCRICAO_PAPEL, CAMPO_DO_PAPEL } = require('./modalidades');
const { prepararCartas, analisarCombinacoes } = require('./combinacoes');
const { analisarInvertida } = require('./invertidas');
const { analisarComposicao } = require('./composicao');
const { cruzarComNumerologia } = require('./numerologia-cruzada');
const S = require('./simbologia');

function congelar(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(congelar); }
  return o;
}

/**
 * @param {{ tiragem: object, perfil?: object, contexto?: object, semente?: string }} p
 */
function montarDossie({ tiragem, perfil = null, contexto = null, semente }) {
  const sem = semente || tiragem.id;
  const mesa = obterMesa(tiragem.mesaId);
  const regras = regrasDaMesa(tiragem.mesaId, tiragem.cartas.map((c) => c.posicaoId));
  const prep = prepararCartas(tiragem, regras);
  const proporcaoInvertidas = prep.filter((c) => c.invertida).length / prep.length;

  const comb = analisarCombinacoes(prep, regras, sem);
  const comp = analisarComposicao(prep, comb.relacoes);
  const cruz = cruzarComNumerologia(prep, perfil, regras.indicadores);

  const cartas = [...prep].sort((a, b) => a.ordemRevelacao - b.ordemRevelacao).map((c) => {
    const f = c.carta.ficha;
    return {
      posicaoId: c.posicaoId, rotulo: c.rotulo, pergunta: c.pergunta, papel: c.papel, descricaoPapel: DESCRICAO_PAPEL[c.papel],
      cartaId: c.cartaId, nome: c.nome, invertida: c.invertida, ordemRevelacao: c.ordemRevelacao,
      arcano: c.carta.arcano, naipe: c.carta.naipe, elemento: c.elemento, numero: c.numero, essencia: c.essencia,
      arquetipo: f.arquetipo, simbolismo: f.simbolismo, fundamental: f.fundamental, normal: f.normal,
      luz: f.luz, sombra: f.sombra, conselho: f.conselhos,
      campoPapel: f[CAMPO_DO_PAPEL[c.papel]] || null, campoPapelNome: CAMPO_DO_PAPEL[c.papel],
      campoModalidade: f[regras.campoFicha] || null, campoModalidadeNome: regras.campoFicha,
      temas: c.temas.map((t) => S.TEMA_TEXTO[t]), carga: c.carga,
      invertidaAnalise: c.invertida ? analisarInvertida(c, { proporcaoInvertidas }) : null,
      relacoes: (comb.porPosicao[c.posicaoId] || []).map((r) => comb.relacoes.indexOf(r)),
      numerologia: cruz.porPosicao[c.posicaoId] || [],
    };
  });

  const periodo = perfil ? perfil.consulta.periodo.descricao : null;
  return congelar({
    versao: '1.0.0',
    semente: sem,
    tiragemId: tiragem.id,
    modalidade: {
      mesaId: tiragem.mesaId, rotulo: tiragem.mesa.rotulo, modalidadeNumerologia: tiragem.modalidade,
      periodo, dataConsulta: tiragem.dataConsulta, regras, quantidade: mesa ? mesa.quantidade : tiragem.cartas.length,
    },
    consulente: perfil ? { primeiroNome: perfil.consulente.nomeApresentacao.split(' ')[0] } : null,
    numerologia: {
      disponivel: cruz.disponivel,
      indicadores: cruz.indicadores,
      itens: cruz.itens,
      global: cruz.global,
      contextoPrompt: contexto ? numerologia.paraPrompt(contexto) : '',
    },
    cartas,
    combinacoes: { relacoes: comb.relacoes, arco: comb.arco, avaliadas: comb.todasAsRelacoes },
    composicao: comp,
    processo: [
      'dados numerológicos', 'ciclos relevantes', 'análise individual', 'orientações', 'posições',
      'padrões', 'combinações', 'cruzamento numerológico', 'convergências e contradições',
    ].map((etapa, i) => ({ etapa: i + 1, nome: etapa, executadaPor: 'código' })),
  });
}

module.exports = { montarDossie };
