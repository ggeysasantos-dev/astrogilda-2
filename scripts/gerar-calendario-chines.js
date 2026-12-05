'use strict';
/**
 * Gera src/cores/calendario-chines-dados.json: data do Ano Novo Lunar (Festival da Primavera)
 * de 1900 a 2100, calculada astronomicamente.
 *
 * Convenção (documentada em docs/CORES-MODULO-07.md):
 *   - O ano chinês começa no Ano Novo Lunar (e NÃO na transição solar Lichun, usada por algumas escolas de BaZi).
 *   - O mês 1 é o mês lunar que contém o termo solar principal Yushui (longitude solar aparente de 330°).
 *   - O mês começa no dia (horário da China, UTC+8) da lua nova.
 * Algoritmos: Jean Meeus, "Astronomical Algorithms", 2ª ed. — cap. 49 (fases da Lua), cap. 25 (posição do Sol),
 *   ΔT pelas expressões polinomiais de Espenak & Meeus (NASA).
 *
 * Uso: node scripts/gerar-calendario-chines.js
 */

const fs = require('fs');
const path = require('path');

const RAD = Math.PI / 180;
const norm360 = (x) => ((x % 360) + 360) % 360;

/** ΔT (segundos) — Espenak & Meeus, polinômios para 1900–2150. */
function deltaT(ano) {
  const y = ano;
  if (y < 1920) { const t = y - 1900; return -2.79 + 1.494119 * t - 0.0598939 * t ** 2 + 0.0061966 * t ** 3 - 0.000197 * t ** 4; }
  if (y < 1941) { const t = y - 1920; return 21.2 + 0.84493 * t - 0.0761 * t ** 2 + 0.0020936 * t ** 3; }
  if (y < 1961) { const t = y - 1950; return 29.07 + 0.407 * t - (t ** 2) / 233 + (t ** 3) / 2547; }
  if (y < 1986) { const t = y - 1975; return 45.45 + 1.067 * t - (t ** 2) / 260 - (t ** 3) / 718; }
  if (y < 2005) { const t = y - 2000; return 63.86 + 0.3345 * t - 0.060374 * t ** 2 + 0.0017275 * t ** 3 + 0.000651814 * t ** 4 + 0.00002373599 * t ** 5; }
  if (y < 2050) { const t = y - 2000; return 62.92 + 0.32217 * t + 0.005589 * t ** 2; }
  if (y < 2150) return -20 + 32 * ((y - 1820) / 100) ** 2 - 0.5628 * (2150 - y);
  return -20 + 32 * ((y - 1820) / 100) ** 2;
}

/** JDE da lua nova de índice k (Meeus, cap. 49). */
function luaNova(k) {
  const T = k / 1236.85;
  let jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T ** 2 - 0.000000150 * T ** 3 + 0.00000000073 * T ** 4;
  const E = 1 - 0.002516 * T - 0.0000074 * T ** 2;
  const M = (2.5534 + 29.10535670 * k - 0.0000014 * T ** 2 - 0.00000011 * T ** 3) * RAD;
  const Mp = (201.5643 + 385.81693528 * k + 0.0107582 * T ** 2 + 0.00001238 * T ** 3 - 0.000000058 * T ** 4) * RAD;
  const F = (160.7108 + 390.67050284 * k - 0.0016118 * T ** 2 - 0.00000227 * T ** 3 + 0.000000011 * T ** 4) * RAD;
  const O = (124.7746 - 1.56375588 * k + 0.0020672 * T ** 2 + 0.00000215 * T ** 3) * RAD;
  jde += -0.40720 * Math.sin(Mp) + 0.17241 * E * Math.sin(M) + 0.01608 * Math.sin(2 * Mp) + 0.01039 * Math.sin(2 * F)
    + 0.00739 * E * Math.sin(Mp - M) - 0.00514 * E * Math.sin(Mp + M) + 0.00208 * E * E * Math.sin(2 * M)
    - 0.00111 * Math.sin(Mp - 2 * F) - 0.00057 * Math.sin(Mp + 2 * F) + 0.00056 * E * Math.sin(2 * Mp + M)
    - 0.00042 * Math.sin(3 * Mp) + 0.00042 * E * Math.sin(M + 2 * F) + 0.00038 * E * Math.sin(M - 2 * F)
    - 0.00024 * E * Math.sin(2 * Mp - M) - 0.00017 * Math.sin(O) - 0.00007 * Math.sin(Mp + 2 * M)
    + 0.00004 * Math.sin(2 * Mp - 2 * F) + 0.00004 * Math.sin(3 * M) + 0.00003 * Math.sin(Mp + M - 2 * F)
    + 0.00003 * Math.sin(2 * Mp + 2 * F) - 0.00003 * Math.sin(Mp + M + 2 * F) + 0.00003 * Math.sin(Mp - M + 2 * F)
    - 0.00002 * Math.sin(Mp - M - 2 * F) - 0.00002 * Math.sin(3 * Mp + M) + 0.00002 * Math.sin(4 * Mp);
  const A = [
    [299.77, 0.107408, 0.000325], [251.88, 0.016321, 0.000165], [251.83, 26.651886, 0.000164], [349.42, 36.412478, 0.000126],
    [84.66, 18.206239, 0.000110], [141.74, 53.303771, 0.000062], [207.14, 2.453732, 0.000060], [154.84, 7.306860, 0.000056],
    [34.52, 27.261239, 0.000047], [207.19, 0.121824, 0.000042], [291.34, 1.844379, 0.000040], [161.72, 24.198154, 0.000037],
    [239.56, 25.513099, 0.000035], [331.55, 3.592518, 0.000023],
  ];
  A.forEach(([a, b, c], i) => { const arg = (i === 0 ? a + b * k - 0.009173 * T ** 2 : a + b * k) * RAD; jde += c * Math.sin(arg); });
  return jde;
}

