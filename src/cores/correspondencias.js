'use strict';
/**
 * Módulo 07 — Correspondências adotadas pela Astrogilda (metodologia própria, inspirada na numerologia
 * pitagórica, no tarô Rider-Waite-Smith e nos cinco elementos usados no Feng Shui).
 *
 * Princípio: o tarô NÃO é convertido diretamente (Paus=Fogo etc.) para os cinco elementos chineses.
 * A ponte é feita pelos TEMAS interpretativos que as duas tradições compartilham (crescimento,
 * estrutura, clareza, fluidez...), com o vocabulário de temas do Módulo 03.
 */

const { NUMEROS } = require('../numerologia/banco/numeros');
const { CARTAS } = require('../tarot/baralho');
const S = require('../alquimia/simbologia');

const VERSAO_METODOLOGIA = 'astrogilda-cores-1.0.0';

const FINALIDADES = Object.freeze({
  prosperidade: 'prosperidade financeira', estabilidade: 'estabilidade', 'crescimento-profissional': 'crescimento profissional',
  empreendedorismo: 'empreendedorismo', reconhecimento: 'reconhecimento', amor: 'amor', relacionamentos: 'relacionamentos',
  autoconfianca: 'autoconfiança', equilibrio: 'equilíbrio emocional', criatividade: 'criatividade', organizacao: 'organização',
  sabedoria: 'sabedoria', 'novas-oportunidades': 'novas oportunidades',
});

/** Tema → elemento que o representa (temas de natureza neutra ou favorável). */
const TEMA_ELEMENTO = Object.freeze({
  inicio: { madeira: 0.6, fogo: 0.4 }, acao: { fogo: 1 }, liberdade: { agua: 0.5, madeira: 0.5 }, poder: { fogo: 0.6, metal: 0.4 },
  uniao: { fogo: 0.5, terra: 0.5 }, espera: { agua: 0.6, terra: 0.4 }, harmonia: { agua: 0.4, terra: 0.3, madeira: 0.3 },
  escolha: { metal: 1 }, comunicacao: { fogo: 0.6, agua: 0.4 }, celebracao: { fogo: 1 }, expansao: { madeira: 1 },
  estabilidade: { terra: 1 }, disciplina: { metal: 0.6, terra: 0.4 }, movimento: { agua: 0.5, madeira: 0.5 },
  transformacao: { madeira: 0.5, fogo: 0.5 }, introspeccao: { agua: 1 }, sabedoria: { agua: 0.7, metal: 0.3 }, intuicao: { agua: 1 },
  abundancia: { terra: 0.6, metal: 0.4 }, vitoria: { fogo: 0.5, metal: 0.5 }, encerramento: { metal: 0.6, agua: 0.4 },
  cura: { madeira: 0.6, agua: 0.4 }, esperanca: { madeira: 0.7, agua: 0.3 }, clareza: { metal: 1 }, cuidado: { terra: 0.6, fogo: 0.4 },
  tradicao: { terra: 1 }, sorte: { madeira: 0.5, fogo: 0.5 },
});
/** Tema desafiador → elemento que simbolicamente ajuda a atravessá-lo (nunca "cor do problema"). */
const TEMA_REMEDIO = Object.freeze({
  apego: { agua: 1 }, sobrecarga: { metal: 0.5, agua: 0.5 }, escassez: { terra: 0.6, madeira: 0.4 }, medo: { fogo: 0.6, terra: 0.4 },
  conflito: { agua: 0.6, terra: 0.4 }, ilusao: { metal: 1 }, perda: { terra: 0.5, madeira: 0.5 }, ruptura: { madeira: 0.6, terra: 0.4 },
  separacao: { terra: 0.5, fogo: 0.5 },
});
const TEXTO_REMEDIO = { apego: 'fluidez para soltar', sobrecarga: 'organização e leveza', escassez: 'sustentação e crescimento', medo: 'coragem e segurança', conflito: 'serenidade e base firme', ilusao: 'clareza', perda: 'sustentação e renovação', ruptura: 'renovação e chão firme', separacao: 'acolhimento e calor' };

