'use strict';
/**
 * Módulo 05 — Relatório personalizado em PDF (A4 vertical).
 *
 * Gera o relatório a partir dos dados ORIGINAIS da consulta (registro da tiragem, interpretação
 * gravada, banhos e cores gravados pelos Módulos 06 e 07). Não sorteia, não recalcula e não
 * reescreve nada: só apresenta.
 *
 * Ordem (seção 12 da especificação):
 *   1 identidade visual · 2 identificação · 3 mesa · 4 ciclo que se encerra · 5 ciclo que se inicia ·
 *   6 banho de limpeza · 7 banho de prosperidade · 8 cores da passagem · 9 paleta anual ·
 *   10 cores por finalidade · 11 palavra do ano · 12 afirmação · 13 conselho final · 14 assinatura
 */

const fs = require('fs');
const path = require('path');
const I = require('./ilustracoes');
const { resolverCor, todasAsCores } = require('./complementos');

const C = I.PALETA;
const PASTA_FONTES = path.join(__dirname, '..', '..', 'assets', 'fontes');
const FONTES = {
  marca: 'Marcellus-Regular.ttf',
  titulo: 'EBGaramond-SemiBold.ttf',
  tituloForte: 'EBGaramond-Bold.ttf',
  italico: 'EBGaramond-MediumItalic.ttf',
  texto: 'Manrope-Regular.ttf',
  textoMedio: 'Manrope-SemiBold.ttf',
  textoForte: 'Manrope-Bold.ttf',
};
const CORPO = 10.5;          // tamanho do texto corrido (nunca reduzido para economizar páginas)
const TAMANHO_MINIMO = 8;    // nenhum texto do relatório fica abaixo disso (o rodapé incluso)
const MARGEM = { top: 66, bottom: 66, left: 58, right: 58 };
const CORES_POSICAO = { licao: C.violeta, gratidao: C.magenta, desapego: C.coral, oportunidades: C.turquesa, foco: '#E39A00', conselho: C.violeta };
const NOME_ELEMENTO = { madeira: 'Madeira', fogo: 'Fogo', terra: 'Terra', metal: 'Metal', agua: 'Água' };

