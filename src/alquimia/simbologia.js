'use strict';
/**
 * ASTROGILDA 2.0 — Módulo 03: vocabulário simbólico da alquimia interpretativa.
 *
 * - TEMAS: 2 a 4 temas arquetípicos por carta (base das relações temáticas entre cartas).
 * - OPOSTOS: temas em tensão (contradição).
 * - TRANSFORMACOES / RUPTURAS: passagens de um tema a outro quando a ordem das cartas importa.
 * - Dignidades elementais (tradição Golden Dawn): mesmo elemento reforça, amigos complementam,
 *   opostos se contradizem.
 * - TEMAS_DOS_NUMEROS: ponte com a numerologia do Módulo 01.
 */

const TEMAS = Object.freeze({
  'maior-00-louco': ['inicio', 'liberdade', 'movimento'],
  'maior-01-mago': ['acao', 'inicio', 'comunicacao', 'poder'],
  'maior-02-sacerdotisa': ['intuicao', 'introspeccao', 'espera', 'sabedoria'],
  'maior-03-imperatriz': ['abundancia', 'cuidado', 'expansao', 'harmonia'],
  'maior-04-imperador': ['estabilidade', 'poder', 'disciplina'],
  'maior-05-hierofante': ['tradicao', 'sabedoria', 'uniao'],
  'maior-06-enamorados': ['escolha', 'uniao', 'harmonia'],
  'maior-07-carro': ['vitoria', 'movimento', 'acao', 'disciplina'],
  'maior-08-forca': ['poder', 'disciplina', 'cura'],
  'maior-09-eremita': ['introspeccao', 'sabedoria', 'espera', 'separacao'],
  'maior-10-roda': ['transformacao', 'movimento', 'sorte'],
  'maior-11-justica': ['clareza', 'escolha', 'estabilidade'],
  'maior-12-enforcado': ['espera', 'transformacao', 'introspeccao'],
  'maior-13-morte': ['encerramento', 'transformacao'],
  'maior-14-temperanca': ['harmonia', 'cura', 'disciplina'],
  'maior-15-diabo': ['apego', 'poder', 'ilusao'],
  'maior-16-torre': ['ruptura', 'clareza', 'liberdade'],
  'maior-17-estrela': ['esperanca', 'cura', 'harmonia'],
  'maior-18-lua': ['ilusao', 'intuicao', 'medo'],
  'maior-19-sol': ['celebracao', 'clareza', 'vitoria', 'abundancia'],
  'maior-20-julgamento': ['transformacao', 'clareza', 'encerramento'],
  'maior-21-mundo': ['encerramento', 'vitoria', 'celebracao', 'expansao'],

  'copas-01-as': ['inicio', 'uniao', 'cura'],
  'copas-02-dois': ['uniao', 'harmonia'],
  'copas-03-tres': ['celebracao', 'uniao'],
  'copas-04-quatro': ['espera', 'introspeccao'],
  'copas-05-cinco': ['perda', 'apego'],
  'copas-06-seis': ['cura', 'tradicao'],
  'copas-07-sete': ['ilusao', 'escolha'],
  'copas-08-oito': ['separacao', 'encerramento', 'movimento'],
  'copas-09-nove': ['abundancia', 'celebracao'],
  'copas-10-dez': ['harmonia', 'uniao', 'celebracao'],
  'copas-11-valete': ['inicio', 'comunicacao', 'intuicao'],
  'copas-12-cavaleiro': ['movimento', 'uniao', 'comunicacao'],
  'copas-13-rainha': ['cuidado', 'intuicao'],
  'copas-14-rei': ['estabilidade', 'cuidado', 'sabedoria'],

  'ouros-01-as': ['inicio', 'abundancia'],
  'ouros-02-dois': ['movimento', 'escolha'],
  'ouros-03-tres': ['uniao', 'disciplina'],
  'ouros-04-quatro': ['apego', 'estabilidade'],
  'ouros-05-cinco': ['escassez', 'perda', 'medo'],
  'ouros-06-seis': ['abundancia', 'harmonia', 'cuidado'],
  'ouros-07-sete': ['espera', 'disciplina'],
  'ouros-08-oito': ['disciplina', 'acao'],
  'ouros-09-nove': ['abundancia', 'liberdade', 'vitoria'],
  'ouros-10-dez': ['abundancia', 'estabilidade', 'tradicao'],
  'ouros-11-valete': ['inicio', 'disciplina'],
  'ouros-12-cavaleiro': ['disciplina', 'estabilidade', 'espera'],
  'ouros-13-rainha': ['cuidado', 'abundancia'],
  'ouros-14-rei': ['abundancia', 'poder', 'estabilidade'],

  'espadas-01-as': ['clareza', 'inicio', 'comunicacao'],
  'espadas-02-dois': ['escolha', 'espera'],
  'espadas-03-tres': ['perda', 'separacao'],
  'espadas-04-quatro': ['espera', 'cura', 'introspeccao'],
  'espadas-05-cinco': ['conflito', 'perda'],
  'espadas-06-seis': ['movimento', 'cura'],
  'espadas-07-sete': ['ilusao', 'conflito'],
  'espadas-08-oito': ['medo', 'espera'],
  'espadas-09-nove': ['medo', 'sobrecarga'],
  'espadas-10-dez': ['encerramento', 'perda', 'ruptura'],
  'espadas-11-valete': ['comunicacao', 'clareza'],
  'espadas-12-cavaleiro': ['acao', 'conflito', 'movimento'],
  'espadas-13-rainha': ['clareza', 'liberdade'],
  'espadas-14-rei': ['clareza', 'poder', 'disciplina'],

  'paus-01-as': ['inicio', 'acao'],
  'paus-02-dois': ['escolha', 'expansao'],
  'paus-03-tres': ['expansao', 'espera'],
  'paus-04-quatro': ['celebracao', 'estabilidade', 'uniao'],
  'paus-05-cinco': ['conflito'],
  'paus-06-seis': ['vitoria', 'celebracao'],
  'paus-07-sete': ['conflito', 'disciplina'],
  'paus-08-oito': ['movimento', 'comunicacao', 'acao'],
  'paus-09-nove': ['sobrecarga', 'disciplina'],
  'paus-10-dez': ['sobrecarga'],
  'paus-11-valete': ['inicio', 'comunicacao', 'liberdade'],
  'paus-12-cavaleiro': ['movimento', 'acao', 'liberdade'],
  'paus-13-rainha': ['poder', 'comunicacao'],
  'paus-14-rei': ['poder', 'expansao', 'acao'],
});