/** Tema → finalidades. */
const TEMA_FINALIDADE = Object.freeze({
  abundancia: ['prosperidade'], escassez: ['prosperidade', 'organizacao'], estabilidade: ['estabilidade'], tradicao: ['estabilidade'],
  disciplina: ['organizacao', 'crescimento-profissional'], acao: ['empreendedorismo'], inicio: ['novas-oportunidades', 'empreendedorismo'],
  vitoria: ['reconhecimento'], celebracao: ['reconhecimento', 'relacionamentos'], poder: ['autoconfianca', 'reconhecimento'],
  medo: ['autoconfianca'], uniao: ['amor', 'relacionamentos'], cuidado: ['relacionamentos', 'amor'], harmonia: ['equilibrio', 'relacionamentos'],
  conflito: ['equilibrio'], sobrecarga: ['equilibrio', 'organizacao'], comunicacao: ['criatividade', 'relacionamentos'],
  expansao: ['novas-oportunidades', 'crescimento-profissional'], sorte: ['novas-oportunidades'], movimento: ['novas-oportunidades'],
  intuicao: ['sabedoria'], introspeccao: ['sabedoria'], sabedoria: ['sabedoria'], clareza: ['sabedoria', 'organizacao'], escolha: ['sabedoria', 'organizacao'],
  esperanca: ['novas-oportunidades', 'equilibrio'], cura: ['equilibrio'], transformacao: ['novas-oportunidades', 'criatividade'],
  liberdade: ['autoconfianca', 'criatividade'], espera: ['equilibrio'], ilusao: ['sabedoria'], perda: ['equilibrio'], ruptura: ['novas-oportunidades'],
  separacao: ['equilibrio'], apego: ['equilibrio'], encerramento: ['equilibrio'],
});
const NAIPE_FINALIDADE = { ouros: ['prosperidade', 'crescimento-profissional'], paus: ['empreendedorismo', 'criatividade'], copas: ['amor', 'relacionamentos'], espadas: ['sabedoria', 'organizacao'] };

/** Números 1–9 e mestres 11, 22, 33: elementos, cores e finalidades adotados. */
const NUMEROS_CORES = Object.freeze({
  1: { elementos: { fogo: 0.7, madeira: 0.3 }, cores: ['vermelho-rubi', 'laranja-solar'], finalidades: ['autoconfianca', 'empreendedorismo'], justificativa: 'o 1 é o número da iniciativa e da liderança, a energia que o Fogo representa' },
  2: { elementos: { agua: 0.6, terra: 0.4 }, cores: ['azul-ceu', 'bege'], finalidades: ['relacionamentos', 'equilibrio'], justificativa: 'o 2 fala de cooperação, escuta e sensibilidade: a fluidez da Água e o acolhimento da Terra' },
  3: { elementos: { fogo: 0.6, madeira: 0.4 }, cores: ['laranja-solar', 'verde-folha'], finalidades: ['criatividade', 'relacionamentos'], justificativa: 'o 3 é expressão, alegria e criação, que pedem o calor do Fogo e o crescimento da Madeira' },
  4: { elementos: { terra: 0.8, metal: 0.2 }, cores: ['terracota', 'marrom', 'ocre'], finalidades: ['organizacao', 'estabilidade'], justificativa: 'o 4 é estrutura, método e construção, a natureza da Terra' },
  5: { elementos: { agua: 0.5, madeira: 0.5 }, cores: ['azul-royal', 'verde-jade'], finalidades: ['novas-oportunidades', 'criatividade'], justificativa: 'o 5 é movimento, adaptação e liberdade, como a Água que flui e a Madeira que cresce' },
  6: { elementos: { fogo: 0.5, terra: 0.5 }, cores: ['rosa', 'coral', 'amarelo-dourado'], finalidades: ['amor', 'relacionamentos'], justificativa: 'o 6 é cuidado, afeto e lar: o calor do Fogo com a sustentação da Terra' },
  7: { elementos: { agua: 0.6, metal: 0.4 }, cores: ['azul-marinho', 'prata'], finalidades: ['sabedoria', 'equilibrio'], justificativa: 'o 7 é reflexão, estudo e profundidade, qualidades da Água e do discernimento do Metal' },
  8: { elementos: { metal: 0.5, terra: 0.5 }, cores: ['dourado-metalico', 'amarelo-dourado'], finalidades: ['prosperidade', 'crescimento-profissional', 'reconhecimento'], justificativa: 'o 8 é realização, gestão e valorização: o Metal que dá valor e a Terra que sustenta' },
  9: { elementos: { fogo: 0.5, agua: 0.5 }, cores: ['roxo', 'azul-ceu'], finalidades: ['sabedoria', 'equilibrio'], justificativa: 'o 9 é compaixão, visão ampla e encerramento, entre o Fogo que ilumina e a Água que acolhe' },
  11: { elementos: { metal: 0.5, agua: 0.5 }, cores: ['prata', 'branco', 'azul-ceu'], finalidades: ['sabedoria', 'equilibrio'], justificativa: 'o 11 é intuição e inspiração, que pedem a clareza do Metal e a sensibilidade da Água' },
  22: { elementos: { terra: 0.6, metal: 0.4 }, cores: ['marrom', 'dourado-metalico'], finalidades: ['empreendedorismo', 'estabilidade', 'crescimento-profissional'], justificativa: 'o 22 é construção em grande escala: a base da Terra e a precisão do Metal' },
  33: { elementos: { fogo: 0.5, madeira: 0.5 }, cores: ['rosa', 'verde-jade'], finalidades: ['amor', 'equilibrio'], justificativa: 'o 33 é o cuidado que inspira e cura, entre o afeto do Fogo e a renovação da Madeira' },
});
/** Desafio numerológico → o que ajuda a desenvolvê-lo (o 0 é o desafio da escolha). */
const DESAFIO_ELEMENTO = { 0: { metal: 1 }, 1: { fogo: 1 }, 2: { agua: 0.6, terra: 0.4 }, 3: { fogo: 0.6, madeira: 0.4 }, 4: { terra: 1 }, 5: { terra: 0.5, metal: 0.5 }, 6: { fogo: 0.5, terra: 0.5 }, 7: { agua: 1 }, 8: { metal: 0.6, terra: 0.4 } };

