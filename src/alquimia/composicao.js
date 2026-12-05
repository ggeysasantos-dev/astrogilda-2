'use strict';
/**
 * Composição simbólica da tiragem: arcanos, naipes, elementos, números, cortes, orientações,
 * arquétipos predominantes, tensões e complementaridades.
 *
 * Cada observação tem um peso; só as relevantes entram na leitura. A ausência de um elemento é
 * descrita como "onde a consulta não está concentrada", nunca como falta na vida da pessoa.
 */

const S = require('./simbologia');
const { NAIPES } = require('../tarot/baralho');

const REPETICOES = Object.freeze({
  1: 'vários Ases: muitas sementes ao mesmo tempo — começos possíveis em mais de uma área',
  2: 'números 2 repetidos: decisões, parcerias e a necessidade de equilibrar dois lados',
  3: 'números 3 repetidos: expansão, criação e envolvimento de outras pessoas',
  4: 'números 4 repetidos: estabilização, estrutura e uma certa pausa para consolidar',
  5: 'números 5 repetidos: instabilidade e ajustes — fase de atrito que antecede a acomodação',
  6: 'números 6 repetidos: trocas, reciprocidade e busca de harmonia',
  7: 'números 7 repetidos: avaliação, estratégia e um olhar mais introspectivo',
  8: 'números 8 repetidos: movimento, poder pessoal e resultados em jogo',
  9: 'números 9 repetidos: quase conclusão — processos chegando à reta final',
  10: 'vários Dez: ciclos se completando, às vezes com excesso de peso',
  valete: 'vários Valetes: mensagens, aprendizados e começos ainda tímidos',
  cavaleiro: 'vários Cavaleiros: muito movimento, pessoas e situações em deslocamento',
  rainha: 'várias Rainhas: maturidade emocional, cuidado e domínio interno em destaque',
  rei: 'vários Reis: autoridade, decisões e responsabilidade em evidência',
});

