'use strict';
/**
 * ASTROGILDA 2.0 — Módulo 02: baralho Rider-Waite-Smith (78 cartas).
 *
 * Cada carta = dados estruturais (id, nome, número, arcano, naipe, elemento, imagem)
 *             + ficha interpretativa (fichas/*.js)
 *             + correspondência numerológica (calculada com o Módulo 01).
 *
 * Imagens: ilustrações originais de Pamela Colman Smith (1909), domínio público.
 * Ver docs/CREDITOS-IMAGENS.md.
 */

const path = require('path');
const fs = require('fs');
const { NOMES_ARCANOS, ORDENS } = require('../numerologia/arcanos');
const { NUMEROS } = require('../numerologia/banco/numeros');
const { reduzir } = require('../numerologia/reducao');
const MANIFESTO = require('./manifesto-imagens.json');

const FICHAS = {
  ...require('./fichas/maiores'),
  ...require('./fichas/copas'),
  ...require('./fichas/ouros'),
  ...require('./fichas/espadas'),
  ...require('./fichas/paus'),
};

const VERSAO_BARALHO = 'rws-1909-v1';
const URL_IMAGENS = '/mesa/baralho';
const PASTA_IMAGENS = path.join(__dirname, '..', '..', 'public', 'mesa', 'baralho');

const CAMPOS_FICHA = Object.freeze([
  'arquetipo', 'simbolismo', 'fundamental', 'normal', 'invertida', 'luz', 'sombra', 'aprendizados',
  'oportunidades', 'bloqueios', 'resistencias', 'advertencias', 'conselhos', 'amor', 'relacionamentos',
  'familia', 'carreira', 'trabalho', 'dinheiro', 'desenvolvimentoPessoal', 'espiritualidade',
  'encerramentos', 'recomecos', 'relacoes',
]);

const NAIPES = Object.freeze({
  copas: { nome: 'Copas', elemento: 'Água', tema: 'emoções, afetos e intuição' },
  ouros: { nome: 'Ouros', elemento: 'Terra', tema: 'matéria, trabalho, dinheiro e corpo' },
  espadas: { nome: 'Espadas', elemento: 'Ar', tema: 'mente, palavra, decisões e conflitos' },
  paus: { nome: 'Paus', elemento: 'Fogo', tema: 'energia, desejo, criatividade e ação' },
});

