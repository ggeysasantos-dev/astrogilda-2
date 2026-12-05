'use strict';
/**
 * Regras interpretativas por modalidade (mesa). O motor é um só; cada modalidade informa:
 *  - papeis         papel simbólico de cada posição (passado, desafio, recurso, conselho...)
 *  - eixos          pares de posições que dialogam de forma especial e como (causa, espelho...)
 *  - campoFicha     aspecto da vida em foco (amor, carreira, dinheiro...)
 *  - indicadores    números do Módulo 01 mais pertinentes
 *  - regras         orientações específicas para a escrita
 *  - entrega        seções do resultado, agrupamentos e tamanho das respostas
 *
 * Mesas futuras: acrescente uma entrada. Se a mesa não tiver entrada, o motor deduz os papéis
 * pelos ids das posições e usa a entrega padrão — nada quebra.
 */

const ORDEM_PAPEL = Object.freeze({
  passado: 1, base: 2, tema: 2, eu: 3, outro: 3, externo: 3, oculto: 3, presente: 4, desafio: 5, recurso: 5,
  meta: 5, esperancas: 6, futuro: 7, resultado: 8, conselho: 9, periodo: 10,
  licao: 1, gratidao: 2, desapego: 3, oportunidade: 7, foco: 8,
});

const DESCRICAO_PAPEL = Object.freeze({
  passado: 'o que ficou para trás e ainda pesa ou ensina', base: 'a raiz da situação', tema: 'a energia que atravessa todo o período',
  eu: 'a postura da própria pessoa', outro: 'o que chega de fora ou do outro', externo: 'as influências do ambiente',
  oculto: 'o que ainda não está consciente', presente: 'o momento atual', desafio: 'o ponto de atrito',
  recurso: 'o que está a favor', meta: 'o que se busca', esperancas: 'desejos e receios', futuro: 'a tendência',
  resultado: 'para onde tudo tende', conselho: 'a orientação prática', periodo: 'um trecho do período consultado',
  licao: 'o aprendizado do ciclo que termina, a levar para o próximo', gratidao: 'o que merece reconhecimento no ano que passou',
  desapego: 'o que pede para ser revisto ou deixado para trás', oportunidade: 'as possibilidades que se abrem no novo ciclo',
  foco: 'a prioridade central do novo ciclo',
});

/** Campo da ficha mais útil para cada papel. */
const CAMPO_DO_PAPEL = Object.freeze({
  passado: 'aprendizados', base: 'aprendizados', tema: 'fundamental', eu: 'desenvolvimentoPessoal', outro: 'relacionamentos',
  externo: 'relacionamentos', oculto: 'resistencias', presente: 'normal', desafio: 'bloqueios', recurso: 'oportunidades',
  meta: 'oportunidades', esperancas: 'resistencias', futuro: 'recomecos', resultado: 'recomecos', conselho: 'conselhos',
  periodo: 'normal',
  licao: 'aprendizados', gratidao: 'luz', desapego: 'resistencias', oportunidade: 'oportunidades', foco: 'desenvolvimentoPessoal',
});

const ENTREGA_PADRAO = Object.freeze({
  secoes: ['narrativa', 'leituras', 'combinacoes', 'numerologia', 'sintese', 'conselho'],
  agrupamentos: null,
  leituraMin: 260,
  leituraMax: 1500,
});

function mensal() {
  const papeis = { tema: 'tema' };
  for (let s = 1; s <= 4; s += 1) papeis[`semana-${s}`] = 'periodo';
  return papeis;
}
function anual() {
  const papeis = { tema: 'tema' };
  for (let m = 1; m <= 12; m += 1) papeis[`mes-${String(m).padStart(2, '0')}`] = 'periodo';
  return papeis;
}
const TRIMESTRES = [
  { id: 't1', rotulo: '1º trimestre (janeiro a março)', posicoes: ['mes-01', 'mes-02', 'mes-03'] },
  { id: 't2', rotulo: '2º trimestre (abril a junho)', posicoes: ['mes-04', 'mes-05', 'mes-06'] },
  { id: 't3', rotulo: '3º trimestre (julho a setembro)', posicoes: ['mes-07', 'mes-08', 'mes-09'] },
  { id: 't4', rotulo: '4º trimestre (outubro a dezembro)', posicoes: ['mes-10', 'mes-11', 'mes-12'] },
];

