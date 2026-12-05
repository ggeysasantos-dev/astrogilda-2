'use strict';
/**
 * ASTROGILDA 2.0 — Módulo 03: motor de alquimia interpretativa (ponto de entrada).
 *
 *   const { interpretarConsulta } = require('./src/alquimia/motor');
 *   const r = await interpretarConsulta({ tiragem, nome, dataNascimento, interpretarComIA });
 *
 * Fluxo:
 *   1. numerologia (Módulo 01) → perfil e contexto
 *   2. dossiê alquímico (etapas 1–9, por código)
 *   3. leitura composta por código (reserva garantida, também auditada)
 *   4. IA escreve a partir do dossiê → controle de qualidade → se reprovar, reenvia com as correções
 *   5. entrega: identidade das cartas SEMPRE do registro; o sorteio nunca é alterado
 */

const numerologia = require('../numerologia');
const { montarDossie } = require('./dossie');
const { comporLeitura, RESPONSABILIDADE } = require('./narrativa');
const { verificarConsulta } = require('./qualidade');
const identidade = require('./identidade');
const { regrasDaMesa } = require('./modalidades');

const VERSAO_MOTOR = '1.1.0';

/** Formatos de entrega especiais (plugins). Cada modalidade pode declarar o seu em modalidades.js. */
const FORMATOS = {
  'portal-ano-novo': require('./formatos/portal-ano-novo'),
};

function montarPedido(dossie, correcoes) {
  return {
    system: identidade.montarSystemPrompt(dossie),
    ferramenta: identidade.montarFerramenta(dossie),
    mensagemUsuario: identidade.montarMensagem(dossie, correcoes),
  };
}

/** Junta os textos aprovados às cartas do dossiê (que vêm do registro). */
function montarEntrega(entrada, dossie, origem, qualidade) {
  const porPos = new Map(dossie.cartas.map((c) => [c.posicaoId, c]));
  const textos = new Map(entrada.leituras.map((l) => [l.posicaoId, l.texto.trim()]));
  const ag = dossie.modalidade.regras.entrega.agrupamentos;
  return {
    origem,
    versaoMotor: VERSAO_MOTOR,
    modalidade: dossie.modalidade.rotulo,
    periodo: dossie.modalidade.periodo,
    secoes: dossie.modalidade.regras.entrega.secoes,
    narrativaCentral: entrada.narrativaCentral.trim(),
    leituras: dossie.cartas.map((c) => ({
      posicaoId: c.posicaoId, rotulo: c.rotulo, pergunta: c.pergunta,
      cartaId: c.cartaId, nome: c.nome, invertida: c.invertida,
      modoInvertida: c.invertidaAnalise ? c.invertidaAnalise.rotulo : null,
      texto: textos.get(c.posicaoId),
    })),
    combinacoes: (entrada.combinacoes || []).map((cb) => ({
      posicoes: cb.posicoes,
      cartas: cb.posicoes.map((p) => porPos.get(p).nome),
      tipo: cb.tipo || null,
      rotuloTipo: cb.rotuloTipo || null,
      texto: cb.texto.trim(),
    })),
    agrupamentos: ag ? ag.map((g) => {
      const t = (entrada.agrupamentos || []).find((x) => x.id === g.id);
      return { id: g.id, rotulo: g.rotulo, texto: t ? t.texto.trim() : '' };
    }) : null,
    numerologia: entrada.numerologia ? entrada.numerologia.trim() : null,
    sintese: entrada.sintese.trim(),
    conselho: entrada.conselho.trim(),
    composicao: dossie.composicao.resumo,
    ressonancias: dossie.numerologia.itens.map((x) => ({ posicaoId: x.posicaoId, tipo: x.tipo, texto: x.texto })),
    qualidade: { aprovada: qualidade.ok, avisos: qualidade.avisos },
    // Lembrete de responsabilidade só aparece à parte se o texto ainda não o trouxe.
    responsabilidade: /simb[oó]lic/i.test(`${entrada.sintese} ${entrada.conselho}`) ? null : RESPONSABILIDADE[0],
  };
}

function identificacao(perfil) {
  const i = perfil.indicadores;
  return {
    nome: perfil.consulente.nomeApresentacao,
    dataNascimento: perfil.consulente.dataNascimento,
    caminhoDeVida: i.caminhoDeVida.valor,
    anoPessoal: { ano: i.anoPessoalPeriodo.ano, valor: i.anoPessoalPeriodo.valor },
    arcanoNascimento: i.arcanoNascimento.nome,
    arcanoAnual: { ano: i.arcanoAnual.ano, nome: i.arcanoAnual.nome },
  };
}

