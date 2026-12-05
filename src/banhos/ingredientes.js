'use strict';
/**
 * Módulo 06 — Banco de ingredientes dos banhos ritualísticos.
 *
 * Critérios de inclusão adotados neste banco:
 *   - plantas de uso doméstico e culinário comum no Brasil, de identificação fácil;
 *   - somente partes secas ou frescas inteiras (NUNCA óleos essenciais concentrados);
 *   - nada de sal grosso, canela, cravo, cascas cítricas, arruda, guiné, espada-de-são-jorge,
 *     comigo-ninguém-pode ou qualquer planta tóxica ou sabidamente irritante;
 *   - quantidades baixas, sempre em infusão morna diluída em 1 litro de água.
 *
 * IMPORTANTE: a correspondência simbólica NÃO autoriza o uso na pele. O uso depende da receita
 * estar aprovada (ver ./aprovacoes.json) e das restrições informadas pelo consulente.
 *
 * Referências gerais usadas na triagem (a conferência da monografia de cada planta faz parte da
 * revisão profissional que aprova as receitas):
 *   R1  ANVISA. Formulário de Fitoterápicos da Farmacopeia Brasileira, 2ª edição, 2021.
 *   R2  ANVISA. Memento Fitoterápico da Farmacopeia Brasileira, 1ª edição, 2016.
 *   R3  EMA/HMPC. European Union herbal monographs (monografias de uso tradicional).
 *   R4  Literatura dermatológica sobre dermatite de contato por Asteraceae (lactonas sesquiterpênicas).
 */

const REFERENCIAS = Object.freeze({
  R1: 'ANVISA. Formulário de Fitoterápicos da Farmacopeia Brasileira, 2ª ed., 2021.',
  R2: 'ANVISA. Memento Fitoterápico da Farmacopeia Brasileira, 1ª ed., 2016.',
  R3: 'EMA/HMPC. European Union herbal monographs.',
  R4: 'Literatura dermatológica sobre dermatite de contato por plantas da família Asteraceae.',
});

/** Famílias botânicas usadas para respeitar alergias informadas pelo consulente. */
const FAMILIAS = Object.freeze({
  asteraceae: 'Margaridas (Asteraceae): camomila, calêndula, girassol',
  lamiaceae: 'Hortelãs (Lamiaceae): alecrim, lavanda, manjericão, hortelã, erva-cidreira',
  rosaceae: 'Rosas (Rosaceae)',
  lauraceae: 'Louro (Lauraceae)',
  poaceae: 'Capins (Poaceae): capim-limão',
  malvaceae: 'Malva (Malvaceae)',
});

const COMUNS = [
  'Não ingerir.',
  'Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.',
];

