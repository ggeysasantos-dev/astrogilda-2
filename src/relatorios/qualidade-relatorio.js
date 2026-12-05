'use strict';
/**
 * Controle de qualidade do relatório (seção 16). Nada é entregue se alguma checagem falhar.
 *
 *   verificarDados → nome e data, correspondência e orientação das cartas, integridade das seis
 *                    respostas, receitas, cores e justificativas.
 *   verificarPDF   → legibilidade (fonte mínima), qualidade visual (imagens das cartas presentes),
 *                    ausência de cortes e sobreposições, integridade do arquivo.
 */

const fs = require('fs');
const path = require('path');
const numerologia = require('../numerologia');
const tiragens = require('../tarot/tiragens');
const { PASTA_IMAGENS } = require('../tarot/baralho');
const { obterMesa } = require('../tarot/mesas');
const { validarBanhos, validarCores } = require('./complementos');

function verificarDados({ tiragem, interpretacao: it, consulente, complementos, exigirComplementos = true }) {
  const erros = [];
  const pendentes = [];

  // 1. nome e data de nascimento — e se pertencem a ESTA consulta (os números precisam bater)
  const v = numerologia.validarConsulente(consulente || {});
  if (!v.ok) erros.push(...v.erros.map((e) => `identificação: ${e.mensagem}`));
  else if (it && it.numerologiaDados) {
    try {
      const perfil = numerologia.calcularPerfil(consulente, { modalidade: tiragem.modalidade, agora: new Date(tiragem.criadoEm) });
      const I = perfil.indicadores;
      const nd = it.numerologiaDados;
      const confere = I.caminhoDeVida.valor === nd.caminhoDeVida && I.expressao.valor === nd.expressao && I.alma.valor === nd.alma
        && (!I.anoPessoalPeriodo || I.anoPessoalPeriodo.valor === nd.novoAnoPessoal)
        && (!I.anoPessoalEncerramento || I.anoPessoalEncerramento.valor === nd.anoPessoalQueSeEncerra);
      if (!confere) erros.push('identificação: o nome ou a data informados não conferem com os números desta consulta');
    } catch (e) { erros.push(`identificação: ${e.message}`); }
  }

  // 2. cartas: registro íntegro, correspondência e orientação
  const conf = tiragens.verificarTiragem(tiragem);
  if (!conf.ok) erros.push(...conf.erros.map((e) => `registro: ${e}`));
  tiragem.cartas.forEach((c) => {
    if (!fs.existsSync(path.join(PASTA_IMAGENS, path.basename(c.imagem)))) erros.push(`imagem da carta ausente: ${c.nome}`);
  });

  // 3. seis respostas íntegras, na ordem, com as perguntas originais
  if (!it) return { erros: [...erros, 'a consulta ainda não foi interpretada'], pendentes };
  const mesa = obterMesa(tiragem.mesaId) || { posicoes: tiragem.cartas.map((c) => ({ id: c.posicaoId, pergunta: c.pergunta })) };
  const leituras = it.leituras || [];
  if (leituras.length !== mesa.posicoes.length) erros.push(`respostas: esperadas ${mesa.posicoes.length}, encontradas ${leituras.length}`);
  mesa.posicoes.forEach((p, i) => {
    const l = leituras[i];
    const c = tiragem.cartas.find((x) => x.posicaoId === p.id);
    if (!l) return;
    if (l.posicaoId !== p.id) erros.push(`respostas fora de ordem na posição ${i + 1}`);
    if (p.pergunta && l.pergunta !== p.pergunta) erros.push(`a pergunta ${i + 1} não é a original`);
    if (!c || l.cartaId !== c.cartaId) erros.push(`a resposta ${i + 1} não corresponde à carta sorteada`);
    if (c && Boolean(l.invertida) !== Boolean(c.invertida)) erros.push(`a orientação da carta ${i + 1} (${c.nome}) não confere com o sorteio`);
    if (!l.texto || l.texto.trim().length < 300) erros.push(`a resposta ${i + 1} está incompleta`);
  });
  if (!it.palavraDoAno || !it.palavraDoAno.palavra || !it.palavraDoAno.justificativa) erros.push('palavra do ano ausente');
  if (!it.afirmacao) erros.push('afirmação personalizada ausente (consulta interpretada antes do Módulo 05)');
  if (!it.conselhoFinal) erros.push('conselho final ausente (consulta interpretada antes do Módulo 05)');

  // 4. receitas e cores (Módulos 06 e 07)
  const c = complementos || {};
  const eb = validarBanhos(c.banhos);
  const ec = validarCores(c.cores);
  if (!c.banhos) pendentes.push(...eb); else erros.push(...eb);
  if (c.banhos && c.banhos.provisorio) pendentes.push('banhos provisórios: há receitas ainda não aprovadas no catálogo (Módulo 06)');
  if (!c.cores) pendentes.push(...ec); else erros.push(...ec);
  if (exigirComplementos) erros.push(...pendentes);
  return { erros, pendentes };
}

function verificarPDF(pdf, diag, { tamanhoMinimo = 8 } = {}) {
  const erros = [];
  if (!Buffer.isBuffer(pdf) || pdf.length < 1000) return ['arquivo PDF vazio'];
  if (pdf.subarray(0, 5).toString() !== '%PDF-') erros.push('o arquivo não começa como PDF');
  if (!pdf.subarray(-32).toString().includes('%%EOF')) erros.push('o arquivo PDF está truncado');
  if (diag.menorFonte < tamanhoMinimo) erros.push(`texto pequeno demais para leitura (${diag.menorFonte}pt)`);

  const { largura, altura } = diag.pagina;
  const M = diag.margens;
  const tolerancia = 2;
  const porPagina = new Map();
  diag.caixas.forEach((b) => {
    if (b.pagina > 0) { // a capa tem composição livre
      if (b.x < M.left - 12 - tolerancia || b.x + b.w > largura - M.right + 12 + tolerancia) erros.push(`elemento "${b.tipo}" ultrapassa a margem lateral (página ${b.pagina + 1})`);
      if (b.y < M.top - tolerancia || b.y + b.h > altura - M.bottom + 6) erros.push(`elemento "${b.tipo}" cortado no pé ou no topo da página ${b.pagina + 1}`);
    }
    if (['carta-mesa', 'carta'].includes(b.tipo)) return; // ficam dentro do próprio bloco
    if (!porPagina.has(b.pagina)) porPagina.set(b.pagina, []);
    porPagina.get(b.pagina).push(b);
  });
  porPagina.forEach((lista, pagina) => {
    for (let i = 0; i < lista.length; i += 1) {
      for (let j = i + 1; j < lista.length; j += 1) {
        const a = lista[i];
        const b = lista[j];
        const sobreY = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        const sobreX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        if (sobreY > 1.5 && sobreX > 1.5) erros.push(`sobreposição entre "${a.tipo}" e "${b.tipo}" na página ${pagina + 1}`);
      }
    }
  });
  return [...new Set(erros)];
}

module.exports = { verificarDados, verificarPDF };
