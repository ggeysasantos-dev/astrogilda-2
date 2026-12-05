'use strict';
/**
 * Mesas configuráveis (disposições das cartas sobre a toalha).
 *
 * Coordenadas no PLANO DA MESA: x de 0 a 1000, y de 0 a 640 (centro da carta).
 * O cenário visual mapeia esse plano para a perspectiva da foto/ilustração, então qualquer
 * disposição funciona sem refazer o cenário.
 *
 * Campos de cada mesa:
 *  - quantidade               número de cartas retiradas
 *  - larguraCarta             largura da carta em unidades do plano (altura = largura × 600/350)
 *  - formato                  'retangular' | 'oval' | 'circular' (desenho dourado sobre a toalha)
 *  - inclinacaoNatural        variação máxima (graus) da rotação "imperfeita" de cada carta
 *  - deslocamentoNatural      variação máxima (unidades) da posição de cada carta
 *  - posicoes[]               { id, rotulo, pergunta, x, y, rot, camada }
 *  - ordemDistribuicao[]      ordem em que as cartas são colocadas na mesa (ids das posições)
 *  - ordemRevelacao[]         ordem em que são viradas
 *  - modalidadeNumerologia    id de modalidade do Módulo 01 (define os números usados)
 */

const crypto = require('crypto');

const PLANO = Object.freeze({ largura: 1000, altura: 640 });
const PROPORCAO_CARTA = 600 / 350;

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

function seq(n) { return Array.from({ length: n }, (_, i) => i); }

function mesaAnual(id, rotulo, modalidadeNumerologia, descricaoAno) {
  const meses = MESES.map((mes, i) => {
    const ang = ((-60 + i * 30) * Math.PI) / 180;
    return {
      id: `mes-${String(i + 1).padStart(2, '0')}`,
      rotulo: mes,
      pergunta: `O que ${mes.toLowerCase()} traz para você ${descricaoAno}?`,
      x: Math.round(500 + 395 * Math.cos(ang)),
      y: Math.round(320 + 252 * Math.sin(ang)),
      rot: 0,
      camada: 1,
    };
  });
  const centro = { id: 'tema', rotulo: 'Tema do ano', pergunta: `Qual é a grande energia do ano ${descricaoAno}?`, x: 500, y: 320, rot: 0, camada: 1 };
  const posicoes = [centro, ...meses];
  return {
    id, rotulo, modalidadeNumerologia, quantidade: 13, larguraCarta: 72, formato: 'circular',
    inclinacaoNatural: 3, deslocamentoNatural: 4,
    posicoes,
    ordemDistribuicao: [...meses.map((m) => m.id), 'tema'],
    ordemRevelacao: ['tema', ...meses.map((m) => m.id)],
  };
}

