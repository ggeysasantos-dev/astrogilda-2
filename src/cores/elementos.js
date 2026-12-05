'use strict';
/**
 * Módulo 07 — Cinco elementos (Wu Xing) e banco de cores.
 *
 * As correspondências seguem as tradições do Feng Shui usadas no Brasil. Existem variações entre
 * escolas (ex.: o roxo é às vezes associado ao Fogo, às vezes à Água; o turquesa à Madeira ou à Água).
 * A Astrogilda adota a tabela abaixo e a documenta em docs/CORES-MODULO-07.md.
 * Amarelo dourado (Terra) e dourado metálico (Metal) são cores distintas, com códigos distintos.
 */

const ELEMENTOS = Object.freeze({
  madeira: { nome: 'Madeira', cores: ['Verde', 'Verde esmeralda', 'Verde oliva', 'Verde jade'], simbolos: ['crescimento', 'expansão', 'criatividade', 'desenvolvimento', 'renovação', 'novas oportunidades'] },
  fogo: { nome: 'Fogo', cores: ['Vermelho', 'Laranja', 'Coral', 'Magenta', 'Roxo'], simbolos: ['iniciativa', 'visibilidade', 'coragem', 'reconhecimento', 'entusiasmo', 'expressividade'] },
  terra: { nome: 'Terra', cores: ['Amarelo', 'Amarelo dourado', 'Bege', 'Ocre', 'Terracota', 'Marrom'], simbolos: ['estabilidade', 'estrutura', 'segurança', 'sustentação', 'organização material', 'construção'] },
  metal: { nome: 'Metal', cores: ['Branco', 'Prata', 'Cinza', 'Dourado metálico'], simbolos: ['discernimento', 'precisão', 'organização', 'disciplina', 'clareza', 'valorização'] },
  agua: { nome: 'Água', cores: ['Azul', 'Azul-marinho', 'Preto'], simbolos: ['sabedoria', 'adaptação', 'reflexão', 'fluidez', 'profundidade', 'flexibilidade'] },
});

/** Ciclo de geração: cada elemento gera o seguinte. */
const GERA = Object.freeze({ madeira: 'fogo', fogo: 'terra', terra: 'metal', metal: 'agua', agua: 'madeira' });
/** Ciclo de controle: cada elemento controla o indicado. */
const CONTROLA = Object.freeze({ madeira: 'terra', terra: 'agua', agua: 'fogo', fogo: 'metal', metal: 'madeira' });
const GERADO_POR = Object.freeze(Object.fromEntries(Object.entries(GERA).map(([a, b]) => [b, a])));

/** Relação de A para B: 'mesmo' | 'gera' | 'gerado' | 'controla' | 'controlado'. */
function relacao(a, b) {
  if (a === b) return 'mesmo';
  if (GERA[a] === b) return 'gera';
  if (GERA[b] === a) return 'gerado';
  if (CONTROLA[a] === b) return 'controla';
  return 'controlado';
}
/** Elemento que faz a ponte quando A controla B: A gera X e X gera B. */
function mediador(a, b) {
  return Object.keys(GERA).find((x) => GERA[a] === x && GERA[x] === b) || null;
}

/**
 * Banco de cores. Cada cor: tonalidade específica, código, elemento, finalidades que ela pode representar
 * e temas interpretativos compartilhados com o tarô (vocabulário do Módulo 03).
 */
