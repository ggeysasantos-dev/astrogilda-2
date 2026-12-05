'use strict';
/**
 * Cartas invertidas — nunca "o oposto" nem "o lado ruim" automaticamente.
 *
 * Doze modos possíveis; o motor pontua cada um conforme:
 *  - a carga da carta (carta luminosa invertida tende a bloqueio/atraso; carta pesada, a liberação/superação)
 *  - o elemento (Fogo → energia mal direcionada/excesso; Água → interiorização; Ar → resistência; Terra → atraso)
 *  - o papel da posição (passado → liberação; desafio → bloqueio; futuro → atraso; recurso → potencial...)
 *  - os temas da carta
 *  - a concentração de invertidas na mesa
 * e escolhe o mais coerente, guardando as alternativas para a IA considerar.
 */

const MODOS = Object.freeze({
  bloqueio: {
    rotulo: 'bloqueio',
    texto: ['a energia de {e} está presente, mas travada — existe, só não circula', 'há disponível a energia de {e}, mas algo segura o fluxo antes que ela se manifeste'],
  },
  resistencia: {
    rotulo: 'resistência',
    texto: ['a energia de {e} pede passagem e encontra resistência — muitas vezes da própria pessoa', 'existe uma recusa, consciente ou não, em deixar a energia de {e} entrar em cena'],
  },
  interiorizacao: {
    rotulo: 'interiorização',
    texto: ['a energia de {e} acontece mais por dentro do que por fora: é um processo íntimo, ainda sem expressão visível', 'a energia de {e} está sendo vivida em silêncio, no mundo interno, antes de virar atitude'],
  },
  excesso: {
    rotulo: 'excesso',
    texto: ['a energia de {e} aparece em dose alta demais, e o excesso desequilibra o que poderia ser virtude', 'não falta a energia de {e}: sobra, e é a sobra que cria o problema'],
  },
  ausencia: {
    rotulo: 'ausência',
    texto: ['a energia de {e} faz falta neste ponto da questão; a carta aponta para um espaço vazio a ser preenchido', 'a mesa mostra a energia de {e} como algo ainda ausente onde seria necessária'],
  },
  desequilibrio: {
    rotulo: 'desequilíbrio',
    texto: ['a energia de {e} oscila entre o pouco e o demais, sem encontrar a medida', 'a energia de {e} está fora do ponto de equilíbrio e pede ajuste fino'],
  },
  atraso: {
    rotulo: 'atraso',
    texto: ['a energia de {e} tende a chegar, mas em outro tempo — não agora, ou não no ritmo esperado', 'a carta sugere demora: a energia de {e} está a caminho, mas o relógio é outro'],
  },
  potencial: {
    rotulo: 'potencial não desenvolvido',
    texto: ['a energia de {e} é um recurso que existe e ainda não foi usado', 'a energia de {e} está em estado de semente: possível, mas pouco trabalhada até aqui'],
  },
  liberacao: {
    rotulo: 'liberação',
    texto: ['o peso ligado a {e} começa a se soltar; a inversão aqui indica alívio, não agravamento', 'o que prendia em torno de {e} está perdendo força — a carta invertida mostra a corrente afrouxando'],
  },
  superacao: {
    rotulo: 'superação',
    texto: ['a fase mais dura ligada a {e} já foi atravessada em boa parte; o que resta é o aprendizado', 'a parte mais difícil de {e} tende a estar ficando para trás'],
  },
  transformacao: {
    rotulo: 'transformação',
    texto: ['a energia de {e} está mudando de forma: deixa de ser o que era sem ainda ser o que vai ser', 'a inversão mostra a energia de {e} em plena metamorfose'],
  },
  'mal-direcionada': {
    rotulo: 'energia mal direcionada',
    texto: ['há força na energia de {e}, mas apontada para o lugar errado', 'a energia de {e} está ativa, porém gasta onde não rende — pede redirecionamento, não supressão'],
  },
});

const ORDEM_DESEMPATE = ['bloqueio', 'interiorizacao', 'potencial', 'liberacao', 'atraso', 'resistencia', 'transformacao', 'mal-direcionada', 'excesso', 'desequilibrio', 'superacao', 'ausencia'];

