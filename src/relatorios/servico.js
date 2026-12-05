'use strict';
/**
 * Serviço do relatório personalizado (Módulo 05).
 *
 *   obterRelatorio({ tiragemId, nome, dataNascimento })
 *     → se já existe o original: devolve exatamente o mesmo arquivo (novo download).
 *     → se não existe: confere os dados, monta, passa no controle de qualidade, guarda e devolve.
 *
 * Os complementos (banhos e cores) vêm dos Módulos 06 e 07 via ./complementos. Enquanto eles não
 * estiverem instalados, o relatório só sai em MODO DE TESTE (ASTROGILDA_PORTAL_TESTE=1), marcado como
 * provisório e sem ser guardado como original.
 */

const registro = require('../tarot/registro');
const complementos = require('./complementos');
const arquivo = require('./arquivo');
const { gerarRelatorioCompleto, TAMANHO_MINIMO } = require('./relatorio-pdf');
const { verificarDados, verificarPDF } = require('./qualidade-relatorio');

function erro(mensagem, status, detalhes) {
  const e = new Error(mensagem);
  e.status = status;
  if (detalhes) e.detalhes = detalhes;
  return e;
}

function modoTeste() {
  return ['1', 'true', 'sim', 'on'].includes(String(process.env.ASTROGILDA_PORTAL_TESTE || '').toLowerCase());
}

function tituloDoRelatorio(it) {
  if (it.formato === 'portal-ano-novo') {
    return { principal: `Meu Portal ${it.transicao.anoNovo}`, subtitulo: 'O que fica, o que vai e o que vem.' };
  }
  return { principal: it.modalidade || 'Consulta de tarô', subtitulo: '' };
}

function limparNome(nome) { return String(nome || '').trim().replace(/\s+/g, ' '); }

async function obterRelatorio({ tiragemId, nome, dataNascimento, agora = new Date() }) {
  const tiragem = registro.carregarTiragem(tiragemId);
  if (!tiragem) throw erro('Consulta não encontrada.', 404);
  const interpretacao = registro.carregarInterpretacao(tiragemId);
  if (!interpretacao) throw erro('A leitura desta consulta ainda não foi feita.', 409);
  if (interpretacao.formato !== 'portal-ano-novo') throw erro('O relatório personalizado está disponível para o Portal de Ano Novo.', 400);
  const consulente = { nome: limparNome(nome), dataNascimento: String(dataNascimento || '').trim() };

  // 1) novo download do original
  if (arquivo.existeOriginal(tiragemId)) {
    const r = arquivo.abrirOriginal(tiragemId, consulente.nome, consulente.dataNascimento);
    return { pdf: r.pdf, meta: r.meta, original: true, novo: false };
  }

  // 2) primeira geração
  const extras = await complementos.obter({ tiragem, interpretacao });
  const teste = modoTeste();
  const dados = verificarDados({ tiragem, interpretacao, consulente, complementos: extras, exigirComplementos: !teste });
  if (dados.erros.length) {
    const identificacao = dados.erros.filter((e) => e.startsWith('identificação'));
    if (identificacao.length) throw erro(identificacao[0].replace('identificação: ', ''), 422, dados.erros);
    if (process.env.ASTROGILDA_DEBUG_QC) console.error(dados.erros); throw erro('O relatório não passou no controle de qualidade.', 409, dados.erros);
  }
  const criadoEm = new Date(Math.floor(agora.getTime() / 1000) * 1000);
  const titulo = tituloDoRelatorio(interpretacao);
  const { pdf, paginas, diagnostico } = await gerarRelatorioCompleto({
    tiragem, interpretacao, consulente, titulo, criadoEm,
    dataConsulta: tiragem.dataConsulta, complementos: extras,
  });
  const falhas = verificarPDF(pdf, diagnostico, { tamanhoMinimo: TAMANHO_MINIMO });
  if (falhas.length) throw erro('O relatório não passou na checagem visual.', 500, falhas);

  const meta = {
    criadoEm: criadoEm.toISOString(), titulo: `${titulo.principal} — ${titulo.subtitulo}`.replace(/ — $/, ''),
    modalidade: interpretacao.modalidade, dataConsulta: tiragem.dataConsulta, paginas,
  };
  if (dados.pendentes.length) {
    // modo de teste sem os Módulos 06/07: entrega provisória, não vira "original"
    return { pdf, meta: { ...meta, provisorio: true, pendentes: dados.pendentes }, original: false, novo: true };
  }
  try {
    const guardado = arquivo.guardarOriginal({ tiragem, pdf, nome: consulente.nome, dataNascimento: consulente.dataNascimento, meta });
    return { pdf, meta: guardado, original: true, novo: true };
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    // outro pedido gerou o original ao mesmo tempo: entrega o que ficou guardado
    const r = arquivo.abrirOriginal(tiragemId, consulente.nome, consulente.dataNascimento);
    return { pdf: r.pdf, meta: r.meta, original: true, novo: false };
  }
}

function historico(nome, dataNascimento) {
  return arquivo.historico(limparNome(nome), String(dataNascimento || '').trim());
}

module.exports = { obterRelatorio, historico, tituloDoRelatorio };