const MESAS = {
  'tarot-do-dia': {
    rotulo: 'Tarô do Dia', modalidadeNumerologia: 'tarot-do-dia', quantidade: 1, larguraCarta: 170,
    formato: 'circular', inclinacaoNatural: 2, deslocamentoNatural: 3,
    posicoes: [{ id: 'dia', rotulo: 'Sua carta do dia', pergunta: 'Qual energia acompanha você hoje?', x: 500, y: 320, rot: 0, camada: 1 }],
    ordemDistribuicao: ['dia'], ordemRevelacao: ['dia'],
  },
  'tres-cartas': {
    rotulo: 'Passado, Presente e Futuro', modalidadeNumerologia: 'tarot-online', quantidade: 3, larguraCarta: 140,
    formato: 'retangular', inclinacaoNatural: 4, deslocamentoNatural: 5,
    posicoes: [
      { id: 'passado', rotulo: 'Passado', pergunta: 'O que ficou para trás e ainda influencia?', x: 290, y: 320, rot: 0, camada: 1 },
      { id: 'presente', rotulo: 'Presente', pergunta: 'O que está acontecendo agora?', x: 500, y: 320, rot: 0, camada: 1 },
      { id: 'futuro', rotulo: 'Futuro', pergunta: 'Para onde a situação tende a seguir?', x: 710, y: 320, rot: 0, camada: 1 },
    ],
    ordemDistribuicao: ['passado', 'presente', 'futuro'], ordemRevelacao: ['passado', 'presente', 'futuro'],
  },
  'tarot-online': {
    rotulo: 'Tarô Online — leitura geral', modalidadeNumerologia: 'tarot-online', quantidade: 8, larguraCarta: 112,
    formato: 'retangular', inclinacaoNatural: 4, deslocamentoNatural: 5,
    posicoes: [
      { id: 'agora', rotulo: 'Você agora', pergunta: 'Como está a sua energia neste momento?', x: 200, y: 190, rot: 0, camada: 1 },
      { id: 'influencia', rotulo: 'O que te influencia', pergunta: 'O que está agindo sobre você?', x: 400, y: 190, rot: 0, camada: 1 },
      { id: 'oculto', rotulo: 'O que está oculto', pergunta: 'O que ainda não está visível?', x: 600, y: 190, rot: 0, camada: 1 },
      { id: 'visto', rotulo: 'O que precisa ser visto', pergunta: 'O que pede a sua atenção?', x: 800, y: 190, rot: 0, camada: 1 },
      { id: 'desafio', rotulo: 'Desafio', pergunta: 'Qual é o principal obstáculo?', x: 200, y: 450, rot: 0, camada: 1 },
      { id: 'forca', rotulo: 'Força a seu favor', pergunta: 'Com o que você pode contar?', x: 400, y: 450, rot: 0, camada: 1 },
      { id: 'caminho', rotulo: 'Caminho provável', pergunta: 'Para onde as coisas tendem a ir?', x: 600, y: 450, rot: 0, camada: 1 },
      { id: 'conselho', rotulo: 'Conselho final', pergunta: 'O que a Astrogilda aconselha?', x: 800, y: 450, rot: 0, camada: 1 },
    ],
    ordemDistribuicao: ['agora', 'influencia', 'oculto', 'visto', 'desafio', 'forca', 'caminho', 'conselho'],
    ordemRevelacao: ['agora', 'influencia', 'oculto', 'visto', 'desafio', 'forca', 'caminho', 'conselho'],
  },
  amor: {
    rotulo: 'Tarô do Amor', modalidadeNumerologia: 'amor', quantidade: 6, larguraCarta: 112,
    formato: 'oval', inclinacaoNatural: 4, deslocamentoNatural: 5,
    posicoes: [
      { id: 'voce', rotulo: 'Você no amor', pergunta: 'Como está o seu coração?', x: 290, y: 320, rot: 0, camada: 1 },
      { id: 'momento', rotulo: 'O momento do coração', pergunta: 'O que o amor vive agora?', x: 500, y: 320, rot: 0, camada: 1 },
      { id: 'chega', rotulo: 'O que vem até você', pergunta: 'Que energia afetiva se aproxima?', x: 710, y: 320, rot: 0, camada: 1 },
      { id: 'favorece', rotulo: 'O que favorece', pergunta: 'O que ajuda o amor a florescer?', x: 500, y: 112, rot: 0, camada: 1 },
      { id: 'cuidado', rotulo: 'O que pede cuidado', pergunta: 'Onde é preciso ter atenção?', x: 500, y: 528, rot: 0, camada: 1 },
      { id: 'conselho', rotulo: 'Conselho do coração', pergunta: 'O que a Astrogilda aconselha?', x: 890, y: 320, rot: 0, camada: 1 },
    ],
    ordemDistribuicao: ['voce', 'momento', 'chega', 'favorece', 'cuidado', 'conselho'],
    ordemRevelacao: ['voce', 'momento', 'chega', 'favorece', 'cuidado', 'conselho'],
  },
  carreira: {
    rotulo: 'Tarô da Carreira', modalidadeNumerologia: 'carreira', quantidade: 5, larguraCarta: 122,
    formato: 'retangular', inclinacaoNatural: 4, deslocamentoNatural: 5,
    posicoes: [
      { id: 'situacao', rotulo: 'Situação atual', pergunta: 'Como está a sua vida profissional?', x: 140, y: 330, rot: 0, camada: 1 },
      { id: 'talentos', rotulo: 'Seus talentos', pergunta: 'Que recursos você tem em mãos?', x: 320, y: 330, rot: 0, camada: 1 },
      { id: 'desafio', rotulo: 'Desafio', pergunta: 'O que trava o seu crescimento?', x: 500, y: 330, rot: 0, camada: 1 },
      { id: 'oportunidade', rotulo: 'Oportunidade', pergunta: 'Que porta pode se abrir?', x: 680, y: 330, rot: 0, camada: 1 },
      { id: 'tendencia', rotulo: 'Tendência', pergunta: 'Para onde a carreira caminha?', x: 860, y: 330, rot: 0, camada: 1 },
    ],
    ordemDistribuicao: ['situacao', 'talentos', 'desafio', 'oportunidade', 'tendencia'],
    ordemRevelacao: ['situacao', 'talentos', 'desafio', 'oportunidade', 'tendencia'],
  },
  dinheiro: {
    rotulo: 'Tarô da Prosperidade', modalidadeNumerologia: 'dinheiro', quantidade: 4, larguraCarta: 112,
    formato: 'circular', inclinacaoNatural: 4, deslocamentoNatural: 5,
    posicoes: [
      { id: 'entrada', rotulo: 'Como o dinheiro chega', pergunta: 'Por onde a prosperidade entra?', x: 500, y: 118, rot: 0, camada: 1 },
      { id: 'bloqueio', rotulo: 'O que bloqueia', pergunta: 'O que impede o dinheiro de fluir?', x: 300, y: 330, rot: 0, camada: 1 },
      { id: 'destrava', rotulo: 'O que destrava', pergunta: 'O que abre caminhos?', x: 700, y: 330, rot: 0, camada: 1 },
      { id: 'conselho', rotulo: 'Conselho prático', pergunta: 'Qual é o próximo passo?', x: 500, y: 528, rot: 0, camada: 1 },
    ],
    ordemDistribuicao: ['entrada', 'bloqueio', 'destrava', 'conselho'],
    ordemRevelacao: ['entrada', 'bloqueio', 'destrava', 'conselho'],
  },
  'previsao-mensal': {
    rotulo: 'Previsão do Mês', modalidadeNumerologia: 'previsao-mensal', quantidade: 5, larguraCarta: 108,
    formato: 'retangular', inclinacaoNatural: 4, deslocamentoNatural: 5,
    posicoes: [
      { id: 'tema', rotulo: 'Tema do mês', pergunta: 'Qual é a energia principal do mês?', x: 500, y: 150, rot: 0, camada: 1 },
      { id: 'semana-1', rotulo: '1ª semana', pergunta: 'Como o mês começa?', x: 200, y: 440, rot: 0, camada: 1 },
      { id: 'semana-2', rotulo: '2ª semana', pergunta: 'O que se desenvolve?', x: 400, y: 440, rot: 0, camada: 1 },
      { id: 'semana-3', rotulo: '3ª semana', pergunta: 'O que pede atenção?', x: 600, y: 440, rot: 0, camada: 1 },
      { id: 'semana-4', rotulo: '4ª semana', pergunta: 'Como o mês se encerra?', x: 800, y: 440, rot: 0, camada: 1 },
    ],
    ordemDistribuicao: ['semana-1', 'semana-2', 'semana-3', 'semana-4', 'tema'],
    ordemRevelacao: ['tema', 'semana-1', 'semana-2', 'semana-3', 'semana-4'],
  },
  'previsao-anual': mesaAnual('previsao-anual', 'Previsão do Ano', 'previsao-anual', 'neste ano'),
  'proximo-ano': mesaAnual('proximo-ano', 'Previsão para o Próximo Ano', 'proximo-ano', 'no próximo ano'),
  'portal-ano-novo': {
    rotulo: 'Portal de Ano Novo — O que fica, o que vai e o que vem', modalidadeNumerologia: 'portal-ano-novo', quantidade: 6, larguraCarta: 118,
    formato: 'retangular', inclinacaoNatural: 3.5, deslocamentoNatural: 5, sazonal: 'portal-ano-novo',
    legendas: [
      { texto: 'ENCERRAMENTO DO CICLO', x: 500, y: 32 },
      { texto: 'ABERTURA DO NOVO CICLO', x: 500, y: 330 },
    ],
    posicoes: [
      { id: 'licao', rotulo: 'Lição', pergunta: 'Qual lição eu deveria levar junto comigo para o próximo ano?', x: 280, y: 178, rot: 0, camada: 1 },
      { id: 'gratidao', rotulo: 'Gratidão', pergunta: 'Pelo que eu deveria ser mais grato no ano passado?', x: 500, y: 178, rot: 0, camada: 1 },
      { id: 'desapego', rotulo: 'Desapego', pergunta: 'Do que eu deveria abrir mão para ter um bom novo começo no próximo ano?', x: 720, y: 178, rot: 0, camada: 1 },
      { id: 'oportunidades', rotulo: 'Oportunidades', pergunta: 'Quais são as novas oportunidades que me aguardam no próximo ano?', x: 280, y: 466, rot: 0, camada: 1 },
      { id: 'foco', rotulo: 'Foco', pergunta: 'Em que eu deveria focar no próximo ano?', x: 500, y: 466, rot: 0, camada: 1 },
      { id: 'conselho', rotulo: 'Conselho', pergunta: 'Conselho para o próximo ano.', x: 720, y: 466, rot: 0, camada: 1 },
    ],
    ordemDistribuicao: ['licao', 'gratidao', 'desapego', 'oportunidades', 'foco', 'conselho'],
    ordemRevelacao: ['licao', 'gratidao', 'desapego', 'oportunidades', 'foco', 'conselho'],
  },
  'cruz-celta': {
    rotulo: 'Cruz Celta — autoconhecimento', modalidadeNumerologia: 'autoconhecimento', quantidade: 10, larguraCarta: 88,
    formato: 'retangular', inclinacaoNatural: 3, deslocamentoNatural: 3,
    posicoes: [
      { id: 'centro', rotulo: 'A situação', pergunta: 'Qual é o coração da questão?', x: 380, y: 320, rot: 0, camada: 1 },
      { id: 'cruza', rotulo: 'O que cruza', pergunta: 'O que atravessa o seu caminho?', x: 380, y: 320, rot: 90, camada: 2 },
      { id: 'base', rotulo: 'A base', pergunta: 'De onde isso vem?', x: 380, y: 515, rot: 0, camada: 1 },
      { id: 'passado', rotulo: 'Passado recente', pergunta: 'O que está ficando para trás?', x: 195, y: 320, rot: 0, camada: 1 },
      { id: 'coroa', rotulo: 'O que se busca', pergunta: 'Qual é o objetivo consciente?', x: 380, y: 125, rot: 0, camada: 1 },
      { id: 'futuro', rotulo: 'Futuro próximo', pergunta: 'O que se aproxima?', x: 565, y: 320, rot: 0, camada: 1 },
      { id: 'voce', rotulo: 'Você', pergunta: 'Como você se posiciona?', x: 820, y: 548, rot: 0, camada: 1 },
      { id: 'ambiente', rotulo: 'O ambiente', pergunta: 'Como as pessoas ao redor influenciam?', x: 820, y: 395, rot: 0, camada: 1 },
      { id: 'esperancas', rotulo: 'Esperanças e medos', pergunta: 'O que você deseja e teme?', x: 820, y: 242, rot: 0, camada: 1 },
      { id: 'resultado', rotulo: 'Resultado provável', pergunta: 'Para onde tudo tende a caminhar?', x: 820, y: 90, rot: 0, camada: 1 },
    ],
    ordemDistribuicao: ['centro', 'cruza', 'base', 'passado', 'coroa', 'futuro', 'voce', 'ambiente', 'esperancas', 'resultado'],
    ordemRevelacao: ['centro', 'cruza', 'base', 'passado', 'coroa', 'futuro', 'voce', 'ambiente', 'esperancas', 'resultado'],
  },
};