const INGREDIENTES = Object.freeze({
  alecrim: {
    id: 'alecrim', nome: 'Alecrim', nomeBotanico: 'Salvia rosmarinus (sin. Rosmarinus officinalis)', familia: 'lamiaceae',
    parte: 'ramos com folhas, frescos', correspondencias: ['clareza', 'renovação', 'ânimo'],
    finalidades: ['clareza', 'renovacao', 'confianca', 'superacao', 'organizacao', 'profissional'],
    compativelCom: ['louro', 'manjericao', 'hortela', 'rosa-branca', 'rosa-amarela', 'girassol', 'calendula'],
    quantidades: { unidade: 'ramo de 10 cm', min: 1, max: 2, porLitro: true },
    metodo: 'infusão', riscoIrritacao: 'moderado',
    contraindicacoes: ['Pele sensível ou com histórico de dermatite.', 'Gestação: não usar sem orientação profissional.'],
    restricoes: ['Não usar em crianças.', 'Não usar óleo essencial de alecrim.'],
    alternativas: ['manjericao'],
    ilustracao: { forma: 'ramo-agulhas', cor: '#5E8C6A' }, imagem: null, referencias: ['R1', 'R2', 'R3'],
  },
  camomila: {
    id: 'camomila', nome: 'Camomila', nomeBotanico: 'Matricaria chamomilla', familia: 'asteraceae',
    parte: 'flores secas', correspondencias: ['serenidade', 'harmonia', 'acolhimento'],
    finalidades: ['serenidade', 'amor-proprio', 'desapego', 'estabilidade', 'amor'],
    compativelCom: ['lavanda', 'erva-cidreira', 'malva', 'rosa-branca', 'rosa-rosa', 'calendula'],
    quantidades: { unidade: 'colher (sopa) de flores secas', min: 1, max: 2, porLitro: true },
    metodo: 'infusão', riscoIrritacao: 'baixo',
    contraindicacoes: ['Alergia a plantas da família das margaridas (Asteraceae), como arnica, crisântemo e ambrósia.'],
    restricoes: [], alternativas: ['malva', 'lavanda'],
    ilustracao: { forma: 'margarida', cor: '#FFFFFF' }, imagem: null, referencias: ['R1', 'R2', 'R3', 'R4'],
  },
  lavanda: {
    id: 'lavanda', nome: 'Lavanda (alfazema)', nomeBotanico: 'Lavandula angustifolia', familia: 'lamiaceae',
    parte: 'flores secas', correspondencias: ['tranquilidade', 'equilíbrio', 'paz interior'],
    finalidades: ['serenidade', 'clareza', 'amor-proprio', 'desapego', 'criatividade', 'estabilidade'],
    compativelCom: ['camomila', 'malva', 'rosa-branca', 'rosa-rosa', 'erva-cidreira', 'manjericao', 'girassol', 'capim-limao', 'louro'],
    quantidades: { unidade: 'colher (sopa) de flores secas', min: 1, max: 1, porLitro: true },
    metodo: 'infusão', riscoIrritacao: 'baixo',
    contraindicacoes: ['Alergia conhecida à lavanda.'],
    restricoes: ['Usar apenas a flor seca. Não usar óleo essencial nem "água de lavanda" perfumada.'],
    alternativas: ['camomila'],
    ilustracao: { forma: 'espiga', cor: '#9B7FD4' }, imagem: null, referencias: ['R1', 'R3'],
  },
  manjericao: {
    id: 'manjericao', nome: 'Manjericão', nomeBotanico: 'Ocimum basilicum', familia: 'lamiaceae',
    parte: 'folhas frescas', correspondencias: ['prosperidade', 'abertura de caminhos', 'harmonia nas relações'],
    finalidades: ['oportunidades', 'financeira', 'empreendedorismo', 'amor', 'renovacao', 'clareza'],
    compativelCom: ['alecrim', 'louro', 'rosa-amarela', 'girassol', 'hortela', 'capim-limao', 'lavanda', 'erva-cidreira'],
    quantidades: { unidade: 'folhas frescas', min: 8, max: 12, porLitro: true },
    metodo: 'infusão', riscoIrritacao: 'baixo',
    contraindicacoes: ['Alergia conhecida ao manjericão ou a outras ervas da família da hortelã.'],
    restricoes: ['Lavar bem as folhas.'], alternativas: ['erva-cidreira'],
    ilustracao: { forma: 'folhas', cor: '#4FA65B' }, imagem: null, referencias: ['R3'],
  },
  hortela: {
    id: 'hortela', nome: 'Hortelã', nomeBotanico: 'Mentha spp. (hortelã comum de mercado)', familia: 'lamiaceae',
    parte: 'folhas frescas', correspondencias: ['vitalidade', 'renovação', 'frescor'],
    finalidades: ['renovacao', 'clareza', 'criatividade', 'oportunidades', 'confianca'],
    compativelCom: ['alecrim', 'manjericao', 'capim-limao', 'calendula', 'girassol', 'rosa-amarela', 'erva-cidreira', 'louro'],
    quantidades: { unidade: 'folhas frescas', min: 4, max: 6, porLitro: true },
    metodo: 'infusão', riscoIrritacao: 'moderado',
    contraindicacoes: ['Pele sensível: o mentol pode arder ou dar sensação de frio intenso.'],
    restricoes: ['Não confundir com poejo (Mentha pulegium), que é tóxico. Use apenas hortelã comprada identificada.', 'Não usar em crianças.', 'Não usar óleo essencial de hortelã.'],
    alternativas: ['manjericao', 'erva-cidreira'],
    ilustracao: { forma: 'folhas', cor: '#3FBF9B' }, imagem: null, referencias: ['R1', 'R2', 'R3'],
  },
  'erva-cidreira': {
    id: 'erva-cidreira', nome: 'Erva-cidreira (melissa)', nomeBotanico: 'Melissa officinalis', familia: 'lamiaceae',
    parte: 'folhas secas', correspondencias: ['descanso', 'equilíbrio', 'alívio'],
    finalidades: ['serenidade', 'amor-proprio', 'desapego', 'amor', 'estabilidade'],
    compativelCom: ['camomila', 'lavanda', 'malva', 'rosa-rosa', 'rosa-branca', 'rosa-amarela', 'manjericao', 'hortela'],
    quantidades: { unidade: 'colher (sopa) de folhas secas', min: 1, max: 2, porLitro: true },
    metodo: 'infusão', riscoIrritacao: 'baixo',
    contraindicacoes: ['Alergia conhecida à melissa ou a ervas da família da hortelã.'],
    restricoes: ['No Brasil, o nome "erva-cidreira" é usado para plantas diferentes (Melissa, Lippia alba, capim-limão). Use apenas Melissa officinalis identificada no rótulo; na dúvida, use a camomila.'],
    alternativas: ['camomila'],
    ilustracao: { forma: 'folhas', cor: '#7CC47F' }, imagem: null, referencias: ['R1', 'R2', 'R3'],
  },
  'rosa-branca': {
    id: 'rosa-branca', nome: 'Pétalas de rosa branca', nomeBotanico: 'Rosa spp.', familia: 'rosaceae',
    parte: 'pétalas frescas', correspondencias: ['paz', 'encerramento', 'recomeço sereno'],
    finalidades: ['encerramento', 'serenidade', 'desapego', 'renovacao', 'estabilidade'],
    compativelCom: ['alecrim', 'camomila', 'lavanda', 'malva', 'erva-cidreira', 'louro', 'calendula', 'rosa-rosa'],
    quantidades: { unidade: 'rosa (pétalas de)', min: 1, max: 2, porLitro: true },
    metodo: 'infusão', riscoIrritacao: 'baixo',
    contraindicacoes: ['Alergia conhecida a rosas.'],
    restricoes: ['Prefira rosas orgânicas ou de jardim: rosas de floricultura costumam receber agrotóxicos. Lave bem as pétalas.'],
    alternativas: ['malva'],
    ilustracao: { forma: 'rosa', cor: '#F7F1E8' }, imagem: null, referencias: ['R3'],
  },
  'rosa-amarela': {
    id: 'rosa-amarela', nome: 'Pétalas de rosa amarela', nomeBotanico: 'Rosa spp.', familia: 'rosaceae',
    parte: 'pétalas frescas', correspondencias: ['alegria', 'prosperidade', 'brilho pessoal'],
    finalidades: ['financeira', 'reconhecimento', 'oportunidades', 'confianca', 'criatividade'],
    compativelCom: ['manjericao', 'louro', 'girassol', 'calendula', 'alecrim', 'hortela', 'erva-cidreira', 'capim-limao'],
    quantidades: { unidade: 'rosa (pétalas de)', min: 1, max: 2, porLitro: true },
    metodo: 'infusão', riscoIrritacao: 'baixo',
    contraindicacoes: ['Alergia conhecida a rosas.'],
    restricoes: ['Prefira rosas orgânicas ou de jardim. Lave bem as pétalas.'],
    alternativas: ['girassol', 'calendula'],
    ilustracao: { forma: 'rosa', cor: '#FFC93C' }, imagem: null, referencias: ['R3'],
  },
  'rosa-rosa': {
    id: 'rosa-rosa', nome: 'Pétalas de rosa cor-de-rosa', nomeBotanico: 'Rosa spp.', familia: 'rosaceae',
    parte: 'pétalas frescas', correspondencias: ['amor-próprio', 'afeto', 'delicadeza'],
    finalidades: ['amor-proprio', 'amor', 'serenidade', 'confianca'],
    compativelCom: ['camomila', 'lavanda', 'malva', 'erva-cidreira', 'rosa-branca', 'calendula'],
    quantidades: { unidade: 'rosa (pétalas de)', min: 1, max: 2, porLitro: true },
    metodo: 'infusão', riscoIrritacao: 'baixo',
    contraindicacoes: ['Alergia conhecida a rosas.'],
    restricoes: ['Prefira rosas orgânicas ou de jardim. Lave bem as pétalas.'],
    alternativas: ['malva'],
    ilustracao: { forma: 'rosa', cor: '#F49AC1' }, imagem: null, referencias: ['R3'],
  },
  calendula: {
    id: 'calendula', nome: 'Calêndula', nomeBotanico: 'Calendula officinalis', familia: 'asteraceae',
    parte: 'flores secas', correspondencias: ['vitalidade', 'otimismo', 'cuidado'],
    finalidades: ['renovacao', 'confianca', 'criatividade', 'amor-proprio', 'reconhecimento'],
    compativelCom: ['camomila', 'malva', 'rosa-branca', 'rosa-amarela', 'rosa-rosa', 'girassol', 'alecrim', 'hortela', 'capim-limao'],
    quantidades: { unidade: 'colher (sopa) de flores secas', min: 1, max: 2, porLitro: true },
    metodo: 'infusão', riscoIrritacao: 'baixo',
    contraindicacoes: ['Alergia a plantas da família das margaridas (Asteraceae).'],
    restricoes: ['Não confundir com tagetes (cravo-de-defunto). Use calêndula identificada no rótulo.'],
    alternativas: ['malva'],
    ilustracao: { forma: 'margarida', cor: '#FFA62B' }, imagem: null, referencias: ['R1', 'R2', 'R3', 'R4'],
  },
  louro: {
    id: 'louro', nome: 'Folhas de louro', nomeBotanico: 'Laurus nobilis', familia: 'lauraceae',
    parte: 'folhas secas (culinárias)', correspondencias: ['vitória', 'reconhecimento', 'encerramento de ciclos'],
    finalidades: ['encerramento', 'reconhecimento', 'confianca', 'superacao', 'financeira', 'profissional'],
    compativelCom: ['alecrim', 'manjericao', 'rosa-amarela', 'rosa-branca', 'girassol', 'lavanda', 'hortela'],
    quantidades: { unidade: 'folhas secas', min: 2, max: 3, porLitro: true },
    metodo: 'infusão', riscoIrritacao: 'moderado',
    contraindicacoes: ['Pele sensível ou alergia conhecida ao louro: pode causar dermatite de contato.'],
    restricoes: ['Use louro culinário comprado identificado. NÃO confundir com espirradeira (Nerium oleander, "loureiro-rosa"), que é tóxica.'],
    alternativas: ['manjericao'],
    ilustracao: { forma: 'folhas', cor: '#6E8B3D' }, imagem: null, referencias: ['R3'],
  },
  girassol: {
    id: 'girassol', nome: 'Pétalas de girassol', nomeBotanico: 'Helianthus annuus', familia: 'asteraceae',
    parte: 'pétalas frescas', correspondencias: ['alegria', 'brilho', 'confiança', 'vitalidade solar'],
    finalidades: ['confianca', 'reconhecimento', 'criatividade', 'oportunidades', 'autonomia'],
    compativelCom: ['manjericao', 'alecrim', 'rosa-amarela', 'calendula', 'louro', 'hortela', 'lavanda', 'capim-limao'],
    quantidades: { unidade: 'flor pequena (pétalas de)', min: 1, max: 1, porLitro: true },
    metodo: 'infusão', riscoIrritacao: 'baixo',
    contraindicacoes: ['Alergia a plantas da família das margaridas (Asteraceae) ou a pólen.'],
    restricoes: ['Use somente as pétalas, bem lavadas.'], alternativas: ['rosa-amarela'],
    ilustracao: { forma: 'girassol', cor: '#FFC21A' }, imagem: null, referencias: ['R4'],
  },
  'capim-limao': {
    id: 'capim-limao', nome: 'Capim-limão (capim-santo)', nomeBotanico: 'Cymbopogon citratus', familia: 'poaceae',
    parte: 'folhas frescas picadas', correspondencias: ['frescor', 'movimento', 'leveza'],
    finalidades: ['renovacao', 'criatividade', 'oportunidades', 'autonomia', 'clareza'],
    compativelCom: ['hortela', 'manjericao', 'calendula', 'girassol', 'lavanda', 'rosa-amarela'],
    quantidades: { unidade: 'folha fresca de 20 cm, picada', min: 1, max: 2, porLitro: true },
    metodo: 'infusão', riscoIrritacao: 'moderado',
    contraindicacoes: ['Pele sensível: o citral pode sensibilizar a pele.'],
    restricoes: ['Não usar óleo essencial de capim-limão (lemongrass).'], alternativas: ['hortela', 'manjericao'],
    ilustracao: { forma: 'capim', cor: '#8BC34A' }, imagem: null, referencias: ['R1', 'R2'],
  },
  malva: {
    id: 'malva', nome: 'Malva', nomeBotanico: 'Malva sylvestris', familia: 'malvaceae',
    parte: 'folhas e flores secas', correspondencias: ['suavidade', 'acolhimento', 'cuidado'],
    finalidades: ['serenidade', 'amor-proprio', 'desapego', 'estabilidade'],
    compativelCom: ['camomila', 'lavanda', 'rosa-branca', 'rosa-rosa', 'calendula', 'erva-cidreira'],
    quantidades: { unidade: 'colher (sopa) de folhas e flores secas', min: 1, max: 2, porLitro: true },
    metodo: 'infusão', riscoIrritacao: 'baixo',
    contraindicacoes: ['Alergia conhecida à malva.'],
    restricoes: ['Use malva identificada (Malva sylvestris).'], alternativas: ['camomila'],
    ilustracao: { forma: 'margarida', cor: '#C58BE0' }, imagem: null, referencias: ['R1', 'R2', 'R3'],
  },
});

