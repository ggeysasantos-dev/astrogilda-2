'use strict';
/**
 * ASTROGILDA 2.0 — Módulo 01
 * Tabela pitagórica, normalização de nomes e classificação de vogais/consoantes.
 *
 * Todas as funções são puras (sem estado compartilhado entre consulentes).
 */

/** Tabela pitagórica oficial do módulo. */
const TABELA_PITAGORICA = Object.freeze({
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
});

const VOGAIS_FIXAS = new Set(['A', 'E', 'I', 'O', 'U']);

/** Letras que não se decompõem com NFD e precisam de mapeamento explícito. */
const MAPA_ESPECIAL = Object.freeze({
  'ß': 'SS', 'Æ': 'AE', 'æ': 'AE', 'Œ': 'OE', 'œ': 'OE',
  'Ø': 'O', 'ø': 'O', 'Ł': 'L', 'ł': 'L', 'Đ': 'D', 'đ': 'D',
  'Ð': 'D', 'ð': 'D', 'Þ': 'TH', 'þ': 'TH', 'ı': 'I',
});

/**
 * Remove acentos, cedilhas e sinais diacríticos e passa para maiúsculas.
 * Mantém espaços, hífens e apóstrofos para que a separação em partes seja feita depois.
 */
function removerDiacriticos(texto) {
  let s = String(texto == null ? '' : texto);
  s = s.replace(/[ßæÆœŒøØłŁđĐðÐþÞı]/g, (c) => MAPA_ESPECIAL[c] || c);
  s = s.normalize('NFD').replace(/\p{M}/gu, '');
  return s.toUpperCase();
}

/**
 * Normaliza um nome completo para cálculo.
 * Regras:
 *  - acentos, cedilhas e diacríticos removidos (Ç → C, Ã → A, Ü → U...);
 *  - hífen separa partes ("Ana-Maria" → ["ANA", "MARIA"]);
 *  - apóstrofo une ("D'Ávila" → "DAVILA");
 *  - qualquer outro caractere que não seja A–Z é descartado;
 *  - partículas (de, da, dos...) são mantidas: fazem parte do nome de nascimento.
 *
 * @returns {{ original: string, partes: string[], letras: string }}
 */
function normalizarNome(nomeOriginal) {
  const original = String(nomeOriginal == null ? '' : nomeOriginal).trim().replace(/\s+/g, ' ');
  const semAcento = removerDiacriticos(original)
    .replace(/['’`´ʼ]/g, '')
    .replace(/[-‐‑–—_.]/g, ' ');
  const partes = semAcento
    .split(/\s+/)
    .map((p) => p.replace(/[^A-Z]/g, ''))
    .filter((p) => p.length > 0);
  return { original, partes, letras: partes.join('') };
}

/**
 * Classifica a letra na posição `i` de uma parte do nome.
 * Vogais: A, E, I, O, U sempre.
 * Y: vogal quando NÃO tem vogal fixa vizinha dentro da mesma parte
 *    (YGOR, LYNN, MARY → vogal; YARA, MAYARA, KAYLA → consoante).
 * W: sempre consoante.
 * @returns {'vogal'|'consoante'}
 */
function classificarLetra(parte, i) {
  const letra = parte[i];
  if (VOGAIS_FIXAS.has(letra)) return 'vogal';
  if (letra === 'Y') {
    const anterior = i > 0 ? parte[i - 1] : '';
    const seguinte = i < parte.length - 1 ? parte[i + 1] : '';
    const vizinhaVogal = VOGAIS_FIXAS.has(anterior) || VOGAIS_FIXAS.has(seguinte);
    return vizinhaVogal ? 'consoante' : 'vogal';
  }
  return 'consoante';
}

/**
 * Detalha cada letra de uma parte: valor pitagórico e classificação.
 */
function detalharParte(parte) {
  const letras = [];
  for (let i = 0; i < parte.length; i += 1) {
    const letra = parte[i];
    const valor = TABELA_PITAGORICA[letra];
    if (valor === undefined) continue;
    letras.push({ letra, valor, tipo: classificarLetra(parte, i) });
  }
  return letras;
}

/** Valor pitagórico de uma letra já normalizada. */
function valorLetra(letra) {
  const v = TABELA_PITAGORICA[String(letra).toUpperCase()];
  if (v === undefined) throw new Error(`Letra sem correspondência pitagórica: ${letra}`);
  return v;
}

module.exports = {
  TABELA_PITAGORICA,
  VOGAIS_FIXAS,
  removerDiacriticos,
  normalizarNome,
  classificarLetra,
  detalharParte,
  valorLetra,
};
