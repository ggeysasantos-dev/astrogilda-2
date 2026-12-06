'use strict';
/**
 * Relatório em PDF do Portal de Ano Novo (PDFKit — a mesma biblioteca já usada pelo app).
 *
 * Formatos:
 *   'termico'  80 mm, rolo contínuo com altura exata (padrão da Astrogilda)
 *   'a4'       folha A4, para envio por e-mail ou impressão comum
 *
 * Conteúdo: identidade visual, nome, período, imagem da mesa (desenhada a partir do registro),
 * dados numerológicos, as seis perguntas e respostas, alquimia, síntese, palavra do ano e mensagem final.
 *
 * Fontes: por padrão Times/Helvetica (embutidas no PDFKit). Para usar as fontes da marca, defina
 * ASTROGILDA_FONTE_TITULO e ASTROGILDA_FONTE_TEXTO com caminhos de arquivos .ttf.
 */

const fs = require('fs');
const { desenharMesaNoPDF, alturaDaMesa } = require('../tarot/pdf-mesa');

const CORES = { vinho: '#3a1230', ouro: '#a8812f', ouroClaro: '#c99a3b', texto: '#2a1a22', suave: '#6b5a62' };

/** Troca caracteres que as fontes padrão do PDF não têm. */
function limpar(t) {
  return String(t == null ? '' : t).replace(/→/g, '->').replace(/[  ]/g, ' ');
}

function fontes(doc) {
  const titulo = process.env.ASTROGILDA_FONTE_TITULO;
  const texto = process.env.ASTROGILDA_FONTE_TEXTO;
  const f = { titulo: 'Times-Bold', texto: 'Times-Roman', italico: 'Times-Italic', rotulo: 'Helvetica-Bold', pequeno: 'Helvetica' };
  if (titulo && fs.existsSync(titulo)) { doc.registerFont('AstroTitulo', titulo); f.titulo = 'AstroTitulo'; }
  if (texto && fs.existsSync(texto)) { doc.registerFont('AstroTexto', texto); f.texto = 'AstroTexto'; f.italico = 'AstroTexto'; }
  return f;
}

/**
 * Desenha o relatório em um documento já criado. Devolve a altura final usada (para o térmico).
 */
function desenhar(doc, dados, medidas) {
  const { tiragem, interpretacao: it, nomeCompleto, dataNascimento } = dados;
  const { margem, largura, escala } = medidas;
  const F = fontes(doc);
  const tam = (n) => n * escala;
  let y = margem;
  const texto = (t, op = {}) => {
    doc.font(op.fonte || F.texto).fontSize(tam(op.tamanho || 10.5)).fillColor(op.cor || CORES.texto);
    doc.text(limpar(t), margem, y, { width: largura, align: op.alinhamento || 'left', lineGap: tam(op.entrelinha || 2) });
    y = doc.y + tam(op.depois == null ? 6 : op.depois);
  };
  const titulo = (t) => { y += tam(6); texto(t.toUpperCase(), { fonte: F.rotulo, tamanho: 9, cor: CORES.ouro, depois: 4 }); };
  const filete = () => { doc.moveTo(margem, y).lineTo(margem + largura, y).lineWidth(0.6).strokeColor(CORES.ouroClaro).stroke(); y += tam(8); };
  const quebra = (precisa) => {
    if (medidas.paginado && y + precisa > doc.page.height - margem) { doc.addPage(); y = margem; }
  };

  // Cabeçalho
  texto('ASTROGILDA', { fonte: F.titulo, tamanho: 22, cor: CORES.vinho, alinhamento: 'center', depois: 0 });
  texto('Tarô Itinerante', { fonte: F.italico, tamanho: 11, cor: CORES.suave, alinhamento: 'center', depois: 8 });
  filete();
  texto(it.modalidade, { fonte: F.titulo, tamanho: 13, cor: CORES.vinho, alinhamento: 'center', depois: 2 });
  texto(`${nomeCompleto}${dataNascimento ? ` · nascimento em ${dataNascimento}` : ''}`, { tamanho: 10.5, alinhamento: 'center', depois: 2 });
  texto(`Período consultado: ${it.periodo} · consulta em ${tiragem.dataConsulta}`, { tamanho: 9, cor: CORES.suave, alinhamento: 'center', depois: 8 });

  // Abertura
  texto(it.abertura, { fonte: F.italico, tamanho: 10.5 });

  // Mesa
  titulo('Sua mesa de tarô');
  const hMesa = alturaDaMesa(tiragem, largura);
  quebra(hMesa + tam(60));
  desenharMesaNoPDF(doc, tiragem, { x: margem, y, largura, comRotulos: true });
  y += hMesa + tam(6);
  [...tiragem.cartas].sort((a, b) => a.ordemRevelacao - b.ordemRevelacao).forEach((c) => {
    texto(`${c.ordemRevelacao}. ${c.rotulo}: ${c.nome}${c.invertida ? ' (invertida)' : ''}`, { tamanho: 9, depois: 1 });
  });
  y += tam(4);

  // Numerologia
  titulo('Sua transição numerológica');
  const nd = it.numerologiaDados || {};
  texto([
    `Ano pessoal que se encerra (${it.transicao.anoQueEncerra}): ${nd.anoPessoalQueSeEncerra}`,
    `Novo ano pessoal (${it.transicao.anoNovo}): ${nd.novoAnoPessoal}`,
    `Caminho de vida: ${nd.caminhoDeVida} · Expressão: ${nd.expressao} · Alma: ${nd.alma} · Desafio atual: ${nd.desafioAtual}`,
    `Arcano anual de ${it.transicao.anoNovo}: ${nd.arcanoAnual} · Ano universal: ${nd.anoUniversal}`,
  ].join('\n'), { fonte: F.pequeno, tamanho: 8.8, depois: 6 });
  texto(it.transicao.texto);

  // As seis respostas
  titulo('As seis respostas');
  it.leituras.forEach((l, i) => {
    quebra(tam(90));
    texto(`${i + 1}. ${l.pergunta}`, { fonte: F.titulo, tamanho: 11, cor: CORES.vinho, depois: 1 });
    texto(`${l.nome} · ${l.invertida ? `invertida${l.modoInvertida ? ` (${l.modoInvertida})` : ''}` : 'posição normal'}`, { fonte: F.italico, tamanho: 9.5, cor: CORES.ouro, depois: 3 });
    texto(l.texto, { depois: 8 });
  });

  // Alquimia
  titulo('A alquimia da sua virada');
  texto(it.alquimia.cicloAnterior);
  texto(it.alquimia.novoCiclo);
  it.alquimia.pares.forEach((p) => {
    quebra(tam(50));
    texto(`${p.rotulo || p.cartas.join(' + ')} — ${p.cartas.join(' + ')}`, { fonte: F.rotulo, tamanho: 8.5, cor: CORES.vinho, depois: 1 });
    texto(p.texto, { tamanho: 9.5, depois: 4 });
  });
  texto(it.alquimia.virada);

  // Resumo
  titulo('Resumo da consulta');
  const r = it.resumo;
  [['O que levar', r.levar], ['O que agradecer', r.agradecer], ['O que deixar para trás', r.deixarParaTras],
    ['Oportunidades a observar', r.oportunidades], ['Onde focar', r.foco], ['Conselho a seguir', r.conselho]].forEach(([rot, t]) => {
    quebra(tam(30));
    texto(rot, { fonte: F.rotulo, tamanho: 8.5, cor: CORES.ouro, depois: 0 });
    texto(t, { tamanho: 10, depois: 4 });
  });

  // Palavra do ano
  titulo(`Sua palavra para ${it.transicao.anoNovo}`);
  quebra(tam(80));
  texto(it.palavraDoAno.palavra, { fonte: F.titulo, tamanho: 26, cor: CORES.vinho, alinhamento: 'center', depois: 4 });
  texto(it.palavraDoAno.justificativa, { fonte: F.italico, tamanho: 10, alinhamento: 'center' });

  // Mensagem final
  titulo('Mensagem final da Astrogilda');
  texto(it.mensagemFinal, { tamanho: 10.5 });

  filete();
  texto('Tarô e numerologia são ferramentas simbólicas de reflexão e autoconhecimento. Esta leitura mostra tendências, não acontecimentos garantidos.', { fonte: F.italico, tamanho: 8, cor: CORES.suave, alinhamento: 'center', depois: 2 });
  texto(`Consulta ${tiragem.id.slice(0, 8)} · ${tiragem.versaoBaralho}`, { fonte: F.pequeno, tamanho: 7, cor: CORES.suave, alinhamento: 'center', depois: 0 });
  return y + margem;
}