const REGRAS_ANUAIS = [
  'Cada mês é uma tendência simbólica, não uma agenda de acontecimentos. Não diga que algo "vai acontecer em março".',
  'Use o tema do ano como fio condutor e mostre como ele se transforma ao longo dos trimestres.',
  'Para 13 cartas, seja densa e econômica: cada mês em um parágrafo, sem repetir ideias de outros meses.',
];

const MODALIDADES = {
  'tarot-do-dia': {
    papeis: { dia: 'presente' }, eixos: [], campoFicha: 'conselhos',
    indicadores: ['diaPessoal', 'mesPessoal', 'anoPessoalPeriodo'],
    regras: ['Uma única carta: aprofunde simbolismo, luz, sombra e um gesto prático para o dia.'],
    entrega: { secoes: ['leituras', 'numerologia', 'conselho'], leituraMin: 500, leituraMax: 2200 },
  },
  'tres-cartas': {
    papeis: { passado: 'passado', presente: 'presente', futuro: 'futuro' },
    eixos: [['passado', 'presente', 'causa'], ['presente', 'futuro', 'transicao']],
    campoFicha: 'desenvolvimentoPessoal', indicadores: ['caminhoDeVida', 'anoPessoalPeriodo', 'pinaculos'],
    regras: ['Construa a leitura como uma linha do tempo: o passado explica o presente, e o presente prepara a tendência.'],
    entrega: { leituraMin: 380 },
  },
  'tarot-online': {
    papeis: { agora: 'presente', influencia: 'externo', oculto: 'oculto', visto: 'desafio', desafio: 'desafio', forca: 'recurso', caminho: 'futuro', conselho: 'conselho' },
    eixos: [['desafio', 'forca', 'tensao'], ['agora', 'caminho', 'transicao'], ['oculto', 'visto', 'espelho'], ['desafio', 'conselho', 'resolucao']],
    campoFicha: 'desenvolvimentoPessoal', indicadores: ['caminhoDeVida', 'alma', 'anoPessoalPeriodo', 'arcanoNascimento', 'desafios'],
    regras: ['Leitura geral: equilibre vida afetiva, trabalho e desenvolvimento pessoal conforme as cartas indicarem, sem forçar todas as áreas.'],
  },
  amor: {
    papeis: { voce: 'eu', momento: 'presente', chega: 'outro', favorece: 'recurso', cuidado: 'desafio', conselho: 'conselho' },
    eixos: [['voce', 'chega', 'espelho'], ['cuidado', 'favorece', 'tensao'], ['cuidado', 'conselho', 'resolucao']],
    campoFicha: 'amor', indicadores: ['alma', 'personalidade', 'anoPessoalPeriodo', 'arcanoAnual'],
    regras: [
      'Não afirme sentimentos, intenções ou atitudes de outra pessoa como fato; fale de dinâmicas e possibilidades.',
      'Não determine traição, reconciliação, casamento ou gravidez.',
      'Sirva tanto para quem está em uma relação quanto para quem não está; não presuma estado civil.',
    ],
  },
  carreira: {
    papeis: { situacao: 'presente', talentos: 'recurso', desafio: 'desafio', oportunidade: 'recurso', tendencia: 'futuro' },
    eixos: [['talentos', 'desafio', 'tensao'], ['situacao', 'tendencia', 'transicao'], ['desafio', 'oportunidade', 'resolucao']],
    campoFicha: 'carreira', indicadores: ['expressao', 'caminhoDeVida', 'pinaculos', 'desafios', 'anoPessoalPeriodo'],
    regras: ['Não garanta aprovação, promoção, demissão ou resultado de processo seletivo; fale de tendências e de posicionamento.'],
  },
  dinheiro: {
    papeis: { entrada: 'recurso', bloqueio: 'desafio', destrava: 'recurso', conselho: 'conselho' },
    eixos: [['bloqueio', 'destrava', 'resolucao'], ['bloqueio', 'conselho', 'resolucao']],
    campoFicha: 'dinheiro', indicadores: ['expressao', 'desafios', 'anoPessoalPeriodo', 'caminhoDeVida'],
    regras: ['Não indique investimentos, valores ou ganhos garantidos; fale de comportamento, hábitos e decisões, e sugira apoio profissional para decisões financeiras importantes.'],
  },
  'previsao-mensal': {
    papeis: mensal(), eixos: [['semana-1', 'semana-4', 'transicao']],
    campoFicha: 'trabalho', indicadores: ['mesPessoal', 'anoPessoalPeriodo'],
    regras: ['Cada semana é tendência simbólica, não agenda. Mostre como o tema do mês evolui.'],
  },
  'previsao-anual': {
    papeis: anual(), eixos: [['mes-01', 'mes-12', 'transicao']],
    campoFicha: 'desenvolvimentoPessoal', indicadores: ['anoPessoalPeriodo', 'anoPessoalAnterior', 'arcanoAnual', 'pinaculos', 'caminhoDeVida'],
    regras: REGRAS_ANUAIS,
    entrega: { secoes: ['narrativa', 'leituras', 'trimestres', 'combinacoes', 'numerologia', 'sintese', 'conselho'], agrupamentos: TRIMESTRES, leituraMin: 200, leituraMax: 900 },
  },
  'proximo-ano': {
    papeis: anual(), eixos: [['mes-01', 'mes-12', 'transicao']],
    campoFicha: 'desenvolvimentoPessoal', indicadores: ['anoPessoalPeriodo', 'anoPessoalAtual', 'arcanoAnual', 'pinaculos', 'caminhoDeVida'],
    regras: REGRAS_ANUAIS,
    entrega: { secoes: ['narrativa', 'leituras', 'trimestres', 'combinacoes', 'numerologia', 'sintese', 'conselho'], agrupamentos: TRIMESTRES, leituraMin: 200, leituraMax: 900 },
  },
  'portal-ano-novo': {
    papeis: { licao: 'licao', gratidao: 'gratidao', desapego: 'desapego', oportunidades: 'oportunidade', foco: 'foco', conselho: 'conselho' },
    // Alquimia específica de Ano Novo: pares analisados prioritariamente (sempre entram na leitura).
    eixos: [
      { a: 'licao', b: 'gratidao', tipo: 'complementacao', rotulo: 'Aprendizado e reconhecimento', prioritario: true },
      { a: 'licao', b: 'desapego', tipo: 'causa-consequencia', rotulo: 'Aprendizado e desapego', prioritario: true },
      { a: 'desapego', b: 'oportunidades', tipo: 'transicao', rotulo: 'Encerramento e oportunidade', prioritario: true },
      { a: 'oportunidades', b: 'foco', tipo: 'complementacao', rotulo: 'Oportunidade e direcionamento', prioritario: true },
      { a: 'foco', b: 'conselho', tipo: 'reforco', rotulo: 'Foco e conselho', prioritario: true },
      { a: 'licao', b: 'oportunidades', tipo: 'continuidade', rotulo: 'Aprendizado aplicado ao novo ciclo', prioritario: true },
      { a: 'gratidao', b: 'foco', tipo: 'continuidade', rotulo: 'Recursos anteriores aplicados ao futuro', prioritario: true },
      { a: 'desapego', b: 'conselho', tipo: 'resolucao', rotulo: 'Transformação e orientação', prioritario: true },
    ],
    campoFicha: 'desenvolvimentoPessoal',
    indicadores: ['caminhoDeVida', 'expressao', 'alma', 'desafios', 'anoPessoalEncerramento', 'anoPessoalPeriodo', 'arcanoAnual', 'anoUniversal'],
    regras: [
      'Responda exatamente às seis perguntas, na ordem. Não as substitua por previsões mensais nem acrescente perguntas.',
      'Gratidão: não invente acontecimentos do ano passado; ofereça aspectos que a pessoa possa reconhecer e valorizar ("talvez você perceba...").',
      'Desapego: fale do que precisa ser revisto simbolicamente (apegos, medos, hábitos, crenças). Não recomende rompimentos nem decisões irreversíveis.',
      'Oportunidades: não garanta acontecimentos; mostre como reconhecer e favorecer as possibilidades.',
      'Não force interpretações positivas; preserve e explique as contradições simbólicas relevantes.',
    ],
    entrega: {
      formato: 'portal-ano-novo',
      secoes: ['abertura', 'mesa', 'transicao', 'respostas', 'alquimia', 'resumo', 'palavra', 'mensagem'],
      leituraMin: 400, leituraMax: 2200,
    },
  },
  'cruz-celta': {
    papeis: { centro: 'presente', cruza: 'desafio', base: 'base', passado: 'passado', coroa: 'meta', futuro: 'futuro', voce: 'eu', ambiente: 'externo', esperancas: 'esperancas', resultado: 'resultado' },
    eixos: [['centro', 'cruza', 'tensao'], ['passado', 'centro', 'causa'], ['centro', 'futuro', 'transicao'], ['base', 'coroa', 'espelho'], ['esperancas', 'resultado', 'espelho']],
    campoFicha: 'desenvolvimentoPessoal', indicadores: ['caminhoDeVida', 'expressao', 'alma', 'personalidade', 'desafios', 'pinaculos', 'arcanoNascimento', 'anoPessoalPeriodo'],
    regras: ['A carta que cruza não é necessariamente negativa: é o que atravessa a situação. Leia as duas cartas centrais como um par.'],
  },
};