/** Como cada tema é dito no texto. */
const TEMA_TEXTO = Object.freeze({
  inicio: 'começo', encerramento: 'encerramento', transformacao: 'transformação', ruptura: 'ruptura',
  estabilidade: 'estabilidade', movimento: 'movimento', espera: 'espera', uniao: 'união', separacao: 'afastamento',
  conflito: 'conflito', harmonia: 'harmonia', abundancia: 'abundância', escassez: 'escassez', clareza: 'clareza',
  ilusao: 'ilusão', introspeccao: 'introspecção', expansao: 'expansão', celebracao: 'celebração', perda: 'perda',
  cura: 'cura', esperanca: 'esperança', poder: 'poder pessoal', disciplina: 'disciplina', liberdade: 'liberdade',
  apego: 'apego', escolha: 'escolha', intuicao: 'intuição', acao: 'ação', comunicacao: 'comunicação',
  cuidado: 'cuidado', sobrecarga: 'sobrecarga', vitoria: 'conquista', medo: 'medo', sabedoria: 'sabedoria',
  tradicao: 'tradição', sorte: 'virada de sorte',
});

const NEGATIVOS = new Set(['ruptura', 'perda', 'conflito', 'escassez', 'medo', 'ilusao', 'sobrecarga', 'separacao', 'apego']);
const POSITIVOS = new Set(['celebracao', 'abundancia', 'vitoria', 'harmonia', 'esperanca', 'uniao', 'cura', 'sorte', 'expansao']);