const COR = (id, nome, tonalidade, hex, elemento, base, finalidades, temas) => ({ id, nome, tonalidade, hex, elemento, base, finalidades, temas });
const CORES = Object.freeze(Object.fromEntries([
  // Madeira
  COR('verde-folha', 'Verde-folha', 'verde médio, vivo', '#4CAF50', 'madeira', 'Verde', ['novas-oportunidades', 'criatividade', 'equilibrio'], ['inicio', 'expansao', 'esperanca', 'cura']),
  COR('verde-esmeralda', 'Verde-esmeralda', 'verde profundo e brilhante', '#14946A', 'madeira', 'Verde esmeralda', ['crescimento-profissional', 'prosperidade', 'novas-oportunidades'], ['expansao', 'abundancia', 'sorte']),
  COR('verde-oliva', 'Verde-oliva', 'verde terroso, discreto', '#6B7A34', 'madeira', 'Verde oliva', ['estabilidade', 'sabedoria', 'organizacao'], ['estabilidade', 'sabedoria', 'cura']),
  COR('verde-jade', 'Verde-jade', 'verde suave azulado', '#5FB79E', 'madeira', 'Verde jade', ['equilibrio', 'amor', 'criatividade'], ['harmonia', 'cura', 'esperanca']),
  // Fogo
  COR('vermelho-rubi', 'Vermelho-rubi', 'vermelho intenso', '#C0283A', 'fogo', 'Vermelho', ['autoconfianca', 'empreendedorismo', 'reconhecimento'], ['acao', 'poder', 'vitoria', 'inicio']),
  COR('laranja-solar', 'Laranja-solar', 'laranja vibrante', '#F27C21', 'fogo', 'Laranja', ['criatividade', 'empreendedorismo', 'novas-oportunidades'], ['comunicacao', 'celebracao', 'movimento', 'acao']),
  COR('coral', 'Coral', 'coral rosado e quente', '#FF7759', 'fogo', 'Coral', ['relacionamentos', 'amor', 'autoconfianca'], ['uniao', 'celebracao', 'cuidado']),
  COR('rosa', 'Rosa', 'rosa claro (tom suave do Fogo)', '#F29BBF', 'fogo', 'Vermelho (tom claro)', ['amor', 'relacionamentos', 'equilibrio'], ['uniao', 'cuidado', 'harmonia']),
  COR('magenta', 'Magenta', 'magenta vibrante', '#D2338A', 'fogo', 'Magenta', ['reconhecimento', 'criatividade', 'autoconfianca'], ['poder', 'celebracao', 'transformacao']),
  COR('roxo', 'Roxo', 'roxo violeta', '#7B3FA0', 'fogo', 'Roxo', ['sabedoria', 'reconhecimento', 'equilibrio'], ['intuicao', 'transformacao', 'sabedoria', 'encerramento']),
  // Terra
  COR('amarelo-sol', 'Amarelo-sol', 'amarelo claro e luminoso', '#F6C445', 'terra', 'Amarelo', ['autoconfianca', 'criatividade', 'relacionamentos'], ['celebracao', 'esperanca', 'sorte']),
  COR('amarelo-dourado', 'Amarelo-dourado', 'amarelo dourado (Terra), não metálico', '#E2A72E', 'terra', 'Amarelo dourado', ['prosperidade', 'estabilidade', 'reconhecimento'], ['abundancia', 'estabilidade', 'vitoria']),
  COR('bege', 'Bege', 'bege areia', '#E6D5B8', 'terra', 'Bege', ['equilibrio', 'estabilidade', 'organizacao'], ['estabilidade', 'cuidado', 'espera']),
  COR('ocre', 'Ocre', 'amarelo terroso', '#C58F2C', 'terra', 'Ocre', ['organizacao', 'estabilidade', 'prosperidade'], ['disciplina', 'estabilidade', 'tradicao']),
  COR('terracota', 'Terracota', 'laranja-tijolo', '#BF5F3A', 'terra', 'Terracota', ['empreendedorismo', 'estabilidade', 'relacionamentos'], ['estabilidade', 'acao', 'tradicao', 'cuidado']),
  COR('marrom', 'Marrom', 'marrom café', '#7A5132', 'terra', 'Marrom', ['estabilidade', 'organizacao', 'prosperidade'], ['estabilidade', 'disciplina', 'tradicao']),
  // Metal
  COR('branco', 'Branco-pérola', 'branco quente', '#F7F4EE', 'metal', 'Branco', ['equilibrio', 'sabedoria', 'organizacao'], ['clareza', 'encerramento', 'cura', 'harmonia']),
  COR('prata', 'Prata', 'cinza prateado claro', '#C2C6CC', 'metal', 'Prata', ['sabedoria', 'organizacao', 'equilibrio'], ['clareza', 'intuicao', 'escolha']),
  COR('cinza', 'Cinza-pedra', 'cinza médio', '#8A9098', 'metal', 'Cinza', ['organizacao', 'equilibrio', 'sabedoria'], ['disciplina', 'clareza', 'espera']),
  COR('dourado-metalico', 'Dourado metálico', 'dourado de metal polido (Metal), não amarelo', '#B8962E', 'metal', 'Dourado metálico', ['prosperidade', 'reconhecimento', 'crescimento-profissional'], ['vitoria', 'abundancia', 'poder']),
  // Água
  COR('azul-ceu', 'Azul-céu', 'azul claro', '#7DB7E3', 'agua', 'Azul', ['equilibrio', 'relacionamentos', 'sabedoria'], ['harmonia', 'esperanca', 'comunicacao', 'liberdade']),
  COR('azul-royal', 'Azul-royal', 'azul médio intenso', '#2F6FC0', 'agua', 'Azul', ['sabedoria', 'crescimento-profissional', 'organizacao'], ['clareza', 'comunicacao', 'sabedoria']),
  COR('azul-marinho', 'Azul-marinho', 'azul escuro profundo', '#1F3A68', 'agua', 'Azul-marinho', ['sabedoria', 'crescimento-profissional', 'estabilidade'], ['sabedoria', 'introspeccao', 'disciplina']),
  COR('preto', 'Preto', 'preto', '#1E1E22', 'agua', 'Preto', ['sabedoria', 'autoconfianca', 'organizacao'], ['introspeccao', 'poder', 'encerramento']),
].map((c) => [c.id, Object.freeze(c)])));

module.exports = { ELEMENTOS, GERA, CONTROLA, GERADO_POR, relacao, mediador, CORES };