function papelDeduzido(posicaoId) {
  const id = String(posicaoId);
  if (/conselho/.test(id)) return 'conselho';
  if (/desafio|cuidado|bloqueio|cruza|obstaculo/.test(id)) return 'desafio';
  if (/oculto|inconsciente/.test(id)) return 'oculto';
  if (/forca|favorece|destrava|talento|oportunidade|recurso/.test(id)) return 'recurso';
  if (/passado/.test(id)) return 'passado';
  if (/futuro|tendencia|caminho/.test(id)) return 'futuro';
  if (/resultado/.test(id)) return 'resultado';
  if (/tema/.test(id)) return 'tema';
  if (/mes-|semana-|dia-/.test(id)) return 'periodo';
  return 'presente';
}

/** Regras completas para uma mesa (com padrões para mesas futuras sem configuração). */
function regrasDaMesa(mesaId, posicaoIds = []) {
  const m = MODALIDADES[mesaId] || {};
  const papeis = {};
  posicaoIds.forEach((id) => { papeis[id] = (m.papeis && m.papeis[id]) || papelDeduzido(id); });
  const eixos = (m.eixos || []).map((e) => (Array.isArray(e) ? { a: e[0], b: e[1], tipoEixo: e[2] } : { ...e }));
  return {
    mesaId,
    papeis,
    eixos,
    campoFicha: m.campoFicha || 'desenvolvimentoPessoal',
    indicadores: m.indicadores || ['caminhoDeVida', 'anoPessoalPeriodo', 'arcanoNascimento'],
    regras: m.regras || [],
    entrega: { ...ENTREGA_PADRAO, ...(m.entrega || {}) },
    configurada: Boolean(MODALIDADES[mesaId]),
  };
}

module.exports = {
  ORDEM_PAPEL,
  DESCRICAO_PAPEL,
  CAMPO_DO_PAPEL,
  MODALIDADES,
  TRIMESTRES,
  papelDeduzido,
  regrasDaMesa,
};