const MESA_PADRAO = 'tarot-online';

function obterMesa(id) {
  const m = MESAS[id];
  return m ? { id, ...m } : null;
}

function listarMesas() {
  return Object.keys(MESAS).map((id) => ({ id, rotulo: MESAS[id].rotulo, quantidade: MESAS[id].quantidade }));
}

/** Validação estrutural de uma mesa (usada nos testes e ao registrar mesas novas). */
function validarMesa(mesa) {
  const erros = [];
  const ids = mesa.posicoes.map((p) => p.id);
  if (mesa.posicoes.length !== mesa.quantidade) erros.push('quantidade diferente do número de posições');
  if (new Set(ids).size !== ids.length) erros.push('ids de posição repetidos');
  const ehPermutacao = (arr) => arr.length === ids.length && new Set(arr).size === ids.length && arr.every((x) => ids.includes(x));
  if (!ehPermutacao(mesa.ordemDistribuicao)) erros.push('ordemDistribuicao não contém todas as posições exatamente uma vez');
  if (!ehPermutacao(mesa.ordemRevelacao)) erros.push('ordemRevelacao não contém todas as posições exatamente uma vez');
  if (!['retangular', 'oval', 'circular'].includes(mesa.formato)) erros.push('formato inválido');
  const w = mesa.larguraCarta;
  const h = w * PROPORCAO_CARTA;
  mesa.posicoes.forEach((p) => {
    if (!p.rotulo || !p.pergunta) erros.push(`${p.id}: rótulo/pergunta ausentes`);
    const girada = Math.abs(p.rot % 180) === 90;
    const meiaL = (girada ? h : w) / 2;
    const meiaA = (girada ? w : h) / 2;
    if (p.x - meiaL < 0 || p.x + meiaL > PLANO.largura || p.y - meiaA < 0 || p.y + meiaA > PLANO.altura) {
      erros.push(`${p.id}: carta sai da toalha`);
    }
  });
  // Sobreposição só é permitida entre camadas diferentes (ex.: a carta que cruza na Cruz Celta).
  for (let i = 0; i < mesa.posicoes.length; i += 1) {
    for (let j = i + 1; j < mesa.posicoes.length; j += 1) {
      const a = mesa.posicoes[i]; const b = mesa.posicoes[j];
      if (a.camada !== b.camada) continue;
      const sobrepoe = Math.abs(a.x - b.x) < w && Math.abs(a.y - b.y) < h;
      if (sobrepoe) erros.push(`${a.id} e ${b.id} se sobrepõem`);
    }
  }
  return { ok: erros.length === 0, erros };
}