const pl = (n, um, varios) => (n > 1 ? varios : um);
/** [quantidade curta para a tabela, frase completa para o preparo, nome com artigo para a ordem de inclusão] */
const FORMAS = {
  alecrim: (n) => [`${n} ${pl(n, 'ramo', 'ramos')} de 10 cm`, `${n} ${pl(n, 'ramo', 'ramos')} de alecrim fresco (10 cm ${pl(n, '', 'cada')})`.replace(' )', ')'), 'o alecrim'],
  camomila: (n) => [`${n} ${pl(n, 'colher', 'colheres')} (sopa)`, `${n} ${pl(n, 'colher', 'colheres')} (sopa) de camomila seca`, 'a camomila'],
  lavanda: (n) => [`${n} ${pl(n, 'colher', 'colheres')} (sopa)`, `${n} ${pl(n, 'colher', 'colheres')} (sopa) de flores secas de lavanda`, 'a lavanda'],
  manjericao: (n) => [`${n} folhas`, `${n} folhas frescas de manjericão`, 'o manjericão'],
  hortela: (n) => [`${n} folhas`, `${n} folhas frescas de hortelã`, 'a hortelã'],
  'erva-cidreira': (n) => [`${n} ${pl(n, 'colher', 'colheres')} (sopa)`, `${n} ${pl(n, 'colher', 'colheres')} (sopa) de erva-cidreira (melissa) seca`, 'a erva-cidreira'],
  'rosa-branca': (n) => [`pétalas de ${n} ${pl(n, 'rosa', 'rosas')}`, `as pétalas de ${n} ${pl(n, 'rosa branca', 'rosas brancas')}`, 'as pétalas de rosa branca'],
  'rosa-amarela': (n) => [`pétalas de ${n} ${pl(n, 'rosa', 'rosas')}`, `as pétalas de ${n} ${pl(n, 'rosa amarela', 'rosas amarelas')}`, 'as pétalas de rosa amarela'],
  'rosa-rosa': (n) => [`pétalas de ${n} ${pl(n, 'rosa', 'rosas')}`, `as pétalas de ${n} ${pl(n, 'rosa cor-de-rosa', 'rosas cor-de-rosa')}`, 'as pétalas de rosa cor-de-rosa'],
  calendula: (n) => [`${n} ${pl(n, 'colher', 'colheres')} (sopa)`, `${n} ${pl(n, 'colher', 'colheres')} (sopa) de flores secas de calêndula`, 'a calêndula'],
  louro: (n) => [`${n} folhas`, `${n} folhas secas de louro`, 'o louro'],
  girassol: () => ['pétalas de 1 flor pequena', 'as pétalas de 1 girassol pequeno', 'as pétalas de girassol'],
  'capim-limao': (n) => [`${n} ${pl(n, 'folha', 'folhas')} de 20 cm`, `${n} ${pl(n, 'folha fresca', 'folhas frescas')} de capim-limão (20 cm), ${pl(n, 'picada', 'picadas')}`, 'o capim-limão'],
  malva: (n) => [`${n} ${pl(n, 'colher', 'colheres')} (sopa)`, `${n} ${pl(n, 'colher', 'colheres')} (sopa) de malva seca (folhas e flores)`, 'a malva'],
};

/** Textos de quantidade em medida doméstica. */
function quantidadeTexto(ingId, valor) {
  const [curta, frase, nomeComArtigo] = FORMAS[ingId](valor);
  return { curta, frase, nomeComArtigo };
}

module.exports = { INGREDIENTES, FAMILIAS, REFERENCIAS, COMUNS, quantidadeTexto };