/** Pares de temas em tensão. */
const OPOSTOS = Object.freeze([
  ['estabilidade', 'ruptura'], ['estabilidade', 'movimento'], ['movimento', 'espera'], ['acao', 'espera'],
  ['clareza', 'ilusao'], ['abundancia', 'escassez'], ['uniao', 'separacao'], ['harmonia', 'conflito'],
  ['liberdade', 'apego'], ['esperanca', 'medo'], ['celebracao', 'perda'], ['vitoria', 'perda'],
  ['expansao', 'introspeccao'],
]);

/** Passagens que resolvem/transformam (tema da carta anterior → tema da posterior). */
const TRANSFORMACOES = Object.freeze([
  ['ruptura', 'esperanca'], ['ruptura', 'cura'], ['ruptura', 'clareza'], ['perda', 'cura'], ['perda', 'esperanca'],
  ['conflito', 'harmonia'], ['conflito', 'uniao'], ['espera', 'movimento'], ['espera', 'acao'], ['ilusao', 'clareza'],
  ['escassez', 'abundancia'], ['encerramento', 'inicio'], ['medo', 'esperanca'], ['medo', 'clareza'],
  ['sobrecarga', 'liberdade'], ['sobrecarga', 'cura'], ['separacao', 'uniao'], ['separacao', 'cura'], ['apego', 'liberdade'],
  ['introspeccao', 'acao'], ['escolha', 'acao'],
]);

/** Passagens que rompem um estado anterior. */
const RUPTURAS = Object.freeze([
  ['estabilidade', 'ruptura'], ['uniao', 'separacao'], ['abundancia', 'escassez'], ['abundancia', 'perda'],
  ['harmonia', 'conflito'], ['celebracao', 'perda'], ['esperanca', 'medo'], ['clareza', 'ilusao'],
]);

/** Elemento associado (Maiores: signo ou planeta, pela tradição Golden Dawn). */
const ELEMENTO_PLANETA = Object.freeze({
  'maior-01-mago': 'Ar', 'maior-02-sacerdotisa': 'Água', 'maior-03-imperatriz': 'Terra',
  'maior-10-roda': 'Fogo', 'maior-16-torre': 'Fogo', 'maior-19-sol': 'Fogo',
});

function elementoDe(carta) {
  return carta.elemento || ELEMENTO_PLANETA[carta.id] || null;
}

const AMIGOS = [['Fogo', 'Ar'], ['Água', 'Terra']];
const INIMIGOS = [['Fogo', 'Água'], ['Ar', 'Terra']];