/** Banco dos números com os campos da especificação (seção 8). */
function fichaNumero(n) {
  const b = NUMEROS[n] || NUMEROS[String(n).split('').reduce((a, d) => a + Number(d), 0)];
  const c = NUMEROS_CORES[n] || NUMEROS_CORES[String(n).split('').reduce((a, d) => a + Number(d), 0)];
  return {
    numero: n, arquetipo: b.arquetipo, caracteristicas: b.caracteristicas, potencialidades: b.potencialidades, desafios: b.desafios,
    temasDeDesenvolvimento: b.aprendizados, correspondenciasCromaticas: c.cores, elementos: c.elementos, finalidades: c.finalidades,
    justificativa: c.justificativa, referencia: 'Numerologia pitagórica (Módulo 01) + correspondências cromáticas próprias da Astrogilda.',
  };
}

/** Banco do tarô (seção 9): derivado das fichas do Módulo 02 e dos temas do Módulo 03. */
function fichaCarta(cartaId) {
  const c = CARTAS.find((x) => x.id === cartaId);
  const temas = S.temasDe(cartaId);
  const elementos = {};
  temas.forEach((t) => Object.entries(TEMA_ELEMENTO[t] || TEMA_REMEDIO[t] || {}).forEach(([e, v]) => { elementos[e] = (elementos[e] || 0) + v; }));
  return {
    id: c.id, nome: c.nome, arcano: c.arcano, naipe: c.naipe || null, arquetipo: c.ficha.arquetipo,
    elementoTradicional: c.elemento, significadoNormal: c.ficha.normal, significadoInvertido: c.ficha.invertida,
    potencialidades: c.ficha.oportunidades, desafios: c.ficha.bloqueios, temas,
    correspondenciaCromatica: { viaTemas: elementos, observacao: 'Elementos chineses obtidos pelos temas interpretativos, sem converter o elemento tradicional do tarô.' },
  };
}

module.exports = {
  VERSAO_METODOLOGIA, FINALIDADES, TEMA_ELEMENTO, TEMA_REMEDIO, TEXTO_REMEDIO, TEMA_FINALIDADE, NAIPE_FINALIDADE,
  NUMEROS_CORES, DESAFIO_ELEMENTO, fichaNumero, fichaCarta,
};