const POSTOS = ['', 'Ás', 'Dois', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito', 'Nove', 'Dez', 'Valete', 'Cavaleiro', 'Rainha', 'Rei'];
const SLUG_POSTOS = ['', 'as', 'dois', 'tres', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'valete', 'cavaleiro', 'rainha', 'rei'];

/** Correspondências astrológicas da tradição Golden Dawn (base do Rider-Waite-Smith). */
const ASTROLOGIA_MAIORES = [
  ['Urano / elemento Ar', 'Ar'], ['Mercúrio', null], ['Lua', null], ['Vênus', null], ['Áries', 'Fogo'],
  ['Touro', 'Terra'], ['Gêmeos', 'Ar'], ['Câncer', 'Água'], ['Leão', 'Fogo'], ['Virgem', 'Terra'],
  ['Júpiter', null], ['Libra', 'Ar'], ['Netuno / elemento Água', 'Água'], ['Escorpião', 'Água'],
  ['Sagitário', 'Fogo'], ['Capricórnio', 'Terra'], ['Marte', null], ['Aquário', 'Ar'], ['Peixes', 'Água'],
  ['Sol', null], ['Plutão / elemento Fogo', 'Fogo'], ['Saturno / elemento Terra', 'Terra'],
];

function correspondenciaNumerologica(numeroCarta, arcano, posto) {
  let base;
  let observacao;
  if (arcano === 'maior' && numeroCarta === 0) {
    return {
      numeroCarta: 0, numeroNumerologico: 0, mestre: false, arquetipoNumerologico: 'Potencial puro',
      palavrasChave: ['potencial', 'início', 'liberdade'],
      observacao: 'O Louco é o zero: não ocupa lugar fixo no ciclo de 1 a 9 e também é associado ao 22.',
    };
  }
  if (arcano === 'menor' && posto > 10) {
    base = reduzir(posto, { mestres: [] }).valor;
    observacao = `Figura da corte: numeração posicional ${posto}, reduzida a ${base}.`;
  } else {
    const r = reduzir(numeroCarta, { mestres: [11, 22] });
    base = r.valor;
    observacao = r.etapas.length > 1 ? `Redução: ${r.etapas.join(' → ')}.` : 'Número já em um dígito.';
  }
  const ref = NUMEROS[base];
  return {
    numeroCarta,
    numeroNumerologico: base,
    mestre: base > 9,
    arquetipoNumerologico: ref.arquetipo,
    palavrasChave: [...ref.palavrasChave],
    observacao,
  };
}

function montarBaralho() {
  const cartas = [];
  const ordemMaiores = ORDENS['rider-waite'];
  ordemMaiores.forEach((slug, numero) => {
    const id = `maior-${String(numero).padStart(2, '0')}-${slug}`;
    const [astrologia, elemento] = ASTROLOGIA_MAIORES[numero];
    cartas.push({
      id, arcanoId: slug, nome: NOMES_ARCANOS[slug], numero, arcano: 'maior', naipe: null,
      elemento, astrologia, posto: null,
    });
  });
  Object.keys(NAIPES).forEach((naipe) => {
    for (let posto = 1; posto <= 14; posto += 1) {
      const id = `${naipe}-${String(posto).padStart(2, '0')}-${SLUG_POSTOS[posto]}`;
      cartas.push({
        id, arcanoId: null, nome: `${POSTOS[posto]} de ${NAIPES[naipe].nome}`, numero: posto,
        arcano: 'menor', naipe, elemento: NAIPES[naipe].elemento, astrologia: null,
        posto: posto > 10 ? SLUG_POSTOS[posto] : null,
      });
    }
  });

  return cartas.map((c) => {
    const ficha = FICHAS[c.id];
    if (!ficha) throw new Error(`Ficha ausente para ${c.id}`);
    const img = MANIFESTO[c.id];
    if (!img) throw new Error(`Imagem ausente no manifesto para ${c.id}`);
    return {
      ...c,
      imagem: { url: `${URL_IMAGENS}/${img.arquivo}`, arquivo: img.arquivo, largura: img.largura, altura: img.altura, sha256: img.sha256 },
      ficha: {
        ...ficha,
        relacoes: ficha.relacoes.map(([com, nota]) => ({ com, nota })),
        correspondenciasNumerologicas: correspondenciaNumerologica(c.numero, c.arcano, c.numero),
      },
    };
  });
}

function congelar(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(congelar); }
  return o;
}

const CARTAS = congelar(montarBaralho());
const POR_ID = new Map(CARTAS.map((c) => [c.id, c]));
const IDS = Object.freeze(CARTAS.map((c) => c.id));

function obterCarta(id) {
  return POR_ID.get(id) || null;
}

/** Confere se todos os arquivos de imagem existem e batem com o manifesto (usado em testes e na inicialização). */
function verificarImagens({ conferirHash = true } = {}) {
  const crypto = require('crypto');
  const problemas = [];
  CARTAS.forEach((c) => {
    const arq = path.join(PASTA_IMAGENS, c.imagem.arquivo);
    if (!fs.existsSync(arq)) { problemas.push(`${c.id}: arquivo inexistente`); return; }
    if (conferirHash) {
      const h = crypto.createHash('sha256').update(fs.readFileSync(arq)).digest('hex');
      if (h !== c.imagem.sha256) problemas.push(`${c.id}: hash diferente do manifesto`);
    }
  });
  return { ok: problemas.length === 0, problemas };
}

module.exports = {
  VERSAO_BARALHO,
  CAMPOS_FICHA,
  NAIPES,
  CARTAS,
  IDS,
  obterCarta,
  verificarImagens,
  PASTA_IMAGENS,
  URL_IMAGENS,
};