/**
 * @param {{
 *   tiragem: object, nome?: string, dataNascimento?: string,
 *   interpretarComIA?: (pedido:{system,ferramenta,mensagemUsuario}) => Promise<object>,
 *   tentativasIA?: number
 * }} p
 */
async function interpretarConsulta({ tiragem, nome, dataNascimento, interpretarComIA, tentativasIA = 3 }) {
  const original = JSON.stringify(tiragem);
  let perfil = null;
  let contexto = null;
  if (nome && dataNascimento) {
    perfil = numerologia.calcularPerfil({ nome, dataNascimento }, { modalidade: tiragem.modalidade, agora: new Date(tiragem.criadoEm) });
    // O contexto auditável inclui todos os números que o Módulo 03 pode citar.
    const regras = regrasDaMesa(tiragem.mesaId, tiragem.cartas.map((c) => c.posicaoId));
    const doModulo01 = numerologia.MODALIDADES[tiragem.modalidade] ? numerologia.MODALIDADES[tiragem.modalidade].indicadores : [];
    const indicadores = [...new Set([...doModulo01, ...regras.indicadores, 'anoPessoalPeriodo', 'arcanoNascimento', 'arcanoAnual'])];
    contexto = numerologia.montarContextoNumerologico(perfil, { semente: tiragem.id, indicadores });
  }
  const dossie = montarDossie({ tiragem, perfil, contexto });
  const formato = FORMATOS[dossie.modalidade.regras.entrega.formato] || null;
  if (formato && formato.exigeConsulente && !perfil) {
    const e = new Error('Esta modalidade exige nome completo de nascimento e data de nascimento.');
    e.status = 422;
    throw e;
  }
  const extra = formato ? formato.preparar(dossie, perfil) : null;

  const avaliar = (entrada) => {
    if (!formato) return verificarConsulta(entrada || {}, dossie, contexto);
    const geral = verificarConsulta(formato.paraVerificacaoGeral(entrada || {}), dossie, contexto);
    const especificos = formato.verificar(entrada || {}, dossie, extra);
    const erros = [...geral.erros, ...especificos];
    return { ok: erros.length === 0, erros, avisos: geral.avisos };
  };
  const entregar = (entrada, origem, q) => {
    if (!formato) return montarEntrega(entrada, dossie, origem, q);
    return { ...formato.entregar(entrada, dossie, extra, origem), versaoMotor: VERSAO_MOTOR, qualidade: { aprovada: q.ok, avisos: q.avisos }, ressonancias: dossie.numerologia.itens.map((x) => ({ posicaoId: x.posicaoId, tipo: x.tipo, texto: x.texto })), composicao: dossie.composicao.resumo };
  };
  const pedido = (correcoes) => {
    if (!formato) return montarPedido(dossie, correcoes);
    return {
      system: `${identidade.montarSystemPrompt(dossie)}\n\n${formato.instrucoes(dossie, extra)}`,
      ferramenta: formato.ferramenta(dossie, extra),
      mensagemUsuario: identidade.montarMensagem(dossie, correcoes, formato.dadosParaPrompt(extra)),
    };
  };

  const base = formato ? formato.compor(dossie, extra) : comporLeitura(dossie);
  const qBase = avaliar(base);
  let final = entregar(base, 'leitura-base', qBase);
  const avisos = qBase.ok ? [] : [`leitura-base com pendências: ${qBase.erros.join('; ')}`];

  if (typeof interpretarComIA === 'function') {
    let correcoes = null;
    let aprovada = false;
    for (let t = 1; t <= tentativasIA && !aprovada; t += 1) {
      try {
        const entrada = await interpretarComIA(pedido(correcoes));
        const q = avaliar(entrada);
        if (q.ok) {
          final = entregar(entrada, 'ia', q);
          aprovada = true;
        } else {
          correcoes = q.erros;
          avisos.push(`tentativa ${t} recusada: ${q.erros.slice(0, 6).join('; ')}`);
        }
      } catch (e) {
        avisos.push(`tentativa ${t}: ${e.message}`);
      }
    }
    if (!aprovada) avisos.push('entregue a leitura composta por código (a IA não passou no controle de qualidade)');
  }

  if (JSON.stringify(tiragem) !== original) throw new Error('O sorteio foi alterado durante a interpretação — entrega bloqueada.');

  return {
    interpretacao: { tiragemId: tiragem.id, geradaEm: new Date().toISOString(), ...final, avisos },
    identificacao: perfil ? identificacao(perfil) : null,
    dossie,
  };
}

module.exports = { VERSAO_MOTOR, FORMATOS, interpretarConsulta, montarPedido, montarEntrega };