/** Longitude aparente do Sol (graus) — Meeus, cap. 25 (precisão ~0,01°). */
function longitudeSol(jde) {
  const T = (jde - 2451545.0) / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * RAD;
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
  const omega = (125.04 - 1934.136 * T) * RAD;
  return norm360(L0 + C - 0.00569 - 0.00478 * Math.sin(omega));
}

/** JDE em que o Sol atinge a longitude alvo, perto de um JDE inicial. */
function momentoLongitude(alvo, jdeInicial) {
  let jde = jdeInicial;
  for (let i = 0; i < 50; i += 1) {
    const d = ((alvo - longitudeSol(jde) + 540) % 360) - 180;
    jde += d / 0.9856474;
    if (Math.abs(d) < 0.000001) break;
  }
  return jde;
}

/** JD → data civil no fuso UTC+8 (para o dia) e em UTC. */
function jdParaData(jd) {
  const ms = (jd - 2440587.5) * 86400000;
  return new Date(ms);
}
function diaNaChina(jde, ano) {
  const jdUT = jde - deltaT(ano) / 86400;
  const d = jdParaData(jdUT + 8 / 24);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}
function jdDeData(ano, mes, dia) { return Date.UTC(ano, mes - 1, dia) / 86400000 + 2440587.5; }

/** Índice k aproximado da lua nova perto de um JDE. */
function kPerto(jde) { return Math.round((jde - 2451550.09766) / 29.530588861); }

/** Dia (China) da lua nova que abre o mês que contém o instante jdeAlvo; devolve { k, dia }. */
function inicioDoMesQueContem(jdeAlvo, ano) {
  const dAlvo = diaNaChina(jdeAlvo, ano);
  let k = kPerto(jdeAlvo) + 1;
  while (diaNaChina(luaNova(k), ano) > dAlvo) k -= 1;
  return { k, dia: diaNaChina(luaNova(k), ano) };
}

/**
 * Regra completa (calendário chinês moderno):
 *   - o mês 11 contém o solstício de inverno (270°);
 *   - entre dois meses 11 consecutivos há 12 ou 13 lunações; havendo 13, o primeiro mês sem
 *     termo solar principal (múltiplos de 30°) é o mês bissexto;
 *   - o Ano Novo é o início do mês 1: duas lunações após o mês 11, ou três se o bissexto for o 11 ou o 12.
 */
function anoNovoLunar(ano) {
  const ws1 = momentoLongitude(270, jdDeData(ano - 1, 12, 21));
  const ws2 = momentoLongitude(270, jdDeData(ano, 12, 21));
  const m11a = inicioDoMesQueContem(ws1, ano - 1);
  const m11b = inicioDoMesQueContem(ws2, ano);
  const n = m11b.k - m11a.k;
  let salto = 2;
  if (n === 13) {
    // termos principais entre os dois solstícios
    const termos = [];
    for (let j = 1; j <= 12; j += 1) termos.push(diaNaChina(momentoLongitude(norm360(270 + 30 * j), ws1 + 30.44 * j), ano));
    for (let i = 1; i <= 12; i += 1) {
      const ini = diaNaChina(luaNova(m11a.k + i), ano);
      const fim = diaNaChina(luaNova(m11a.k + i + 1), ano);
      const temTermo = termos.some((t) => t >= ini && t < fim);
      if (!temTermo) { if (i <= 2) salto = 3; break; }
    }
  }
  return { ano, inicio: diaNaChina(luaNova(m11a.k + salto), ano), lunacoes: n };
}

function gerar() {
  const anos = [];
  for (let a = 1900; a <= 2101; a += 1) anos.push(anoNovoLunar(a));
  return anos;
}

if (require.main === module) {
  const anos = gerar();
  const dados = {
    convencao: 'Ano Novo Lunar (Festival da Primavera). Mês 1 = mês lunar que contém o Yushui (330°). Dia civil no horário da China (UTC+8).',
    fonte: 'Cálculo astronômico (Meeus, Astronomical Algorithms, cap. 25 e 49; ΔT de Espenak & Meeus). Gerado por scripts/gerar-calendario-chines.js.',
    inicios: Object.fromEntries(anos.map((a) => [a.ano, a.inicio])),
  };
  fs.writeFileSync(path.join(__dirname, '..', 'src', 'cores', 'calendario-chines-dados.json'), `${JSON.stringify(dados, null, 1)}\n`);
  console.log('Gerado', anos.length, 'anos.');
}

module.exports = { anoNovoLunar, gerar, luaNova, longitudeSol };