function semAcento(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

/** Diagramador com controle de quebras, registro de caixas (para a checagem de sobreposição) e fonte mínima. */
class Diagramador {
  constructor(doc) {
    this.doc = doc;
    this.caixas = [];          // { pagina, x, y, w, h, tipo }
    this.menorFonte = 99;
    this.atual = ['texto', CORPO, C.texto];
    this.pagina = 0;
    this.capa = true;
    doc.on('pageAdded', () => {
      this.pagina += 1;
      const f = this.atual;
      I.molduraPagina(doc);
      this.cabecalho();
      this.usar(...f);
      doc.x = MARGEM.left;
      doc.y = MARGEM.top;
    });
  }

  get largura() { return this.doc.page.width - MARGEM.left - MARGEM.right; }
  get limite() { return this.doc.page.height - MARGEM.bottom; }

  usar(fonte, tamanho, cor) {
    this.atual = [fonte, tamanho, cor];
    this.menorFonte = Math.min(this.menorFonte, tamanho);
    this.doc.font(fonte).fontSize(tamanho).fillColor(cor || C.texto);
    return this.doc;
  }

  cabecalho() {
    if (!this.tituloCabecalho) return;
    const d = this.doc;
    const y = 34;
    d.save();
    d.font('marca').fontSize(9).fillColor(C.violeta).text('ASTROGILDA', MARGEM.left, y, { lineBreak: false, characterSpacing: 0.6 });
    d.font('italico').fontSize(10).fillColor(C.suave).text(this.tituloCabecalho, MARGEM.left, y - 1, { width: this.largura, align: 'right', lineBreak: false });
    d.restore();
  }

  registrar(tipo, x, y, w, h) { this.caixas.push({ pagina: this.pagina, tipo, x, y, w, h }); }

  /** Garante espaço; se não houver, começa nova página. */
  garantir(altura) {
    if (this.doc.y + altura > this.limite) this.doc.addPage();
  }

  altura(texto, fonte, tamanho, op = {}) {
    this.doc.font(fonte).fontSize(tamanho);
    return this.doc.heightOfString(String(texto), { width: op.largura || this.largura, lineGap: op.lineGap == null ? 3 : op.lineGap, align: op.align });
  }

  /** Texto corrido. Pode atravessar páginas (quebra natural entre linhas, nunca no meio de uma linha). */
  paragrafo(texto, op = {}) {
    const fonte = op.fonte || 'texto';
    const tam = op.tamanho || CORPO;
    const x = op.x == null ? MARGEM.left : op.x;
    const largura = op.largura || this.largura;
    const lineGap = op.lineGap == null ? 3 : op.lineGap;
    // evita linha órfã: ao menos 3 linhas cabem na página antes de começar
    const linha = this.altura('Ag', fonte, tam, { lineGap });
    this.garantir(Math.min(this.altura(texto, fonte, tam, { largura, lineGap }), linha * 3));
    const y0 = this.doc.y;
    const p0 = this.pagina;
    this.usar(fonte, tam, op.cor);
    this.doc.text(String(texto), x, this.doc.y, { width: largura, align: op.align || 'left', lineGap, paragraphGap: 0 });
    if (this.pagina === p0) this.registrar('texto', x, y0, largura, this.doc.y - y0);
    this.doc.y += op.depois == null ? 8 : op.depois;
    this.doc.x = MARGEM.left;
  }

  /** Bloco que não pode ser dividido entre páginas (desenhado por uma função que recebe y e devolve a altura). */
  bloco(altura, desenhar, tipo = 'bloco') {
    if (altura > this.limite - MARGEM.top) throw new Error(`Bloco "${tipo}" maior que uma página (${Math.round(altura)}pt).`);
    this.garantir(altura);
    const y = this.doc.y;
    const usada = desenhar(y) || altura;
    this.registrar(tipo, MARGEM.left, y, this.largura, usada);
    this.doc.x = MARGEM.left;
    this.doc.y = y + usada;
  }

  espaco(h) { this.doc.y += h; }
}

// ---------------------------------------------------------------------------------- elementos

function tituloSecao(D, rotulo, titulo, subtitulo, cor = C.violeta) {
  const hSub = subtitulo ? D.altura(subtitulo, 'italico', 13, { lineGap: 1 }) + 4 : 0;
  D.bloco(52 + hSub + 40, (y) => {
    const d = D.doc;
    d.save();
    I.estrela(d, MARGEM.left + 6, y + 13, 6, C.solar);
    D.usar('textoForte', 8.5, cor);
    d.text(rotulo ? String(rotulo).toUpperCase() : '', MARGEM.left + 18, y + 8, { characterSpacing: 0.6, lineBreak: false });
    D.usar('titulo', 23, C.texto);
    d.text(titulo, MARGEM.left, y + 22, { width: D.largura });
    let yy = d.y + 2;
    if (subtitulo) { D.usar('italico', 13, C.suave); d.text(subtitulo, MARGEM.left, yy, { width: D.largura, lineGap: 1 }); yy = d.y + 2; }
    const g = d.linearGradient(MARGEM.left, 0, MARGEM.left + 180, 0);
    g.stop(0, cor).stop(1, C.solar, 0);
    d.rect(MARGEM.left, yy + 4, 180, 2).fill(g);
    d.restore();
    return yy + 16 - y;
  }, 'titulo');
  // o bloco reservou espaço também para o início do conteúdo (título nunca fica sozinho no pé da página)
}

function caixaDestaque(D, titulo, texto, cor = C.violeta, op = {}) {
  const pad = 14;
  const larguraTexto = D.largura - pad * 2 - 6;
  const hTit = titulo ? D.altura(titulo, 'textoForte', 8.8, { largura: larguraTexto, lineGap: 1 }) + 5 : 0;
  const hTxt = D.altura(texto, op.fonte || 'texto', op.tamanho || CORPO, { largura: larguraTexto, lineGap: 3, align: op.align });
  const h = hTit + hTxt + pad * 2;
  if (h > D.limite - MARGEM.top) { // texto longo demais para caixa única: vira título + parágrafo
    if (titulo) D.paragrafo(titulo.toUpperCase(), { fonte: 'textoForte', tamanho: 8.8, cor, depois: 4 });
    D.paragrafo(texto, op);
    return;
  }
  D.bloco(h + 10, (y) => {
    const d = D.doc;
    d.save();
    d.roundedRect(MARGEM.left, y, D.largura, h, 10).fillOpacity(0.08).fill(cor);
    d.fillOpacity(1).rect(MARGEM.left, y + 10, 3.5, h - 20).fill(cor);
    let yy = y + pad;
    if (titulo) { D.usar('textoForte', 8.8, cor); d.text(titulo.toUpperCase(), MARGEM.left + pad + 6, yy, { width: larguraTexto, characterSpacing: 0.6, lineGap: 1 }); yy = d.y + 5; }
    D.usar(op.fonte || 'texto', op.tamanho || CORPO, C.texto);
    d.text(texto, MARGEM.left + pad + 6, yy, { width: larguraTexto, lineGap: 3, align: op.align || 'left' });
    d.restore();
    return h + 10;
  }, 'caixa');
}

function selo(d, D, texto, x, y, cor) {
  D.usar('textoMedio', 8.5, cor);
  const w = d.widthOfString(texto) + 14;
  d.save().roundedRect(x, y, w, 15, 7.5).fillOpacity(0.12).fill(cor).restore();
  D.usar('textoMedio', 8.5, cor);
  d.text(texto, x + 7, y + 3.4, { lineBreak: false });
  return w;
}

// ---------------------------------------------------------------------------------- seções

function capa(D, dados) {
  const d = D.doc;
  const { interpretacao: it, consulente, titulo, dataConsulta } = dados;
  const W = d.page.width;
  // fundo e decoração da capa
  d.rect(0, 0, W, d.page.height).fill(C.marfim);
  const faixa = d.linearGradient(0, 0, W, 0);
  faixa.stop(0, C.violeta).stop(0.35, C.magenta).stop(0.7, C.coral).stop(1, C.solar);
  d.rect(0, 0, W, 8).fill(faixa);
  d.rect(22, 22, W - 44, d.page.height - 44).lineWidth(0.8).stroke(C.ouroClaro);
  I.sol(d, W / 2, 128, 34);
  I.ramalhete(d, 60, 60, 1.1);
  I.ramalhete(d, W - 60, 60, 1.1, true);
  I.ramalhete(d, 60, d.page.height - 60, 1.1);
  I.ramalhete(d, W - 60, d.page.height - 60, 1.1, true);
  [[120, 190], [W - 120, 200], [150, 120], [W - 150, 118], [W / 2 - 110, 232], [W / 2 + 110, 232]].forEach(([x, y]) => I.estrela(d, x, y, 5, C.ouroClaro));

  // 1. identidade visual
  D.usar('marca', 34, C.violeta);
  d.text('ASTROGILDA', MARGEM.left, 205, { width: D.largura, align: 'center', characterSpacing: 6 });
  D.usar('italico', 15, C.magenta);
  d.text('Tarô Itinerante · consulta personalizada', MARGEM.left, d.y + 2, { width: D.largura, align: 'center' });

  // título da modalidade
  d.y += 26;
  D.usar('titulo', 27, C.texto);
  d.text(titulo.principal, MARGEM.left + 20, d.y, { width: D.largura - 40, align: 'center' });
  D.usar('italico', 17, C.suave);
  d.text(titulo.subtitulo, MARGEM.left + 20, d.y + 2, { width: D.largura - 40, align: 'center' });

  // 2. identificação do consulente
  const y0 = d.y + 30;
  const linhas = [
    ['Nome completo', consulente.nome],
    ['Data de nascimento', consulente.dataNascimento],
    ['Data da consulta', dataConsulta],
    ['Modalidade', it.modalidade],
    ['Período analisado', `${it.transicao.anoQueEncerra} → ${it.transicao.anoNovo} (${it.periodo})`],
  ];
  const wRot = 128;
  const wVal = D.largura - 60 - wRot;
  const alturas = linhas.map(([, v]) => Math.max(18, D.altura(v, 'textoMedio', 11, { largura: wVal, lineGap: 1 }) + 8));
  const hCaixa = alturas.reduce((a, b) => a + b, 0) + 30;
  d.save().roundedRect(MARGEM.left + 10, y0, D.largura - 20, hCaixa, 14).fill('#FFFFFF').restore();
  d.save().roundedRect(MARGEM.left + 10, y0, D.largura - 20, hCaixa, 14).lineWidth(1).stroke(C.ouroClaro).restore();
  let yy = y0 + 15;
  linhas.forEach(([r, v], i) => {
    D.usar('textoForte', 8.5, C.magenta);
    d.text(r.toUpperCase(), MARGEM.left + 30, yy + 2, { width: wRot, characterSpacing: 0.6, lineBreak: false });
    D.usar('textoMedio', 11, C.texto);
    d.text(v, MARGEM.left + 30 + wRot, yy, { width: wVal, lineGap: 1 });
    yy += alturas[i];
  });
  D.registrar('identificacao', MARGEM.left + 10, y0, D.largura - 20, hCaixa);

  // números da virada (identificação numerológica)
  const nd = it.numerologiaDados;
  const y1 = y0 + hCaixa + 22;
  const numeros = [
    [`Ano pessoal ${it.transicao.anoQueEncerra}`, nd.anoPessoalQueSeEncerra, C.coral],
    [`Ano pessoal ${it.transicao.anoNovo}`, nd.novoAnoPessoal, C.turquesa],
    ['Caminho de vida', nd.caminhoDeVida, C.violeta],
    ['Expressão', nd.expressao, C.magenta],
    ['Alma', nd.alma, '#E39A00'],
    ['Desafio', nd.desafioAtual, C.coral],
  ];
  const wN = (D.largura - 20) / numeros.length;
  numeros.forEach(([r, v, cor], i) => {
    const cx = MARGEM.left + 10 + wN * i + wN / 2;
    d.save().circle(cx, y1 + 20, 19).fillOpacity(0.14).fill(cor).restore();
    d.save().circle(cx, y1 + 20, 19).lineWidth(0.8).stroke(cor).restore();
    D.usar('tituloForte', 20, C.texto);
    d.text(String(v), cx - 19, y1 + 9, { width: 38, align: 'center', lineBreak: false });
    D.usar('textoMedio', 8, C.suave);
    d.text(r, cx - wN / 2 + 2, y1 + 44, { width: wN - 4, align: 'center' });
  });
  D.usar('italico', 12, C.suave);
  d.text(`Arcano de ${it.transicao.anoNovo}: ${nd.arcanoAnual} · Ano universal ${nd.anoUniversal}`, MARGEM.left, y1 + 74, { width: D.largura, align: 'center' });
  D.registrar('numeros', MARGEM.left, y1, D.largura, 90);
}

function abertura(D, it) {
  D.doc.addPage();
  tituloSecao(D, 'Sua consulta', 'Antes de abrir as cartas', `${it.consulente.primeiroNome}, esta é a sua consulta`, C.magenta);
  D.paragrafo(it.abertura, { fonte: 'italico', tamanho: 13.5, lineGap: 2, cor: C.texto });
  caixaDestaque(D, 'Sua transição numerológica', it.transicao.texto, C.turquesa);
}

function secaoMesa(D, dados) {
  const { tiragem } = dados;
  D.doc.addPage();
  tituloSecao(D, 'A mesa', 'Sua mesa de tarô', 'As cartas exatamente como saíram para você', C.coral);
  const larg = D.largura;
  const alt = larg * 0.84;
  let caixas = [];
  D.bloco(alt + 12, (y) => {
    const r = I.mesaHumana(D.doc, tiragem, MARGEM.left, y, larg);
    caixas = r.caixas;
    return alt + 12;
  }, 'mesa');
  caixas.forEach((c) => D.registrar('carta-mesa', c.x, c.y, c.w, c.h));
  // legenda da mesa
  const ordem = [...tiragem.cartas].sort((a, b) => a.ordemRevelacao - b.ordemRevelacao);
  const meia = Math.ceil(ordem.length / 2);
  const hLinha = 19;
  D.bloco(meia * hLinha + 16, (y) => {
    const d = D.doc;
    ordem.forEach((c, i) => {
      const col = i < meia ? 0 : 1;
      const lin = i % meia;
      const x = MARGEM.left + col * (larg / 2);
      const yy = y + 6 + lin * hLinha;
      d.save().circle(x + 8, yy + 6, 8).fill(CORES_POSICAO[c.posicaoId] || C.violeta).restore();
      D.usar('textoForte', 8.5, '#FFFFFF');
      d.text(String(c.ordemRevelacao), x, yy + 2, { width: 16, align: 'center', lineBreak: false });
      D.usar('textoMedio', 9.5, C.texto);
      d.text(`${c.rotulo}: `, x + 22, yy + 1, { continued: true, lineBreak: false });
      D.usar('texto', 9.5, C.texto);
      d.text(`${c.nome}${c.invertida ? ' (invertida)' : ''}`, { lineBreak: false });
    });
    return meia * hLinha + 16;
  }, 'legenda-mesa');
  D.usar('italico', 11, C.suave);
  D.paragrafo('Cartas invertidas aparecem giradas, como ficaram na mesa. Uma carta invertida não é um mau sinal: ela indica que aquela energia está sendo vivida por dentro, em ajuste ou em transformação.', { fonte: 'italico', tamanho: 11.5, cor: C.suave });
}

function paresDaPosicao(it, posicaoId) {
  // cada par aparece uma única vez: junto da segunda carta do par, na ordem da tiragem
  const ordem = it.leituras.map((l) => l.posicaoId);
  return (it.alquimia.pares || []).filter((p) => {
    const [a, b] = p.posicoes;
    const depois = ordem.indexOf(a) > ordem.indexOf(b) ? a : b;
    return depois === posicaoId;
  });
}

function respostaPergunta(D, dados, leitura, indice) {
  const d = D.doc;
  const { tiragem, interpretacao: it } = dados;
  const carta = tiragem.cartas.find((c) => c.posicaoId === leitura.posicaoId);
  const cor = CORES_POSICAO[leitura.posicaoId] || C.violeta;
  const wCarta = 82;
  const hCarta = wCarta * tiragem.mesa.proporcaoCarta;
  const xTexto = MARGEM.left + wCarta + 20;
  const wTexto = D.largura - wCarta - 20;
  const hPerg = D.altura(leitura.pergunta, 'titulo', 17, { largura: wTexto, lineGap: 0 });
  const hCab = Math.max(hCarta + 10, 26 + hPerg + 52);
  // cabeçalho (carta + pergunta) e as primeiras linhas da resposta ficam sempre juntos
  const linha = D.altura('Ag', 'texto', CORPO, { lineGap: 3 });
  D.garantir(hCab + linha * 4 + 14);
  D.bloco(hCab + 8, (y) => {
    d.save().roundedRect(MARGEM.left - 8, y - 6, D.largura + 16, hCab + 4, 12).fillOpacity(0.07).fill(cor).restore();
    I.cartaIsolada(d, carta, MARGEM.left + 2, y + 2, wCarta, tiragem.mesa.proporcaoCarta);
    D.registrar('carta', MARGEM.left + 2, y + 2, wCarta, hCarta);
    d.save().circle(xTexto + 11, y + 13, 11).fill(cor).restore();
    D.usar('tituloForte', 14, '#FFFFFF');
    d.text(String(indice), xTexto, y + 5, { width: 22, align: 'center', lineBreak: false });
    D.usar('textoForte', 8.5, cor);
    d.text(`POSIÇÃO ${indice} · ${leitura.rotulo.toUpperCase()}`, xTexto + 30, y + 9, { characterSpacing: 0.6, lineBreak: false });
    D.usar('titulo', 17, C.texto);
    d.text(leitura.pergunta, xTexto, y + 30, { width: wTexto, lineGap: 0 });
    const yNome = d.y + 6;
    D.usar('tituloForte', 15, cor);
    d.text(leitura.nome, xTexto, yNome, { width: wTexto, lineBreak: false });
    const ySelo = yNome + 22;
    let x = xTexto;
    x += selo(d, D, leitura.invertida ? 'Posição invertida' : 'Posição normal', x, ySelo, leitura.invertida ? C.turquesa : C.violeta) + 6;
    // o tipo técnico da inversão (ex.: "interiorização") não aparece para o consulente: o texto já diz o recado
    return hCab + 8;
  }, 'cabecalho-pergunta');
  D.paragrafo(leitura.texto, { depois: 10 });
  const pares = paresDaPosicao(it, leitura.posicaoId);
  pares.forEach((p, i) => {
    const texto = `${p.rotulo || p.cartas.join(' + ')} (${p.cartas.join(' + ')}): ${p.texto}`;
    caixaDestaque(D, i === 0 ? 'Como esta carta conversa com as anteriores' : null, texto, cor, { tamanho: 10 });
  });
  D.espaco(10);
}

function ciclo(D, dados, rotulo, titulo, intro, ids, cor) {
  D.doc.addPage();
  tituloSecao(D, rotulo, titulo, null, cor);
  D.paragrafo(intro, { fonte: 'italico', tamanho: 13, lineGap: 2, depois: 14 });
  dados.interpretacao.leituras.forEach((l, i) => { if (ids.includes(l.posicaoId)) respostaPergunta(D, dados, l, i + 1); });
}

/** Resumo por área: saúde, trabalho, finanças, família e amor. */
function secaoAreas(D, it) {
  const areas = (it.resumo && it.resumo.areas) || null;
  if (!areas) return;
  D.doc.addPage();
  tituloSecao(D, 'Resumo do ano', `Como fica o seu ${it.transicao.anoNovo}`, 'Os pontos principais em cada área da vida', C.violeta);
  const cores = { saude: C.turquesa, trabalho: '#E39A00', financas: C.coral, familia: C.magenta, amor: C.violeta };
  ['saude', 'trabalho', 'financas', 'familia', 'amor'].forEach((k) => { if (areas[k]) caixaDestaque(D, areas[k].titulo, areas[k].texto, cores[k], { tamanho: 10.5 }); });
  const r = it.resumo;
  const itens = [['O que levar', r.levar], ['O que agradecer', r.agradecer], ['O que deixar para trás', r.deixarParaTras], ['Oportunidades', r.oportunidades], ['Onde focar', r.foco], ['Conselho', r.conselho]];
  caixaDestaque(D, 'Resumo da consulta', itens.map(([a, b]) => `${a}: ${b}`).join('\n'), C.ouro, { tamanho: 10 });
}

function secaoBanho(D, banho, rotulo, titulo, cor, semPele) {
  const d = D.doc;
  D.doc.addPage();
  tituloSecao(D, rotulo, titulo, banho.titulo && semAcento(banho.titulo) !== semAcento(titulo) ? banho.titulo : null, cor);
  caixaDestaque(D, 'Por que este banho é para você', banho.justificativa, cor);

  // ingredientes: cada linha é indivisível; a tabela inteira fica junta quando cabe em uma página
  const wImg = 40;
  const wNome = 130;
  const wQtd = 92;
  const wSig = D.largura - wImg - wNome - wQtd - 24;
  const sig = (ing) => `${ing.significado}${ing.substituicoes && ing.substituicoes.length ? `\nPode substituir por: ${ing.substituicoes.join(' ou ')}.` : ''}`;
  const linhas = banho.ingredientes.map((ing) => Math.max(wImg + 8, D.altura(sig(ing), 'texto', 9.5, { largura: wSig, lineGap: 2 }) + 12, D.altura(ing.nome, 'textoMedio', 10, { largura: wNome - 6, lineGap: 1 }) + 12));
  const total = linhas.reduce((a, b) => a + b, 0) + 26;
  if (total < D.limite - MARGEM.top) D.garantir(total + 20);
  D.bloco(22, (y) => {
    D.usar('textoForte', 8.8, cor);
    d.text('INGREDIENTES', MARGEM.left, y + 4, { characterSpacing: 0.6, lineBreak: false });
    D.usar('textoForte', 8, C.suave);
    d.text('QUANTIDADE', MARGEM.left + wImg + 12 + wNome, y + 5, { lineBreak: false });
    d.text('SIGNIFICADO SIMBÓLICO', MARGEM.left + wImg + 24 + wNome + wQtd, y + 5, { lineBreak: false });
    return 22;
  }, 'cabecalho-tabela');
  banho.ingredientes.forEach((ing, i) => {
    D.bloco(linhas[i], (y) => {
      if (i % 2 === 0) d.save().roundedRect(MARGEM.left - 4, y, D.largura + 8, linhas[i] - 2, 6).fillOpacity(0.05).fill(cor).restore();
      const cy = y + linhas[i] / 2 - 1;
      if (ing.imagem && fs.existsSync(ing.imagem)) {
        d.save().circle(MARGEM.left + wImg / 2, cy, wImg / 2).clip();
        d.image(ing.imagem, MARGEM.left, cy - wImg / 2, { cover: [wImg, wImg], align: 'center', valign: 'center' });
        d.restore();
        d.save().circle(MARGEM.left + wImg / 2, cy, wImg / 2).lineWidth(0.8).stroke(C.ouroClaro).restore();
      } else {
        I.iconeIngrediente(d, MARGEM.left + wImg / 2, cy, wImg / 2, ing.nome, ing.ilustracao);
      }
      D.usar('textoMedio', 10, C.texto);
      d.text(ing.nome, MARGEM.left + wImg + 10, y + 6, { width: wNome - 6, lineGap: 1 });
      D.usar('texto', 10, C.texto);
      d.text(ing.quantidade, MARGEM.left + wImg + 12 + wNome, y + 6, { width: wQtd - 6, lineGap: 1 });
      D.usar('texto', 9.5, C.texto);
      d.text(sig(ing), MARGEM.left + wImg + 24 + wNome + wQtd, y + 6, { width: wSig, lineGap: 2 });
      return linhas[i];
    }, 'ingrediente');
  });
  if (banho.agua) {
    D.bloco(22, (y) => {
      D.usar('textoMedio', 10, C.texto);
      d.text(`Água: ${banho.agua}`, MARGEM.left + wImg + 10, y + 5, { width: D.largura - wImg - 10, lineBreak: false });
      return 22;
    }, 'agua');
  }
  D.espaco(12);

  // modo de preparo numerado: a lista inteira fica junta quando cabe em uma página
  const wPasso = D.largura - 30;
  const hPassos = banho.preparo.map((p) => D.altura(p, 'texto', CORPO, { largura: wPasso, lineGap: 3 }) + 9);
  const hPreparo = hPassos.reduce((a, b) => a + b, 0) + 26;
  if (hPreparo < D.limite - MARGEM.top) D.garantir(hPreparo);
  D.bloco(24, (y) => { D.usar('textoForte', 8.8, cor); d.text('MODO DE PREPARO', MARGEM.left, y + 6, { characterSpacing: 0.6, lineBreak: false }); return 24; }, 'subtitulo');
  banho.preparo.forEach((p, i) => {
    D.bloco(hPassos[i], (y) => {
      d.save().circle(MARGEM.left + 10, y + 8, 10).fill(cor).restore();
      D.usar('textoForte', 9.5, '#FFFFFF');
      d.text(String(i + 1), MARGEM.left, y + 3.2, { width: 20, align: 'center', lineBreak: false });
      D.usar('texto', CORPO, C.texto);
      d.text(p, MARGEM.left + 30, y + 1, { width: wPasso, lineGap: 3 });
      return hPassos[i];
    }, 'passo');
  });
  D.espaco(8);

  const uso = Array.isArray(banho.uso) ? banho.uso.map((u, i) => `${i + 1}. ${u}`).join('\n') : banho.uso;
  caixaDestaque(D, 'Modo de utilização', uso, C.turquesa);
  caixaDestaque(D, 'Momento sugerido', banho.momento, C.solar === cor ? C.coral : '#E39A00');
  caixaDestaque(D, 'Mentalização', banho.mentalizacao, C.magenta, { fonte: 'italico', tamanho: 13 });
  caixaDestaque(D, 'Cuidados e contraindicações', banho.cuidados.map((c) => `• ${c}`).join('\n'), C.coral, { tamanho: 10 });
  if (semPele) {
    const passos = [...semPele.preparo, ...semPele.uso].map((t, i) => `${i + 1}. ${t}`).join('\n');
    caixaDestaque(D, `Sem contato com a pele: ${semPele.titulo}`, `Para quem tem alergia, está grávida, amamentando ou com a pele sensível. Você vai precisar de: ${semPele.ingredientes.map((g) => `${g.nome.toLowerCase()} (${g.quantidade})`).join(', ')}.\n${passos}\nMentalização: “${semPele.mentalizacao}”`, C.violeta, { tamanho: 9.5 });
  }
  if (banho.receita) {
    D.paragrafo(`${banho.receita.nomeBase} · receita ${banho.receita.id}, versão ${banho.receita.versao}${banho.tipo === 'alternativa-simbolica' ? ' · versão sem contato com a pele' : ''}`, { tamanho: 8, cor: C.suave, depois: 4 });
  }
}

function amostraCor(d, D, cor, x, y, w, h) {
  d.save().roundedRect(x, y, w, h, 8).fill(cor.hex).restore();
  d.save().roundedRect(x, y, w, h, 8).lineWidth(0.8).stroke('#FFFFFF').restore();
  d.save().roundedRect(x - 1, y - 1, w + 2, h + 2, 9).lineWidth(0.6).stroke(C.ouroClaro).restore();
}

function fichaCor(D, cor, rotulo, destaque = false) {
  const d = D.doc;
  const wAm = destaque ? 86 : 64;
  const x = MARGEM.left + wAm + 18;
  const wTx = D.largura - wAm - 18;
  const elemento = cor.elementoNome || NOME_ELEMENTO[semAcento(cor.elemento)] || cor.elemento;
  // formato completo do Módulo 07, com fallback para o contrato simples
  const blocos = cor.representa ? [
    ['Por que esta cor foi escolhida para você', cor.justificativa],
    ['Para que ela serve', `${cor.representa} ${cor.quando}`],
    ['Como usar', (cor.usos || []).join(' · ')],
  ] : [
    ['Significado', cor.significado],
    ['Por que esta cor é sua', cor.justificativa],
    ...(cor.usos && cor.usos.length ? [['Como usar', cor.usos.join(' · ')]] : []),
  ];
  const hNome = D.altura(cor.nome, 'titulo', destaque ? 19 : 16, { largura: wTx - 96, lineGap: 0 });
  const sub = [cor.papel || cor.tonalidade, cor.finalidadeNome ? `para ${cor.finalidadeNome}` : null].filter(Boolean).join(' · ');
  const hSub = sub ? D.altura(sub, 'texto', 9, { largura: wTx, lineGap: 1 }) + 4 : 0;
  // cabeçalho (amostra + nome) e o primeiro bloco ficam juntos; os demais blocos podem seguir na página seguinte
  const hPrimeiro = D.altura(blocos[0][1], 'texto', 10, { largura: wTx, lineGap: 2 }) + 16;
  D.garantir(Math.max(wAm + 20, (rotulo ? 12 : 0) + hNome + hSub + 10 + Math.min(hPrimeiro, 120)));
  D.bloco((rotulo ? 12 : 0) + hNome + hSub + 10 > wAm + 20 ? (rotulo ? 12 : 0) + hNome + hSub + 10 : wAm + 20, (y) => {
    amostraCor(d, D, cor, MARGEM.left, y + 2, wAm, wAm);
    D.usar('textoMedio', 8, C.suave);
    d.text(cor.hex.toUpperCase(), MARGEM.left, y + wAm + 6, { width: wAm, align: 'center', lineBreak: false });
    if (rotulo) { D.usar('textoForte', 8, C.magenta); d.text(rotulo.toUpperCase(), x, y, { characterSpacing: 0.6, lineBreak: false }); }
    D.usar('titulo', destaque ? 19 : 16, C.texto);
    d.text(cor.nome, x, y + (rotulo ? 11 : 0), { width: wTx - 96, lineGap: 0 });
    const yNome = d.y;
    selo(d, D, `Elemento ${elemento}`, MARGEM.left + D.largura - 92, y + (rotulo ? 13 : 2), C.turquesa);
    d.y = yNome;
    if (sub) { D.usar('texto', 9, C.suave); d.text(sub, x, yNome + 2, { width: wTx, lineGap: 1 }); }
    return Math.max(wAm + 20, d.y - y + 8);
  }, 'cor');
  blocos.forEach(([r, t]) => {
    if (!t) return;
    const h = D.altura(t, 'texto', 10, { largura: wTx, lineGap: 2 }) + 16;
    D.bloco(h, (y) => {
      D.usar('textoForte', 8, C.suave);
      d.text(r.toUpperCase(), x, y, { characterSpacing: 0.6, lineBreak: false });
      D.usar('texto', 10, C.texto);
      d.text(t, x, y + 11, { width: wTx, lineGap: 2 });
      return h;
    }, 'cor-texto');
  });
  D.espaco(12);
}

function secaoCores(D, cores) {
  const d = D.doc;
  // 8. cores da passagem
  d.addPage();
  tituloSecao(D, 'Cores para a passagem do ano', 'Suas cores de sorte para o novo ano', null, C.magenta);
  if (cores.calendario && cores.calendario.nota) caixaDestaque(D, 'Réveillon e calendário chinês', cores.calendario.nota, C.turquesa, { tamanho: 10 });
  fichaCor(D, cores.passagem.principal, 'Cor principal da passagem', true);
  cores.passagem.complementares.forEach((c, i) => fichaCor(D, c, `Cor complementar da virada${cores.passagem.complementares.length > 1 ? ` ${i + 1}` : ''}`));
  if (cores.passagem.complementam) caixaDestaque(D, 'Por que estas cores se complementam', cores.passagem.complementam, C.violeta, { tamanho: 10 });

  // 9. paleta pessoal anual
  d.addPage();
  tituloSecao(D, 'Suas cores de sorte', 'Sua paleta pessoal anual', null, C.violeta);
  const paleta = cores.paleta || [cores.predominante];
  const n = paleta.length;
  const gap = 12;
  const w = Math.min(78, (D.largura - gap * (n - 1)) / n);
  const total = w * n + gap * (n - 1);
  const hLeg = Math.max(...paleta.map((c) => D.altura(`${c.nome}\n${c.hex.toUpperCase()}\n${c.elementoNome || ''}\n${c.finalidadeNome || ''}\n${c.classificacao || ''}`, 'texto', 8, { largura: w + 12, lineGap: 0 })));
  D.bloco(w + hLeg + 22, (y) => {
    const x0 = MARGEM.left + (D.largura - total) / 2;
    paleta.forEach((c, i) => {
      const x = x0 + i * (w + gap);
      amostraCor(d, D, c, x, y, w, w);
      if (c.classificacao === 'principal') I.estrela(d, x + w - 8, y + 8, 5, C.solar);
      D.usar('textoMedio', 8.5, C.texto);
      d.text(c.nome, x - 6, y + w + 6, { width: w + 12, align: 'center', lineGap: 0 });
      D.usar('texto', 8, C.suave);
      d.text([c.hex.toUpperCase(), c.elementoNome, c.finalidadeNome, c.classificacao === 'principal' ? 'predominante' : c.classificacao].filter(Boolean).join('\n'), x - 6, d.y + 1, { width: w + 12, align: 'center', lineGap: 0 });
    });
    return w + hLeg + 22;
  }, 'paleta');
  paleta.forEach((c, i) => fichaCor(D, c, i === 0 ? 'Cor predominante do ano' : 'Cor complementar do ano', i === 0));
  if (cores.sugestoes && cores.sugestoes.length) caixaDestaque(D, 'Sugestões de utilização', cores.sugestoes.map((s) => `• ${s}`).join('\n'), C.turquesa, { tamanho: 10 });

  // 10. combinações por finalidade
  d.addPage();
  tituloSecao(D, 'Suas cores de sorte', 'Cores recomendadas por finalidade', null, C.coral);
  const conhecidas = todasAsCores(cores);
  cores.combinacoes.forEach((cb) => {
    const lista = (cb.cores || []).map((ref) => resolverCor(ref, conhecidas)).filter(Boolean);
    const wTx = D.largura - 120;
    const nomes = lista.map((c) => c.nome).join(' + ');
    const h = Math.max(48, D.altura(cb.finalidade, 'titulo', 15, { largura: wTx }) + D.altura(nomes, 'texto', 8.5, { largura: wTx }) + D.altura(cb.explicacao, 'texto', 10, { largura: wTx, lineGap: 2 }) + 16);
    D.bloco(h + 12, (y) => {
      lista.slice(0, 4).forEach((c, i) => amostraCor(d, D, c, MARGEM.left + (i % 2) * 52, y + Math.floor(i / 2) * 26, 46, 22));
      D.usar('titulo', 15, C.texto);
      d.text(cb.finalidade, MARGEM.left + 120, y, { width: wTx });
      D.usar('texto', 8.5, C.suave);
      d.text(nomes, MARGEM.left + 120, d.y + 1, { width: wTx });
      D.usar('texto', 10, C.texto);
      d.text(cb.explicacao, MARGEM.left + 120, d.y + 3, { width: wTx, lineGap: 2 });
      return Math.max(h, d.y - y + 4) + 12;
    }, 'combinacao');
  });
  if (cores.metodologia) D.paragrafo(`${cores.metodologia} As cores são correspondências culturais e simbólicas: não garantem sorte, dinheiro, proteção ou acontecimentos.`, { fonte: 'italico', tamanho: 10.5, cor: C.suave });
}

function pendente(D, numero, titulo, motivo) {
  D.doc.addPage();
  tituloSecao(D, numero, titulo, null, C.suave);
  caixaDestaque(D, 'Seção em preparação', motivo, C.suave);
}

function secaoFinal(D, dados) {
  const d = D.doc;
  const it = dados.interpretacao;
  d.addPage();
  // 11. palavra do ano
  tituloSecao(D, 'Para levar com você', `Sua palavra para ${it.transicao.anoNovo}`, null, '#E39A00');
  const hJust = D.altura(it.palavraDoAno.justificativa, 'texto', CORPO, { largura: D.largura - 60, lineGap: 3, align: 'center' });
  D.bloco(130 + hJust, (y) => {
    I.sol(d, MARGEM.left + D.largura / 2, y + 44, 22, { raios: 18 });
    D.usar('titulo', 40, C.violeta);
    d.text(it.palavraDoAno.palavra, MARGEM.left, y + 78, { width: D.largura, align: 'center', characterSpacing: 0.6 });
    D.usar('texto', CORPO, C.texto);
    d.text(it.palavraDoAno.justificativa, MARGEM.left + 30, d.y + 8, { width: D.largura - 60, align: 'center', lineGap: 3 });
    return d.y - y + 16;
  }, 'palavra');

  // 12. afirmação
  tituloSecao(D, 'Para levar com você', 'Sua afirmação', 'Para ler em voz alta na virada e sempre que precisar', C.magenta);
  const hAf = D.altura(`“${it.afirmacao}”`, 'italico', 17, { largura: D.largura - 70, lineGap: 3, align: 'center' });
  D.bloco(hAf + 50, (y) => {
    const g = d.linearGradient(MARGEM.left, y, MARGEM.left + D.largura, y + hAf + 40);
    g.stop(0, C.violeta, 0.12).stop(1, C.magenta, 0.12);
    d.save().roundedRect(MARGEM.left, y, D.largura, hAf + 40, 16).fill(g).restore();
    I.flor(d, MARGEM.left + 18, y + 18, 8, C.magenta);
    I.flor(d, MARGEM.left + D.largura - 18, y + hAf + 22, 8, C.violeta, 6, '#FFE6A6');
    D.usar('italico', 17, C.texto);
    d.text(`“${it.afirmacao}”`, MARGEM.left + 35, y + 20, { width: D.largura - 70, align: 'center', lineGap: 3 });
    return hAf + 50;
  }, 'afirmacao');

  // 13. conselho final
  tituloSecao(D, 'Para levar com você', 'Conselho final da Astrogilda', null, C.violeta);
  D.paragrafo(it.conselhoFinal, { tamanho: 11, lineGap: 3.5 });

  // 14. assinatura + responsabilidade (discreta)
  const resp = 'Tarô, numerologia, cores e rituais são práticas simbólicas de reflexão e autoconhecimento. Esta consulta mostra tendências e caminhos possíveis; não garante acontecimentos futuros, resultados financeiros, cura, proteção espiritual ou prosperidade. As decisões continuam nas suas mãos.';
  const hResp = D.altura(resp, 'texto', 8.5, { largura: D.largura - 40, lineGap: 1.5, align: 'center' });
  D.bloco(110 + hResp, (y) => {
    I.ramalhete(d, MARGEM.left + 40, y + 26, 0.8);
    I.ramalhete(d, MARGEM.left + D.largura - 40, y + 26, 0.8, true);
    D.usar('italico', 22, C.magenta);
    d.text('Com carinho, Astrogilda.', MARGEM.left, y + 14, { width: D.largura, align: 'center' });
    d.save().moveTo(MARGEM.left + 60, y + 66).lineTo(MARGEM.left + D.largura - 60, y + 66).lineWidth(0.5).stroke(C.ouroClaro).restore();
    D.usar('texto', 8.5, C.suave);
    d.text(resp, MARGEM.left + 20, y + 76, { width: D.largura - 40, align: 'center', lineGap: 1.5 });
    return 110 + hResp;
  }, 'assinatura');
}

function numerarPaginas(D, rodape) {
  const d = D.doc;
  const faixa = d.bufferedPageRange();
  for (let i = faixa.start + 1; i < faixa.start + faixa.count; i += 1) { // a capa não leva rodapé
    d.switchToPage(i);
    const margemOriginal = d.page.margins.bottom;
    d.page.margins.bottom = 0; // escrever no rodapé sem provocar página nova
    const y = d.page.height - 50;
    d.font('texto').fontSize(8).fillColor(C.suave);
    d.text(rodape, MARGEM.left, y, { width: D.largura * 0.62, lineBreak: false, ellipsis: true });
    d.text(`Página ${i + 1} de ${faixa.count}`, MARGEM.left + D.largura * 0.62, y, { width: D.largura * 0.38 - 24, align: 'right', lineBreak: false });
    d.page.margins.bottom = margemOriginal;
  }
  return faixa.count;
}

/**
 * @param {object} dados
 *   tiragem, interpretacao, consulente {nome, dataNascimento}, dataConsulta, titulo {principal, subtitulo},
 *   complementos {banhos, cores}, criadoEm (Date — fixa a data interna do PDF), idRelatorio
 * @returns {Promise<{ pdf: Buffer, paginas: number, diagnostico: object }>}
 */
function gerarRelatorioCompleto(dados) {
  let PDFDocument;
  try { PDFDocument = require('pdfkit'); } catch (e) {
    console.error('[pdf] pdfkit não carregou:', e.message, '| node', process.version);
    throw new Error(`O gerador de PDF não carregou no servidor (Node ${process.version}; é preciso Node 22). Detalhe: ${e.message}`);
  }
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4', margins: MARGEM, bufferPages: true, autoFirstPage: false,
      info: {
        Title: `${dados.titulo.principal} — ${dados.titulo.subtitulo}`, Author: 'Astrogilda — Tarô Itinerante',
        Subject: 'Consulta personalizada', CreationDate: dados.criadoEm, ModDate: dados.criadoEm,
      },
      lang: 'pt-BR', displayTitle: true,
    });
    Object.entries(FONTES).forEach(([nome, arq]) => doc.registerFont(nome, path.join(PASTA_FONTES, arq)));
    I.definirFonteForte('textoForte');
    const partes = [];
    doc.on('data', (p) => partes.push(p));
    doc.on('error', reject);
    const D = new Diagramador(doc);
    const it = dados.interpretacao;
    try {
      doc.addPage();
      D.tituloCabecalho = `${dados.titulo.principal}`;
      capa(D, dados);
      abertura(D, it);
      secaoMesa(D, dados);
      ciclo(D, dados, 'Perguntas 1 a 3', 'O ciclo que se encerra', it.alquimia.cicloAnterior, ['licao', 'gratidao', 'desapego'], C.coral);
      ciclo(D, dados, 'Perguntas 4 a 6', 'O ciclo que se inicia', it.alquimia.novoCiclo, ['oportunidades', 'foco', 'conselho'], C.turquesa);
      secaoAreas(D, it);
      const { banhos, cores } = dados.complementos || {};
      // seções 6 e 7
      if (banhos) {
        secaoBanho(D, banhos.limpeza, 'Seu ritual personalizado da virada', 'Banho de limpeza e renovação', C.turquesa, banhos.semPele && banhos.semPele.limpeza);
        secaoBanho(D, banhos.prosperidade, 'Seu ritual personalizado da virada', 'Banho de prosperidade e abertura de caminhos', '#E39A00', banhos.semPele && banhos.semPele.prosperidade);
      } else {
        pendente(D, 'Rituais', 'Seu ritual personalizado da virada', 'Os banhos personalizados serão gerados pelo Módulo 06. Esta seção aparece aqui assim que ele estiver instalado.');
      }
      // seções 8, 9 e 10
      if (cores) secaoCores(D, cores);
      else pendente(D, 'Cores', 'Suas cores de sorte para o novo ano', 'As cores da sorte serão geradas pelo Módulo 07. Esta seção aparece aqui assim que ele estiver instalado.');
      secaoFinal(D, dados);
      const paginas = numerarPaginas(D, `${dados.consulente.nome} · consulta de ${dados.dataConsulta}`);
      doc.flushPages();
      doc.on('end', () => resolve({
        pdf: Buffer.concat(partes), paginas,
        diagnostico: { caixas: D.caixas, menorFonte: D.menorFonte, pagina: { largura: 595.28, altura: 841.89 }, margens: MARGEM },
      }));
      doc.end();
    } catch (e) { reject(e); }
  });
}

module.exports = { gerarRelatorioCompleto, MARGEM, TAMANHO_MINIMO, CORPO };