function parEm(lista, a, b) {
  return lista.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

/** 'reforco' | 'complementacao' | 'contradicao' | null */
function dignidadeElemental(a, b) {
  if (!a || !b) return null;
  if (a === b) return 'reforco';
  if (parEm(AMIGOS, a, b)) return 'complementacao';
  if (parEm(INIMIGOS, a, b)) return 'contradicao';
  return null;
}

/** Ponte com a numerologia: temas associados a cada número do Módulo 01. */
const TEMAS_DOS_NUMEROS = Object.freeze({
  1: ['inicio', 'acao', 'liberdade', 'poder'],
  2: ['uniao', 'espera', 'harmonia', 'escolha'],
  3: ['comunicacao', 'celebracao', 'expansao'],
  4: ['estabilidade', 'disciplina'],
  5: ['movimento', 'transformacao', 'liberdade'],
  6: ['cuidado', 'harmonia', 'uniao', 'escolha'],
  7: ['introspeccao', 'sabedoria', 'intuicao', 'espera'],
  8: ['poder', 'abundancia', 'disciplina', 'vitoria'],
  9: ['encerramento', 'sabedoria', 'cura'],
  11: ['intuicao', 'esperanca', 'clareza'],
  22: ['estabilidade', 'expansao', 'poder'],
  33: ['cuidado', 'cura', 'sabedoria'],
});

function temasDe(cartaId) {
  return TEMAS[cartaId] || [];
}

/** Carga simbólica: positiva (luminosa), negativa (desafiadora) ou neutra. */
function carga(cartaId) {
  const t = temasDe(cartaId);
  return t.filter((x) => POSITIVOS.has(x)).length - t.filter((x) => NEGATIVOS.has(x)).length;
}

function temasOpostos(ta, tb) {
  const pares = [];
  OPOSTOS.forEach(([x, y]) => {
    if (ta.includes(x) && tb.includes(y)) pares.push([x, y]);
    else if (ta.includes(y) && tb.includes(x)) pares.push([y, x]);
  });
  return pares;
}

function passagens(lista, ta, tb) {
  return lista.filter(([x, y]) => ta.includes(x) && tb.includes(y));
}

/**
 * Núcleo curto da carta para uso no meio de frases: o trecho antes dos dois-pontos do
 * significado fundamental ("O salto de fé", "Clareza mental"...), em minúscula inicial.
 */
const NUCLEO_AJUSTADO = Object.freeze({
  'maior-04-imperador': 'ordem e autoridade', 'maior-05-hierofante': 'ensino e tradição',
  'maior-15-diabo': 'apegos e desejos que prendem', 'ouros-03-tres': 'competência reconhecida em equipe',
  'ouros-06-seis': 'generosidade e troca justa', 'ouros-09-nove': 'autonomia conquistada',
  'ouros-11-valete': 'aprendizado prático', 'espadas-12-cavaleiro': 'ação rápida e impulsiva',
  'espadas-13-rainha': 'clareza independente', 'espadas-14-rei': 'autoridade intelectual',
  'paus-13-rainha': 'confiança magnética', 'paus-14-rei': 'liderança visionária',
  'maior-18-lua': 'intuição e ilusão', 'maior-21-mundo': 'realização e conclusão',
});

function essencia(carta) {
  if (NUCLEO_AJUSTADO[carta.id]) return NUCLEO_AJUSTADO[carta.id];
  const f = carta.ficha.fundamental;
  const corte = f.indexOf(':');
  let t = corte > 0 && corte < 70 ? f.slice(0, corte) : f.split(/[.;,]/)[0];
  t = t.trim();
  if (!/^(O|A|Os|As) [A-ZÁÉÍÓÚ]/.test(t)) t = t.charAt(0).toLowerCase() + t.slice(1);
  return t;
}

/** Contrações com nomes de Arcanos Maiores: "de A Estrela" → "da Estrela", "em O Mago" → "no Mago". */
function contrair(texto) {
  const mapa = { de: { A: 'da', O: 'do', As: 'das', Os: 'dos' }, em: { A: 'na', O: 'no', As: 'nas', Os: 'nos' }, por: { A: 'pela', O: 'pelo', As: 'pelas', Os: 'pelos' } };
  return String(texto).replace(/\b([Dd]e|[Ee]m|[Pp]or) (A|O|As|Os) (?=[A-ZÁÉÍÓÚ])/g, (m, prep, art) => {
    const c = mapa[prep.toLowerCase()][art];
    return `${prep[0] === prep[0].toUpperCase() ? c.charAt(0).toUpperCase() + c.slice(1) : c} `;
  });
}

module.exports = {
  contrair,
  TEMAS,
  TEMA_TEXTO,
  NEGATIVOS,
  POSITIVOS,
  OPOSTOS,
  TRANSFORMACOES,
  RUPTURAS,
  TEMAS_DOS_NUMEROS,
  elementoDe,
  dignidadeElemental,
  temasDe,
  carga,
  temasOpostos,
  passagens,
  essencia,
};
