'use strict';
/**
 * Módulo 06 — Catálogo inicial de 24 receitas.
 *
 *   4 limpeza e encerramento · 4 prosperidade e abundância · 4 abertura de caminhos ·
 *   3 amor-próprio e autoestima · 3 equilíbrio e serenidade · 3 coragem e confiança ·
 *   3 renovação e criatividade
 *
 * Toda receita usa 1 litro de água, infusão morna e somente ingredientes do banco.
 * O texto do preparo e do uso é gerado aqui, de forma fixa, e faz parte da "assinatura"
 * da receita: qualquer mudança no texto ou nas quantidades invalida a aprovação.
 *
 * Status: uma receita só é entregue ao consulente quando consta em ./aprovacoes.json com a
 * mesma versão e a mesma assinatura (ver ./catalogo.js).
 */

const { INGREDIENTES, COMUNS, quantidadeTexto } = require('./ingredientes');

const AGUA = { litros: 1, texto: '1 litro de água filtrada' };

// ordem de inclusão: ramos e folhas firmes → flores secas → pétalas frescas
const ORDEM_INCLUSAO = { 'ramos com folhas, frescos': 1, 'folhas secas (culinárias)': 1, 'folhas frescas picadas': 1, 'folhas frescas': 2, 'folhas secas': 2, 'folhas e flores secas': 2, 'flores secas': 2, 'pétalas frescas': 3 };

function listaNatural(itens) {
  return itens.length > 1 ? `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}` : itens[0];
}

function montar(d) {
  const ings = d.ingredientes.map(([id, valor]) => {
    const ing = INGREDIENTES[id];
    if (!ing) throw new Error(`Receita ${d.id}: ingrediente desconhecido ${id}`);
    if (valor < ing.quantidades.min || valor > ing.quantidades.max) throw new Error(`Receita ${d.id}: quantidade fora do permitido para ${id}`);
    const q = quantidadeTexto(id, valor);
    return { id, valor, quantidade: q.curta, frase: q.frase, comArtigo: q.nomeComArtigo, nome: ing.nome, parte: ing.parte };
  });
  const grupos = [1, 2, 3].map((g) => ings.filter((i) => (ORDEM_INCLUSAO[i.parte] || 2) === g).map((i) => i.comArtigo));
  const temFresco = ings.some((i) => /fresc/.test(i.parte));
  const ordemTexto = grupos.filter((g) => g.length).map((g, k, arr) => `${k === 0 ? (arr.length > 1 ? 'primeiro' : '') : k === arr.length - 1 ? 'e, por último,' : 'depois'} ${listaNatural(g)}`.trim()).join(', ').replace(', e, por último,', ' e, por último,');
  const preparo = [
    `Separe os ingredientes: ${listaNatural(ings.map((i) => i.frase))}.${temFresco ? ' Lave bem as ervas frescas e as pétalas em água corrente.' : ''}`,
    `Coloque ${AGUA.texto} em uma panela limpa.`,
    'Aqueça até ferver e desligue o fogo.',
    `Com o fogo já desligado, acrescente ${ordemTexto}.`,
    `Tampe a panela e deixe em infusão por ${d.tempoInfusao} minutos.`,
    'Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.',
    'Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.',
  ];
  const enxague = d.enxague === 'recomendado'
    ? 'Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.'
    : 'Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.';
  const uso = [
    'Faça primeiro o seu banho habitual, com água e sabonete.',
    'Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.',
    'Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.',
    enxague,
    'Seque-se com uma toalha limpa, com toques leves, sem esfregar.',
    'Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.',
  ];
  const contraindicacoes = [...new Set(ings.flatMap((i) => INGREDIENTES[i.id].contraindicacoes))];
  const restricoes = [...new Set(ings.flatMap((i) => INGREDIENTES[i.id].restricoes))];
  const cuidados = [
    'Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.',
    ...COMUNS,
    ...contraindicacoes,
    ...restricoes,
    'Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.',
    'Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.',
    'Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.',
  ];
  const alternativas = ings.map((i) => ({ ingrediente: i.id, substitutos: INGREDIENTES[i.id].alternativas.filter((a) => !ings.some((x) => x.id === a)) })).filter((a) => a.substitutos.length);
  return Object.freeze({
    id: d.id, versao: d.versao || '1.0.0', nome: d.nome, categoria: d.categoria, emblema: d.emblema,
    finalidadeSimbolica: d.finalidadeSimbolica, finalidades: d.finalidades || {}, dimensoes: d.dimensoes || {},
    ingredientes: ings.map(({ id, valor, quantidade }) => ({ id, valor, quantidade })),
    agua: AGUA, metodo: 'infusão', tempoInfusao: d.tempoInfusao, temperatura: 'morna (confortável ao toque)',
    preparo, uso, enxague, contraindicacoes, restricoes, cuidados, alternativas,
    riscoIrritacao: ings.some((i) => INGREDIENTES[i.id].riscoIrritacao !== 'baixo') ? 'moderado' : 'baixo',
  });
}