/**
 * @param {object} c       carta preparada (combinacoes.prepararCartas)
 * @param {object} contexto { proporcaoInvertidas: number }
 */
function analisarInvertida(c, contexto = {}) {
  const p = Object.fromEntries(Object.keys(MODOS).map((k) => [k, 0]));
  const add = (k, v) => { p[k] += v; };

  if (c.carga <= -1) { add('liberacao', 2); add('superacao', 2); add('transformacao', 1); }
  else if (c.carga >= 1) { add('bloqueio', 2); add('atraso', 1.5); add('potencial', 1.5); add('ausencia', 1); }
  else { add('interiorizacao', 1); add('desequilibrio', 1); add('resistencia', 1); }

  switch (c.elemento) {
    case 'Fogo': add('mal-direcionada', 1.5); add('excesso', 1); break;
    case 'Água': add('interiorizacao', 1.5); add('excesso', 0.5); break;
    case 'Ar': add('resistencia', 1); add('desequilibrio', 1); break;
    case 'Terra': add('atraso', 1.5); add('ausencia', 0.5); break;
    default: break;
  }

  switch (c.papel) {
    case 'passado': case 'base': add('liberacao', 1.5); add('superacao', 1); break;
    case 'desafio': add('bloqueio', 1.5); add('resistencia', 1.5); break;
    case 'futuro': case 'resultado': add('atraso', 1.5); add('potencial', 1); break;
    case 'conselho': add('interiorizacao', 1.5); add('mal-direcionada', 1); break;
    case 'recurso': case 'meta': add('potencial', 2); break;
    case 'oculto': case 'esperancas': add('interiorizacao', 2); break;
    case 'eu': add('resistencia', 1); add('interiorizacao', 1); break;
    case 'outro': case 'externo': add('desequilibrio', 1); add('atraso', 0.5); break;
    case 'periodo': case 'tema': add('transformacao', 0.75); add('atraso', 0.5); break;
    case 'licao': add('interiorizacao', 1.5); add('superacao', 1); break;
    case 'gratidao': add('potencial', 1.5); add('interiorizacao', 1); add('ausencia', 0.5); break;
    case 'desapego': add('resistencia', 1.5); add('liberacao', 1.5); break;
    case 'oportunidade': add('atraso', 1.5); add('potencial', 1.5); break;
    case 'foco': add('mal-direcionada', 1.5); add('desequilibrio', 1); break;
    default: break;
  }

  const t = c.temas || [];
  if (t.includes('sobrecarga') || t.includes('apego')) { add('liberacao', 1); add('excesso', 1); }
  if (t.includes('espera')) add('atraso', 1);
  if (t.includes('acao') || t.includes('movimento')) add('mal-direcionada', 1);
  if (t.includes('intuicao') || t.includes('introspeccao')) add('interiorizacao', 1);
  if (t.includes('transformacao') || t.includes('encerramento')) add('transformacao', 1.5);
  if (c.carta.posto) { add('desequilibrio', 0.5); add('excesso', 0.5); }

  if ((contexto.proporcaoInvertidas || 0) > 0.5) { add('interiorizacao', 1); add('resistencia', 0.5); }

  const ranking = Object.entries(p).sort((a, b) => (b[1] - a[1]) || (ORDEM_DESEMPATE.indexOf(a[0]) - ORDEM_DESEMPATE.indexOf(b[0])));
  const [modo] = ranking[0];
  return {
    modo,
    rotulo: MODOS[modo].rotulo,
    alternativas: ranking.slice(1, 3).map(([k]) => MODOS[k].rotulo),
    possibilidadesDaFicha: [...c.carta.ficha.invertida],
    pontuacao: Object.fromEntries(ranking.slice(0, 4)),
  };
}

function textoDoModo(modo, essencia, escolha = 0) {
  const t = MODOS[modo].texto;
  return t[escolha % t.length].replace(/\{e\}/g, essencia);
}

module.exports = { MODOS, analisarInvertida, textoDoModo };