function gerar(PDFDocument, dados, formato) {
  return new Promise((resolve, reject) => {
    let doc;
    if (formato === 'a4') {
      doc = new PDFDocument({ size: 'A4', margin: 50, info: { Title: 'Astrogilda — Portal de Ano Novo' } });
      const partes = [];
      doc.on('data', (d) => partes.push(d)); doc.on('end', () => resolve(Buffer.concat(partes))); doc.on('error', reject);
      desenhar(doc, dados, { margem: 50, largura: doc.page.width - 100, escala: 1, paginado: true });
      doc.end();
      return;
    }
    // Térmico 80 mm: primeiro mede, depois desenha com a altura exata.
    const largura = 226.77;
    const medidor = new PDFDocument({ size: [largura, 20000], margin: 10 });
    const altura = Math.ceil(desenhar(medidor, dados, { margem: 10, largura: largura - 20, escala: 0.82, paginado: false }));
    medidor.end();
    doc = new PDFDocument({ size: [largura, altura], margin: 10, info: { Title: 'Astrogilda — Portal de Ano Novo' } });
    const partes = [];
    doc.on('data', (d) => partes.push(d)); doc.on('end', () => resolve(Buffer.concat(partes))); doc.on('error', reject);
    desenhar(doc, dados, { margem: 10, largura: largura - 20, escala: 0.82, paginado: false });
    doc.end();
  });
}

/**
 * @param {{ tiragem, interpretacao, nomeCompleto, dataNascimento, formato?: 'termico'|'a4' }} p
 * @returns {Promise<Buffer>}
 */
async function gerarRelatorioPortal(p) {
  let PDFDocument;
  try { PDFDocument = require('pdfkit'); } catch (e) {
    console.error('[pdf] pdfkit não carregou:', e.message, '| node', process.version);
    throw new Error(`O gerador de PDF não carregou no servidor (Node ${process.version}; é preciso Node 22). Detalhe: ${e.message}`);
  }
  if (!p.interpretacao || p.interpretacao.formato !== 'portal-ano-novo') throw new Error('Esta consulta não é do Portal de Ano Novo.');
  const formato = p.formato || process.env.ASTROGILDA_PORTAL_PDF_PADRAO || 'termico';
  return gerar(PDFDocument, p, formato === 'a4' ? 'a4' : 'termico');
}

module.exports = { gerarRelatorioPortal };