const DEFINICOES = [
  // ---------------------------------------------------------------- limpeza e encerramento (4)
  { id: 'lim-01', nome: 'Banho de encerramento com rosas brancas e louro', categoria: 'limpeza', emblema: 'das Rosas Brancas e do Louro',
    finalidadeSimbolica: 'Fechar um ciclo com reconhecimento e paz.', finalidades: { encerramento: 3, renovacao: 1, superacao: 1 },
    ingredientes: [['rosa-branca', 1], ['louro', 2], ['alecrim', 1]], tempoInfusao: 10, enxague: 'recomendado' },
  { id: 'lim-02', nome: 'Banho de desapego sereno', categoria: 'limpeza', emblema: 'da Camomila e da Lavanda',
    finalidadeSimbolica: 'Soltar apegos emocionais sem pressa e sem culpa.', finalidades: { desapego: 3, serenidade: 2, encerramento: 1 },
    ingredientes: [['camomila', 1], ['lavanda', 1], ['rosa-branca', 1]], tempoInfusao: 10, enxague: 'opcional' },
  { id: 'lim-03', nome: 'Banho de clareza para recomeçar', categoria: 'limpeza', emblema: 'do Alecrim',
    finalidadeSimbolica: 'Limpar o excesso de pensamentos e enxergar prioridades.', finalidades: { clareza: 3, organizacao: 2, renovacao: 1 },
    ingredientes: [['alecrim', 2], ['manjericao', 8], ['hortela', 4]], tempoInfusao: 10, enxague: 'recomendado' },
  { id: 'lim-04', nome: 'Banho suave de cuidar e soltar', categoria: 'limpeza', emblema: 'da Malva e da Calêndula',
    finalidadeSimbolica: 'Encerrar com gentileza um período difícil, cuidando de si.', finalidades: { encerramento: 2, 'amor-proprio': 2, desapego: 2, serenidade: 1 },
    ingredientes: [['malva', 1], ['calendula', 1], ['rosa-branca', 1]], tempoInfusao: 10, enxague: 'opcional' },

  // ---------------------------------------------------------------- prosperidade e abundância (4)
  { id: 'pro-01', nome: 'Banho de prosperidade com manjericão e louro', categoria: 'prosperidade', emblema: 'do Manjericão e do Louro',
    finalidadeSimbolica: 'Atrair abundância com trabalho consistente.', dimensoes: { financeira: 3, profissional: 2, estabilidade: 1 },
    ingredientes: [['manjericao', 10], ['louro', 2], ['rosa-amarela', 1]], tempoInfusao: 10, enxague: 'recomendado' },
  { id: 'pro-02', nome: 'Banho de brilho e abundância', categoria: 'prosperidade', emblema: 'do Girassol',
    finalidadeSimbolica: 'Reconhecer o próprio valor e deixar o trabalho ser visto.', dimensoes: { reconhecimento: 3, financeira: 1, confianca: 2 },
    ingredientes: [['girassol', 1], ['calendula', 1], ['rosa-amarela', 1]], tempoInfusao: 10, enxague: 'opcional' },
  { id: 'pro-03', nome: 'Banho de prosperidade em movimento', categoria: 'prosperidade', emblema: 'do Capim-Limão e do Manjericão',
    finalidadeSimbolica: 'Movimentar recursos e iniciativas que estavam paradas.', dimensoes: { empreendedorismo: 3, financeira: 2, oportunidades: 1 },
    ingredientes: [['manjericao', 10], ['capim-limao', 1], ['hortela', 4]], tempoInfusao: 10, enxague: 'recomendado' },
  { id: 'pro-04', nome: 'Banho de colheita estável', categoria: 'prosperidade', emblema: 'do Louro e das Rosas Amarelas',
    finalidadeSimbolica: 'Consolidar o que foi conquistado e construir base sólida.', dimensoes: { estabilidade: 3, organizacao: 2, financeira: 2 },
    ingredientes: [['louro', 2], ['alecrim', 1], ['rosa-amarela', 1]], tempoInfusao: 10, enxague: 'recomendado' },

  // ---------------------------------------------------------------- abertura de caminhos (4)
  { id: 'abr-01', nome: 'Banho de abertura de caminhos ao sol', categoria: 'abertura', emblema: 'do Manjericão e do Girassol',
    finalidadeSimbolica: 'Abrir-se a oportunidades novas com ânimo.', dimensoes: { oportunidades: 3, confianca: 1, profissional: 1 },
    ingredientes: [['manjericao', 10], ['alecrim', 1], ['girassol', 1]], tempoInfusao: 10, enxague: 'recomendado' },
  { id: 'abr-02', nome: 'Banho de caminhos frescos', categoria: 'abertura', emblema: 'da Hortelã e da Calêndula',
    finalidadeSimbolica: 'Renovar a energia para começar algo diferente.', dimensoes: { oportunidades: 2, criatividade: 2, autonomia: 2 },
    ingredientes: [['hortela', 4], ['capim-limao', 1], ['calendula', 1]], tempoInfusao: 10, enxague: 'recomendado' },
  { id: 'abr-03', nome: 'Banho de passagem com louro e lavanda', categoria: 'abertura', emblema: 'do Louro e da Lavanda',
    finalidadeSimbolica: 'Atravessar portas novas com calma e firmeza.', dimensoes: { oportunidades: 2, profissional: 2, organizacao: 1, reconhecimento: 1 },
    ingredientes: [['louro', 2], ['manjericao', 8], ['lavanda', 1]], tempoInfusao: 10, enxague: 'recomendado' },
  { id: 'abr-04', nome: 'Banho de encontros e boas portas', categoria: 'abertura', emblema: 'das Rosas Amarelas e da Melissa',
    finalidadeSimbolica: 'Abrir caminhos nas relações e nas parcerias.', dimensoes: { amor: 2, oportunidades: 2, empreendedorismo: 1 },
    ingredientes: [['rosa-amarela', 1], ['erva-cidreira', 1], ['manjericao', 8]], tempoInfusao: 10, enxague: 'opcional' },

  // ---------------------------------------------------------------- amor-próprio e autoestima (3)
  { id: 'amp-01', nome: 'Banho de amor-próprio com rosas', categoria: 'amor-proprio', emblema: 'das Rosas Cor-de-Rosa',
    finalidadeSimbolica: 'Acolher a si mesma(o) com delicadeza.', finalidades: { 'amor-proprio': 3, serenidade: 1, confianca: 1 }, dimensoes: { amor: 2, confianca: 2 },
    ingredientes: [['rosa-rosa', 1], ['camomila', 1], ['lavanda', 1]], tempoInfusao: 10, enxague: 'opcional' },
  { id: 'amp-02', nome: 'Banho de afeto e cuidado', categoria: 'amor-proprio', emblema: 'da Malva e das Rosas',
    finalidadeSimbolica: 'Cuidar das próprias feridas emocionais com gentileza.', finalidades: { 'amor-proprio': 3, desapego: 1, encerramento: 1 }, dimensoes: { amor: 3 },
    ingredientes: [['rosa-rosa', 1], ['malva', 1], ['calendula', 1]], tempoInfusao: 10, enxague: 'opcional' },
  { id: 'amp-03', nome: 'Banho de reconciliação consigo', categoria: 'amor-proprio', emblema: 'da Melissa e das Rosas',
    finalidadeSimbolica: 'Fazer as pazes com a própria história.', finalidades: { 'amor-proprio': 2, serenidade: 2, encerramento: 1 }, dimensoes: { amor: 2, estabilidade: 1 },
    ingredientes: [['rosa-rosa', 1], ['erva-cidreira', 1], ['rosa-branca', 1]], tempoInfusao: 10, enxague: 'opcional' },

  // ---------------------------------------------------------------- equilíbrio e serenidade (3)
  { id: 'equ-01', nome: 'Banho de serenidade', categoria: 'equilibrio', emblema: 'da Camomila e da Melissa',
    finalidadeSimbolica: 'Acalmar a mente e o coração depois de um período agitado.', finalidades: { serenidade: 3, clareza: 1 }, dimensoes: { estabilidade: 2, organizacao: 1 },
    ingredientes: [['camomila', 1], ['erva-cidreira', 1], ['lavanda', 1]], tempoInfusao: 10, enxague: 'opcional' },
  { id: 'equ-02', nome: 'Banho de equilíbrio e descanso', categoria: 'equilibrio', emblema: 'da Lavanda e da Malva',
    finalidadeSimbolica: 'Reencontrar o próprio ritmo.', finalidades: { serenidade: 2, organizacao: 2, desapego: 1 }, dimensoes: { estabilidade: 2, organizacao: 2 },
    ingredientes: [['lavanda', 1], ['malva', 1], ['rosa-branca', 1]], tempoInfusao: 10, enxague: 'opcional' },
  { id: 'equ-03', nome: 'Banho da calma simples', categoria: 'equilibrio', emblema: 'da Camomila',
    finalidadeSimbolica: 'Desacelerar com o mínimo de ingredientes.', finalidades: { serenidade: 3, 'amor-proprio': 1 }, dimensoes: { estabilidade: 2 },
    ingredientes: [['camomila', 2], ['malva', 1]], tempoInfusao: 10, enxague: 'opcional' },

  // ---------------------------------------------------------------- coragem e confiança (3)
  { id: 'cor-01', nome: 'Banho de coragem solar', categoria: 'coragem', emblema: 'do Alecrim e do Girassol',
    finalidadeSimbolica: 'Recuperar a confiança para agir.', finalidades: { confianca: 3, superacao: 2 }, dimensoes: { confianca: 3, autonomia: 1, empreendedorismo: 1 },
    ingredientes: [['alecrim', 1], ['louro', 2], ['girassol', 1]], tempoInfusao: 10, enxague: 'recomendado' },
  { id: 'cor-02', nome: 'Banho de firmeza luminosa', categoria: 'coragem', emblema: 'da Calêndula e das Rosas Amarelas',
    finalidadeSimbolica: 'Superar padrões de autossabotagem com otimismo.', finalidades: { superacao: 3, confianca: 2, renovacao: 1 }, dimensoes: { confianca: 2, reconhecimento: 2 },
    ingredientes: [['calendula', 1], ['alecrim', 1], ['rosa-amarela', 1]], tempoInfusao: 10, enxague: 'recomendado' },
  { id: 'cor-03', nome: 'Banho de passo firme', categoria: 'coragem', emblema: 'do Louro e da Hortelã',
    finalidadeSimbolica: 'Ganhar ânimo e autonomia para decidir.', finalidades: { confianca: 2, superacao: 2, clareza: 1 }, dimensoes: { autonomia: 3, confianca: 2 },
    ingredientes: [['louro', 2], ['hortela', 4], ['girassol', 1]], tempoInfusao: 10, enxague: 'recomendado' },

  // ---------------------------------------------------------------- renovação e criatividade (3)
  { id: 'ren-01', nome: 'Banho de renovação vibrante', categoria: 'renovacao', emblema: 'da Hortelã e da Calêndula',
    finalidadeSimbolica: 'Renovar o ânimo e a vontade de começar.', finalidades: { renovacao: 3, clareza: 1 }, dimensoes: { criatividade: 2, oportunidades: 1 },
    ingredientes: [['hortela', 4], ['alecrim', 1], ['calendula', 1]], tempoInfusao: 10, enxague: 'recomendado' },
  { id: 'ren-02', nome: 'Banho de criatividade em flor', categoria: 'renovacao', emblema: 'do Girassol e da Lavanda',
    finalidadeSimbolica: 'Despertar ideias e expressão pessoal.', finalidades: { renovacao: 2, clareza: 1 }, dimensoes: { criatividade: 3, reconhecimento: 1 },
    ingredientes: [['girassol', 1], ['lavanda', 1], ['capim-limao', 1]], tempoInfusao: 10, enxague: 'recomendado' },
  { id: 'ren-03', nome: 'Banho de frescor e leveza', categoria: 'renovacao', emblema: 'da Melissa e da Hortelã',
    finalidadeSimbolica: 'Arejar a rotina e recomeçar com leveza.', finalidades: { renovacao: 2, serenidade: 1, desapego: 1 }, dimensoes: { criatividade: 1, oportunidades: 1, autonomia: 1 },
    ingredientes: [['erva-cidreira', 1], ['hortela', 4], ['rosa-amarela', 1]], tempoInfusao: 10, enxague: 'opcional' },
];

const RECEITAS = Object.freeze(Object.fromEntries(DEFINICOES.map((d) => [d.id, montar(d)])));

const CATEGORIAS = Object.freeze({
  limpeza: 'Limpeza e encerramento de ciclos',
  prosperidade: 'Prosperidade e abundância',
  abertura: 'Abertura de caminhos',
  'amor-proprio': 'Amor-próprio e autoestima',
  equilibrio: 'Equilíbrio e serenidade',
  coragem: 'Coragem e confiança',
  renovacao: 'Renovação e criatividade',
});

module.exports = { RECEITAS, CATEGORIAS };
