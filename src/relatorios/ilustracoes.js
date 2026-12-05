'use strict';
/**
 * Ilustrações vetoriais do relatório (desenhadas em código, nítidas em qualquer tamanho e na impressão).
 * Sol, flores, folhas, estrelas, cristais e a mesa humana de tarô em tons claros e vibrantes.
 * As cartas NÃO são desenhadas aqui: entram como as imagens originais do baralho, sem alteração.
 */

const path = require('path');
const { PASTA_IMAGENS } = require('../tarot/baralho');

/** Usa a fonte embutida do relatório quando registrada (cai para Helvetica fora dele). */
let fonteForte = 'Helvetica-Bold';
function FONTE_FORTE() { return fonteForte; }
function definirFonteForte(nome) { fonteForte = nome; }

const PALETA = Object.freeze({
  violeta: '#A855F7', magenta: '#EC4899', solar: '#FFB629', coral: '#FF7959', turquesa: '#28C7B7', marfim: '#FFF9EE',
  ouro: '#C9973A', ouroClaro: '#E9C46A', texto: '#3B2A3F', suave: '#7A6A7E', folha: '#5DBB8A', folhaEscura: '#3E9A6B',
});

function estrela(doc, cx, cy, r, cor = PALETA.ouroClaro, opacidade = 1) {
  const p = [];
  for (let i = 0; i < 8; i += 1) {
    const a = (Math.PI / 4) * i - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.32;
    p.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  doc.save().fillOpacity(opacidade).polygon(...p).fill(cor).restore();
}

function sol(doc, cx, cy, r, op = {}) {
  const raios = op.raios || 16;
  doc.save();
  if (op.halo !== false) {
    const g = doc.radialGradient(cx, cy, r * 0.5, cx, cy, r * 2.6);
    g.stop(0, '#FFE6A6', 0.85).stop(1, '#FFF9EE', 0);
    doc.circle(cx, cy, r * 2.6).fill(g);
  }
  for (let i = 0; i < raios; i += 1) {
    const a = ((Math.PI * 2) / raios) * i;
    const longo = i % 2 === 0;
    const r1 = r * 1.18;
    const r2 = r * (longo ? 1.75 : 1.45);
    const w = r * 0.13;
    const pa = [cx + r1 * Math.cos(a - w / r1), cy + r1 * Math.sin(a - w / r1)];
    const pb = [cx + r2 * Math.cos(a), cy + r2 * Math.sin(a)];
    const pc = [cx + r1 * Math.cos(a + w / r1), cy + r1 * Math.sin(a + w / r1)];
    doc.polygon(pa, pb, pc).fill(longo ? PALETA.solar : PALETA.coral);
  }
  const g2 = doc.radialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
  g2.stop(0, '#FFE9A8').stop(1, PALETA.solar);
  doc.circle(cx, cy, r).fill(g2);
  doc.circle(cx, cy, r * 0.78).lineWidth(Math.max(0.4, r * 0.05)).strokeOpacity(0.7).stroke(PALETA.ouro);
  doc.restore();
}

function folha(doc, x, y, comp, angulo, cor = PALETA.folha) {
  doc.save().translate(x, y).rotate(angulo);
  doc.path(`M0,0 C${comp * 0.3},${-comp * 0.32} ${comp * 0.75},${-comp * 0.28} ${comp},0 C${comp * 0.75},${comp * 0.28} ${comp * 0.3},${comp * 0.32} 0,0 Z`).fill(cor);
  doc.moveTo(0, 0).lineTo(comp * 0.92, 0).lineWidth(Math.max(0.3, comp * 0.03)).strokeOpacity(0.5).stroke(PALETA.folhaEscura);
  doc.restore();
}

function flor(doc, cx, cy, r, cor = PALETA.magenta, petalas = 6, miolo = PALETA.solar) {
  doc.save();
  for (let i = 0; i < petalas; i += 1) {
    const a = ((Math.PI * 2) / petalas) * i;
    doc.save().translate(cx, cy).rotate((a * 180) / Math.PI);
    doc.ellipse(r * 0.62, 0, r * 0.55, r * 0.34).fillOpacity(0.95).fill(cor);
    doc.restore();
  }
  doc.circle(cx, cy, r * 0.34).fill(miolo);
  doc.circle(cx, cy, r * 0.34).lineWidth(Math.max(0.3, r * 0.04)).strokeOpacity(0.6).stroke(PALETA.ouro);
  doc.restore();
}

/** Ramalhete: flores e folhas agrupadas, para cantos e divisórias. */
function ramalhete(doc, cx, cy, escala = 1, espelhar = false) {
  const s = escala;
  const m = espelhar ? -1 : 1;
  folha(doc, cx, cy, 30 * s, espelhar ? 200 : -20);
  folha(doc, cx, cy, 26 * s, espelhar ? 140 : 40, PALETA.folhaEscura);
  folha(doc, cx, cy, 22 * s, espelhar ? 250 : -70);
  flor(doc, cx + m * 8 * s, cy - 6 * s, 9 * s, PALETA.magenta);
  flor(doc, cx + m * 22 * s, cy + 8 * s, 7 * s, PALETA.coral, 5);
  flor(doc, cx - m * 4 * s, cy + 12 * s, 6 * s, PALETA.violeta, 5, '#FFE6A6');
  estrela(doc, cx + m * 34 * s, cy - 14 * s, 4 * s, PALETA.ouroClaro);
}

function cristal(doc, x, y, h, cor = PALETA.violeta) {
  const w = h * 0.42;
  doc.save();
  doc.ellipse(x, y + 1, w * 1.05, h * 0.09).fillOpacity(0.18).fill('#6B4E2E');
  doc.fillOpacity(1);
  doc.polygon([x - w / 2, y], [x - w / 2, y - h * 0.62], [x, y - h], [x + w / 2, y - h * 0.62], [x + w / 2, y]).fill(cor);
  doc.polygon([x, y], [x, y - h], [x + w / 2, y - h * 0.62], [x + w / 2, y]).fillOpacity(0.28).fill('#FFFFFF');
  doc.polygon([x - w / 2, y - h * 0.62], [x, y - h], [x - w * 0.1, y - h * 0.55]).fillOpacity(0.45).fill('#FFFFFF');
  doc.restore();
}

/** Ilustração vetorial do ingrediente (quando o Módulo 06 não traz foto licenciada). */
function iconeIngrediente(doc, cx, cy, r, nome, ilu) {
  const cores = [PALETA.violeta, PALETA.magenta, PALETA.coral, PALETA.turquesa, PALETA.solar];
  let h = 0;
  for (const ch of String(nome)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const fundo = cores[h % cores.length];
  const forma = (ilu && ilu.forma) || 'flor';
  const cor = (ilu && ilu.cor) || fundo;
  doc.save();
  doc.circle(cx, cy, r).fillOpacity(0.14).fill(fundo);
  doc.fillOpacity(1).circle(cx, cy, r).lineWidth(0.8).strokeOpacity(0.8).stroke(PALETA.ouroClaro);
  doc.strokeOpacity(1);
  const contorno = (fn) => { doc.save(); fn(); doc.restore(); };
  if (forma === 'margarida' || forma === 'girassol') {
    const n = forma === 'girassol' ? 14 : 12;
    for (let i = 0; i < n; i += 1) {
      contorno(() => { doc.translate(cx, cy).rotate((360 / n) * i); doc.ellipse(r * 0.42, 0, r * 0.3, r * 0.1).fill(cor); doc.ellipse(r * 0.42, 0, r * 0.3, r * 0.1).lineWidth(0.3).strokeOpacity(0.5).stroke('#C9A66B'); });
    }
    doc.circle(cx, cy, r * (forma === 'girassol' ? 0.26 : 0.18)).fill(forma === 'girassol' ? '#7A4E22' : PALETA.solar);
  } else if (forma === 'rosa') {
    folha(doc, cx - r * 0.05, cy + r * 0.25, r * 0.6, 150);
    [0.5, 0.38, 0.26].forEach((k, i) => { doc.circle(cx, cy - r * 0.05, r * k).fillOpacity(1).fill(cor); doc.circle(cx, cy - r * 0.05, r * k).lineWidth(0.5).strokeOpacity(0.45).stroke(i === 0 ? '#C9A66B' : '#B98A5A'); });
    doc.moveTo(cx - r * 0.12, cy - r * 0.08).bezierCurveTo(cx, cy - r * 0.2, cx + r * 0.15, cy - r * 0.05, cx, cy + r * 0.05).lineWidth(0.6).strokeOpacity(0.5).stroke('#B98A5A');
  } else if (forma === 'espiga') {
    doc.moveTo(cx, cy + r * 0.7).lineTo(cx, cy - r * 0.6).lineWidth(1).stroke(PALETA.folhaEscura);
    for (let i = 0; i < 6; i += 1) { const y = cy - r * 0.55 + i * r * 0.16; doc.ellipse(cx - r * 0.09, y, r * 0.08, r * 0.06).fill(cor); doc.ellipse(cx + r * 0.09, y + r * 0.04, r * 0.08, r * 0.06).fill(cor); }
    folha(doc, cx, cy + r * 0.45, r * 0.4, -35);
  } else if (forma === 'ramo-agulhas') {
    doc.moveTo(cx - r * 0.1, cy + r * 0.7).lineTo(cx + r * 0.1, cy - r * 0.7).lineWidth(1).stroke('#6B4E2E');
    for (let i = 0; i < 9; i += 1) { const t = i / 9; const x = cx - r * 0.1 + r * 0.2 * t; const y = cy + r * 0.6 - r * 1.25 * t; doc.moveTo(x, y).lineTo(x - r * 0.32, y - r * 0.12).lineWidth(1.2).stroke(cor); doc.moveTo(x, y).lineTo(x + r * 0.32, y - r * 0.12).lineWidth(1.2).stroke(cor); }
  } else if (forma === 'capim') {
    [-0.35, -0.12, 0.1, 0.3].forEach((dx, i) => doc.moveTo(cx + dx * r, cy + r * 0.7).bezierCurveTo(cx + dx * r, cy, cx + (dx + 0.25) * r, cy - r * 0.4, cx + (dx + (i % 2 ? 0.4 : -0.1)) * r, cy - r * 0.7).lineWidth(1.6).stroke(cor));
  } else if (forma === 'gota') {
    doc.path(`M${cx},${cy - r * 0.6} C${cx + r * 0.45},${cy - r * 0.05} ${cx + r * 0.4},${cy + r * 0.55} ${cx},${cy + r * 0.55} C${cx - r * 0.4},${cy + r * 0.55} ${cx - r * 0.45},${cy - r * 0.05} ${cx},${cy - r * 0.6} Z`).fill(cor);
    doc.ellipse(cx - r * 0.14, cy + r * 0.1, r * 0.06, r * 0.14).fillOpacity(0.6).fill('#FFFFFF');
  } else if (forma === 'papel') {
    doc.rect(cx - r * 0.38, cy - r * 0.5, r * 0.76, r * 0.98).fill('#FFFFFF');
    doc.rect(cx - r * 0.38, cy - r * 0.5, r * 0.76, r * 0.98).lineWidth(0.6).stroke('#C9A66B');
    [0, 1, 2, 3].forEach((i) => doc.moveTo(cx - r * 0.25, cy - r * 0.28 + i * r * 0.2).lineTo(cx + r * 0.25, cy - r * 0.28 + i * r * 0.2).lineWidth(0.6).stroke(PALETA.violeta));
  } else if (forma === 'folhas') {
    folha(doc, cx - r * 0.1, cy + r * 0.45, r * 0.75, -70, cor);
    folha(doc, cx - r * 0.1, cy + r * 0.45, r * 0.6, -120, cor);
    folha(doc, cx - r * 0.1, cy + r * 0.45, r * 0.55, -25, cor);
  } else {
    folha(doc, cx - r * 0.1, cy + r * 0.35, r * 0.75, -60);
    flor(doc, cx + r * 0.15, cy - r * 0.2, r * 0.36, cor, 6);
  }
  doc.restore();
}

/** Moldura das páginas internas: filete dourado, ramalhetes nos cantos e estrelas delicadas. */
function molduraPagina(doc) {
  const W = doc.page.width;
  const H = doc.page.height;
  doc.save();
  doc.rect(0, 0, W, H).fill(PALETA.marfim);
  const g = doc.linearGradient(0, 0, W, 0);
  g.stop(0, PALETA.violeta).stop(0.35, PALETA.magenta).stop(0.7, PALETA.coral).stop(1, PALETA.solar);
  doc.rect(0, 0, W, 5).fill(g);
  doc.rect(22, 22, W - 44, H - 44).lineWidth(0.6).strokeOpacity(0.7).stroke(PALETA.ouroClaro);
  doc.strokeOpacity(1);
  ramalhete(doc, 34, 34, 0.7);
  ramalhete(doc, W - 34, H - 34, 0.7, true);
  estrela(doc, W - 40, 40, 4, PALETA.ouroClaro);
  estrela(doc, 40, H - 40, 4, PALETA.ouroClaro);
  doc.restore();
}

/**
 * Mesa humana de tarô, clara e acolhedora: madeira clara, toalha vibrante com borda dourada,
 * flores, cristais, sol e luz natural. As cartas são as imagens originais do registro, nas
 * posições, rotações e orientações sorteadas. Devolve as caixas ocupadas por cada carta.
 */
function mesaHumana(doc, tiragem, x, y, largura) {
  const altura = largura * 0.84;
  const caixas = [];
  doc.save();
  // tampo de madeira clara
  const madeira = doc.linearGradient(x, y, x, y + altura);
  madeira.stop(0, '#F3DDB8').stop(1, '#E2BE8C');
  doc.roundedRect(x, y, largura, altura, 14).fill(madeira);
  doc.save();
  for (let i = 1; i < 14; i += 1) {
    const yy = y + (altura / 14) * i;
    doc.moveTo(x + 8, yy).bezierCurveTo(x + largura * 0.3, yy - 3, x + largura * 0.6, yy + 3, x + largura - 8, yy)
      .lineWidth(0.5).strokeOpacity(0.22).stroke('#B88A55');
  }
  doc.restore();
  // luz natural vinda do canto superior esquerdo
  const luz = doc.radialGradient(x + largura * 0.15, y, 10, x + largura * 0.15, y, largura * 0.9);
  luz.stop(0, '#FFF6D6', 0.75).stop(1, '#FFF6D6', 0);
  doc.roundedRect(x, y, largura, altura, 14).fill(luz);

  // toalha
  const mx = largura * 0.09;
  const my = altura * 0.075;
  const tx = x + mx;
  const ty = y + my;
  const tw = largura - mx * 2;
  const th = altura - my * 2;
  doc.roundedRect(tx + 3, ty + 4, tw, th, 8).fillOpacity(0.12).fill('#7A4E22');
  doc.fillOpacity(1);
  const toalha = doc.linearGradient(tx, ty, tx + tw, ty + th);
  toalha.stop(0, '#C77DFF').stop(0.5, '#E05DB4').stop(1, '#FF8A6B');
  doc.roundedRect(tx, ty, tw, th, 8).fill(toalha);
  doc.roundedRect(tx + 6, ty + 6, tw - 12, th - 12, 6).lineWidth(1.4).stroke(PALETA.ouroClaro);
  doc.roundedRect(tx + 11, ty + 11, tw - 22, th - 22, 4).lineWidth(0.5).dash(2, { space: 4 }).stroke('#FFE9A8');
  doc.undash();
  // franja dourada
  for (let fx = tx + 8; fx < tx + tw - 4; fx += 7) {
    doc.moveTo(fx, ty + th).lineTo(fx, ty + th + 5).lineWidth(0.8).stroke(PALETA.ouroClaro);
  }
  // estrelas delicadas na toalha
  [[0.08, 0.12], [0.92, 0.12], [0.08, 0.88], [0.92, 0.88], [0.5, 0.06]].forEach(([a, b]) => estrela(doc, tx + tw * a, ty + th * b, 4.5, '#FFE9A8', 0.9));

  // legendas e cartas, no sistema de coordenadas da mesa sorteada
  // enquadra o conjunto (cartas + legendas) na toalha, mantendo as posições relativas do registro
  const lc = tiragem.mesa.larguraCarta;
  const ac = lc * tiragem.mesa.proporcaoCarta;
  let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity;
  tiragem.cartas.forEach((c) => {
    const a = ((c.rot || 0) * Math.PI) / 180;
    const ex = (Math.abs(lc * Math.cos(a)) + Math.abs(ac * Math.sin(a))) / 2;
    const ey = (Math.abs(lc * Math.sin(a)) + Math.abs(ac * Math.cos(a))) / 2;
    x0 = Math.min(x0, c.x - ex); x1 = Math.max(x1, c.x + ex); y0 = Math.min(y0, c.y - ey); y1 = Math.max(y1, c.y + ey);
  });
  (tiragem.mesa.legendas || []).forEach((l) => {
    const meia = l.texto.length * 7;
    x0 = Math.min(x0, l.x - meia); x1 = Math.max(x1, l.x + meia); y0 = Math.min(y0, l.y - 16); y1 = Math.max(y1, l.y + 6);
  });
  const folga = 34;
  x0 -= folga; y0 -= folga; x1 += folga; y1 += folga;
  const escala = Math.min((tw - 24) / (x1 - x0), (th - 24) / (y1 - y0), (tw * 0.26) / lc);
  const ox = tx + (tw - (x1 - x0) * escala) / 2 - x0 * escala;
  const oy = ty + (th - (y1 - y0) * escala) / 2 - y0 * escala;
  (tiragem.mesa.legendas || []).forEach((l) => {
    const tam = Math.max(6, 14 * escala);
    doc.font(FONTE_FORTE()).fontSize(tam).fillColor('#FFF4D6');
    doc.text(l.texto, ox + l.x * escala - 150, oy + l.y * escala - tam * 0.8, { width: 300, align: 'center', characterSpacing: tam * 0.22, lineBreak: false });
  });
  const wC = tiragem.mesa.larguraCarta * escala;
  const hC = wC * tiragem.mesa.proporcaoCarta;
  [...tiragem.cartas].sort((a, b) => a.camada - b.camada).forEach((c) => {
    const cx = ox + c.x * escala;
    const cy = oy + c.y * escala;
    const arq = path.join(PASTA_IMAGENS, path.basename(c.imagem));
    doc.save().translate(cx, cy).rotate(c.rot + (c.invertida ? 180 : 0));
    doc.roundedRect(-wC / 2 + 2, -hC / 2 + 3, wC, hC, 3).fillOpacity(0.22).fill('#5A2E1E');
    doc.fillOpacity(1);
    doc.image(arq, -wC / 2, -hC / 2, { width: wC, height: hC });
    doc.rect(-wC / 2, -hC / 2, wC, hC).lineWidth(0.6).stroke('#FFFFFF');
    doc.restore();
    caixas.push({ posicaoId: c.posicaoId, x: cx - wC / 2, y: cy - hC / 2, w: wC, h: hC });
  });
  // número da ordem de revelação
  tiragem.cartas.forEach((c) => {
    const r = Math.max(5, wC * 0.13);
    const bx = ox + c.x * escala;
    const by = oy + c.y * escala + hC / 2 - r - 2;
    doc.circle(bx, by, r).fill(PALETA.marfim);
    doc.circle(bx, by, r).lineWidth(0.8).stroke(PALETA.ouro);
    doc.font(FONTE_FORTE()).fontSize(r * 1.15).fillColor(PALETA.violeta)
      .text(String(c.ordemRevelacao), bx - r, by - r * 0.6, { width: r * 2, align: 'center', lineBreak: false });
  });

  // objetos da cartomante, fora da toalha
  sol(doc, x + largura - mx * 0.55, y + my * 0.55, my * 0.32, { halo: false, raios: 14 });
  ramalhete(doc, x + mx * 0.5, y + my * 0.6, 0.9);
  ramalhete(doc, x + mx * 0.45, y + altura - my * 0.45, 0.8);
  flor(doc, x + largura - mx * 0.45, y + altura - my * 0.55, 9, PALETA.solar, 8, PALETA.coral);
  flor(doc, x + largura - mx * 0.25, y + altura * 0.55, 7, PALETA.magenta);
  cristal(doc, x + mx * 0.32, y + altura * 0.58, 26, PALETA.violeta);
  cristal(doc, x + mx * 0.62, y + altura * 0.62, 18, PALETA.turquesa);
  cristal(doc, x + largura - mx * 0.6, y + altura * 0.36, 22, '#F9A8D4');
  doc.restore();
  return { altura, caixas };
}

/** Carta isolada (para cada pergunta): imagem original, girada 180° quando invertida. */
function cartaIsolada(doc, carta, x, y, w, proporcao) {
  const h = w * proporcao;
  const arq = path.join(PASTA_IMAGENS, path.basename(carta.imagem));
  doc.save();
  doc.roundedRect(x + 2, y + 3, w, h, 4).fillOpacity(0.15).fill('#5A2E1E');
  doc.fillOpacity(1);
  if (carta.invertida) {
    doc.translate(x + w / 2, y + h / 2).rotate(180);
    doc.image(arq, -w / 2, -h / 2, { width: w, height: h });
  } else {
    doc.image(arq, x, y, { width: w, height: h });
  }
  doc.restore();
  doc.save().rect(x, y, w, h).lineWidth(0.8).stroke(PALETA.ouroClaro).restore();
  return h;
}

module.exports = { definirFonteForte, PALETA, estrela, sol, folha, flor, ramalhete, cristal, iconeIngrediente, molduraPagina, mesaHumana, cartaIsolada };