function analisarComposicao(cartasPrep, relacoes) {
  const n = cartasPrep.length;
  const obs = [];
  const add = (chave, peso, texto, dados) => obs.push({ chave, peso, texto, dados });

  const maiores = cartasPrep.filter((c) => c.carta.arcano === 'maior');
  const menores = cartasPrep.filter((c) => c.carta.arcano === 'menor');
  if (n >= 3) {
    if (maiores.length === n) add('maiores', 3, `Todas as cartas são Arcanos Maiores:`.concat(' o momento tem peso de ciclo de vida, de forças maiores que o dia a dia — mais virada de fase do que acontecimento passageiro.'), { maiores: n });
    else if (maiores.length / n >= 0.5) add('maiores', 3, `Os Arcanos Maiores são maioria (${maiores.length} de ${n}): o momento tem peso de ciclo de vida, de forças maiores que o dia a dia — mais virada de fase do que acontecimento passageiro.`, { maiores: maiores.length });
    else if (maiores.length === 0) add('menores', 2, 'Nenhum Arcano Maior saiu: a questão se resolve no plano do cotidiano, nas escolhas práticas e nas atitudes de cada dia, e isso dá a você bastante margem de ação.', {});
    else if (menores.length / n >= 0.75) add('menores', 1.5, `Predominam os Arcanos Menores (${menores.length} de ${n}): o foco está nas situações concretas e nas decisões práticas.`, { menores: menores.length });
  }

  const naipes = {};
  menores.forEach((c) => { naipes[c.carta.naipe] = (naipes[c.carta.naipe] || 0) + 1; });
  const elementos = { Fogo: 0, Água: 0, Ar: 0, Terra: 0 };
  cartasPrep.forEach((c) => { if (c.elemento) elementos[c.elemento] += 1; });
  const domNaipe = Object.entries(naipes).sort((a, b) => b[1] - a[1])[0];
  if (domNaipe && menores.length >= 3 && domNaipe[1] >= Math.max(2, Math.ceil(menores.length * 0.6))) {
    const info = NAIPES[domNaipe[0]];
    add('naipe', 2.5, `O naipe de ${info.nome} predomina (${domNaipe[1]} cartas): o elemento ${info.elemento} dá o tom — ${info.tema}.`, { naipe: domNaipe[0] });
  }
  if (n >= 6) {
    const ausentes = Object.entries(NAIPES).filter(([k]) => !naipes[k] && !cartasPrep.some((c) => c.elemento === NAIPES[k].elemento));
    if (ausentes.length === 1) {
      const [, info] = ausentes[0];
      add('ausencia', 1, `Não aparece nenhuma carta ligada ao elemento ${info.elemento} (${info.tema}). Isso não indica falta disso na sua vida: mostra apenas que a consulta não está concentrada aí.`, { elemento: info.elemento });
    }
  }

  const contagem = {};
  menores.forEach((c) => {
    const k = c.carta.posto || String(c.carta.numero);
    contagem[k] = (contagem[k] || 0) + 1;
  });
  Object.entries(contagem).filter(([, v]) => v >= 2).forEach(([k, v]) => {
    add(`repeticao-${k}`, 1.5 + v * 0.5, `${REPETICOES[k] ? REPETICOES[k].charAt(0).toUpperCase() + REPETICOES[k].slice(1) : `Número ${k} repetido`} (${v} cartas).`, { numero: k, vezes: v });
  });

  const nums = [...new Set(menores.filter((c) => c.carta.numero <= 10).map((c) => c.carta.numero))].sort((a, b) => a - b);
  let seq = [nums[0]];
  let melhor = [];
  for (let i = 1; i < nums.length; i += 1) {
    if (nums[i] === nums[i - 1] + 1) seq.push(nums[i]); else seq = [nums[i]];
    if (seq.length > melhor.length) melhor = seq.slice();
  }
  if (melhor.length >= 3) add('sequencia', 2, `Há uma sequência numérica (${melhor.join(', ')}): a mesa descreve um processo em andamento, com etapas que se encadeiam.`, { sequencia: melhor });

  const cortes = menores.filter((c) => c.carta.posto);
  if (cortes.length >= 2 && cortes.length / n >= 0.25) {
    add('cortes', 2, `${cortes.length} figuras da corte: a questão envolve papéis, posturas e pessoas — inclusive facetas da própria personalidade que estão sendo convocadas.`, { cortes: cortes.map((c) => c.nome) });
  }

  const inv = cartasPrep.filter((c) => c.invertida).length;
  if (n >= 3 && inv / n > 0.5) add('invertidas', 2.5 + (inv / n - 0.5) * 4, `${inv} das ${n} cartas vieram invertidas: muito do que está em jogo acontece por dentro, em processos ainda não expressos ou energias pedindo ajuste — não necessariamente algo ruim.`, { invertidas: inv });
  else if (n >= 4 && inv === 0) add('invertidas', 1, 'Nenhuma carta invertida: as energias da mesa estão expressas de forma direta, sem grandes travas internas.', { invertidas: 0 });

  const temas = {};
  cartasPrep.forEach((c) => c.temas.forEach((t) => { temas[t] = (temas[t] || 0) + 1; }));
  const fortes = Object.entries(temas).filter(([, v]) => v >= Math.max(2, Math.ceil(n * 0.3))).sort((a, b) => b[1] - a[1]).slice(0, 3);
  if (fortes.length) add('arquetipos', 2.5, `Os temas que mais se repetem na mesa são ${fortes.map(([t]) => S.TEMA_TEXTO[t]).join(', ')}.`, { temas: fortes.map(([t]) => t) });

  const tensoes = relacoes.filter((r) => ['contradicao', 'ruptura', 'bloqueio'].includes(r.tipo));
  const complementos = relacoes.filter((r) => ['complementacao', 'reforco', 'resolucao'].includes(r.tipo));
  if (tensoes.length) add('tensoes', 1.5, `A mesa tem ${tensoes.length === 1 ? 'uma tensão central' : `${tensoes.length} pontos de tensão`} entre cartas — é aí que mora a parte mais desafiadora da questão.`, { quantidade: tensoes.length });
  if (complementos.length >= 2) add('complementos', 1, 'Várias cartas se apoiam umas nas outras, o que dá à leitura uma direção mais consistente.', { quantidade: complementos.length });

  return {
    resumo: {
      total: n, maiores: maiores.length, menores: menores.length, invertidas: inv, naipes, elementos,
      cortes: cortes.length, temasPredominantes: fortes.map(([t]) => t),
    },
    observacoes: obs.sort((a, b) => b.peso - a.peso),
  };
}

module.exports = { analisarComposicao, REPETICOES };