/** Número pseudoaleatório determinístico em [-1, 1] a partir de texto (para irregularidades visuais). */
function ruido(texto) {
  const h = crypto.createHash('sha256').update(texto).digest();
  return (h.readUInt32BE(0) / 0xffffffff) * 2 - 1;
}

/**
 * Coordenadas finais de cada carta com pequenas irregularidades naturais.
 * Determinístico a partir do id da tiragem: a mesa reaparece IDÊNTICA quando reaberta.
 * (As irregularidades são só visuais; não têm relação nenhuma com o sorteio.)
 */
function posicionarComNaturalidade(mesa, tiragemId) {
  return mesa.posicoes.map((p) => ({
    ...p,
    x: Math.round((p.x + ruido(`${tiragemId}|${p.id}|x`) * mesa.deslocamentoNatural) * 10) / 10,
    y: Math.round((p.y + ruido(`${tiragemId}|${p.id}|y`) * mesa.deslocamentoNatural) * 10) / 10,
    rot: Math.round((p.rot + ruido(`${tiragemId}|${p.id}|r`) * mesa.inclinacaoNatural) * 10) / 10 + 0, // "+ 0" evita -0 (o JSON não guarda -0)
  }));
}

module.exports = {
  PLANO,
  PROPORCAO_CARTA,
  MESAS,
  MESA_PADRAO,
  obterMesa,
  listarMesas,
  validarMesa,
  posicionarComNaturalidade,
};
