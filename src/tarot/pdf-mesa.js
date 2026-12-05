'use strict';
/**
 * Desenha a composição final da mesa em um documento PDFKit (relatório térmico ou A4).
 * Reproduz exatamente o registro: mesmas cartas, posições, rotações e orientações.
 *
 *   const { desenharMesaNoPDF, alturaDaMesa } = require('./src/tarot/pdf-mesa');
 *   const altura = alturaDaMesa(tiragem, larguraUtil);
 *   desenharMesaNoPDF(doc, tiragem, { x: margem, y: doc.y, largura: larguraUtil });
 *   doc.y += altura + 8;
 */

const path = require('path');
const { PASTA_IMAGENS } = require('./baralho');

function alturaDaMesa(tiragem, largura) {
  return largura * (tiragem.mesa.plano.altura / tiragem.mesa.plano.largura);
}

/**
 * @param {PDFKit.PDFDocument} doc
 * @param {object} tiragem  registro oficial
 * @param {{ x:number, y:number, largura:number, fundo?:string, borda?:string, comRotulos?:boolean }} op
 */
function desenharMesaNoPDF(doc, tiragem, op) {
  const { x, y, largura } = op;
  const escala = largura / tiragem.mesa.plano.largura;
  const altura = alturaDaMesa(tiragem, largura);
  const wCarta = tiragem.mesa.larguraCarta * escala;
  const hCarta = wCarta * tiragem.mesa.proporcaoCarta;

  doc.save();
  doc.roundedRect(x, y, largura, altura, 6).fill(op.fundo || '#3a1240');
  doc.roundedRect(x + 3, y + 3, largura - 6, altura - 6, 4).lineWidth(0.8).stroke(op.borda || '#c99a3b');
  // Legendas da mesa (ex.: Portal de Ano Novo — ENCERRAMENTO DO CICLO / ABERTURA DO NOVO CICLO)
  (tiragem.mesa.legendas || []).forEach((l) => {
    const tam = Math.max(4.5, 15 * escala);
    doc.font('Helvetica').fontSize(tam).fillColor('#e8c77a');
    const larg = largura * 0.8;
    doc.text(l.texto, x + l.x * escala - larg / 2, y + l.y * escala - tam * 0.9, { width: larg, align: 'center', characterSpacing: tam * 0.18, lineBreak: false });
  });
  doc.restore();

  const ordenadas = [...tiragem.cartas].sort((a, b) => a.camada - b.camada);
  ordenadas.forEach((c) => {
    const cx = x + c.x * escala;
    const cy = y + c.y * escala;
    const arquivo = path.join(PASTA_IMAGENS, path.basename(c.imagem));
    doc.save();
    doc.translate(cx, cy);
    doc.rotate(c.rot + (c.invertida ? 180 : 0));
    doc.image(arquivo, -wCarta / 2, -hCarta / 2, { width: wCarta, height: hCarta });
    doc.restore();
  });
  if (op.comRotulos) {
    // Números da ordem de revelação, desenhados por cima de todas as cartas e dentro da borda de cada uma.
    const r = Math.max(3.2, wCarta * 0.13);
    ordenadas.forEach((c) => {
      const deitada = Math.abs(((c.rot % 180) + 180) % 180 - 90) < 30;
      const bx = x + c.x * escala + (deitada ? hCarta / 2 - r - 1 : 0);
      const by = y + c.y * escala + (deitada ? 0 : hCarta / 2 - r - 1);
      doc.save();
      doc.circle(bx, by, r).fill('#140910');
      doc.circle(bx, by, r).lineWidth(0.5).stroke('#c99a3b');
      doc.fillColor('#f3d98b').fontSize(r * 1.15).text(String(c.ordemRevelacao), bx - r, by - r * 0.62, { width: r * 2, align: 'center', lineBreak: false });
      doc.restore();
    });
  }
  return altura;
}

module.exports = { desenharMesaNoPDF, alturaDaMesa };
