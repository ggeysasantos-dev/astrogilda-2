'use strict';
/**
 * ASTROGILDA 2.0 — Módulo 04: formato de entrega "Portal de Ano Novo".
 *
 * Plugin do motor de alquimia (Módulo 03). Fornece:
 *   preparar()    dados próprios: transição numerológica, ciclos, pares prioritários, palavra do ano
 *   compor()      a consulta completa escrita por código (reserva garantida)
 *   ferramenta()  o formato que a IA deve entregar
 *   instrucoes()  orientações por pergunta para a IA
 *   verificar()   checagens específicas da modalidade
 *   entregar()    o objeto final (tela, reabertura e PDF)
 */

const S = require('../simbologia');
const { escolher } = require('../combinacoes');
const { textoDoModo } = require('../invertidas');
const { mencionaCarta, verificarTexto } = require('../qualidade');
const { NUMEROS } = require('../../numerologia/banco/numeros');
const { ANOS_PESSOAIS, ANOS_UNIVERSAIS, VIBRACAO_MESTRE } = require('../../numerologia/banco/ciclos');
const { DESAFIOS } = require('../../numerologia/banco/carmicos');
const { ARCANOS } = require('../../numerologia/banco/arcanos');
const { obterCarta } = require('../../tarot/baralho');
const { CONFIG } = require('../../sazonal/portal-ano-novo');

const ID = 'portal-ano-novo';
const ORDEM = ['licao', 'gratidao', 'desapego', 'oportunidades', 'foco', 'conselho'];
const PARCEIROS = {
  licao: ['gratidao', 'desapego'],
  gratidao: ['licao'],
  desapego: ['licao', 'oportunidades'],
  oportunidades: ['desapego', 'foco'],
  foco: ['licao', 'oportunidades', 'conselho'],
  conselho: ['licao', 'gratidao', 'desapego', 'oportunidades', 'foco'],
};

// ------------------------------------------------------------------ utilidades de texto
const sa = (t) => String(t || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
function min(t) {
  if (!t) return t;
  if (/^(O|A|Os|As) [A-ZÁÉÍÓÚ]/.test(t) || /^[A-ZÁÉÍÓÚ]{2}/.test(t)) return t;
  return t.charAt(0).toLowerCase() + t.slice(1);
}
function sp(t) { return String(t).trim().replace(/[.!?]+$/, ''); }
function fr(t) { const s = String(t).trim(); return /[.!?]$/.test(s) ? s : `${s}.`; }
function maiusc(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
function juntar(partes) { return S.contrair(partes.filter(Boolean).map(fr).join(' ')); }

// ------------------------------------------------------------------ transições de ano pessoal
const TRANSICOES = Object.freeze({
  1: 'Você sai de um ano de iniciativa e entra num ano de parcerias e paciência: depois de plantar, o próximo ciclo pede cuidar do que nasceu e respeitar o tempo das coisas.',
  2: 'Você sai de um ano de espera e cooperação e entra num ano de expressão: o que germinou em silêncio pede para ser mostrado, dito e compartilhado.',
  3: 'Você sai de um ano de expansão e visibilidade e entra num ano de estrutura: o próximo ciclo pede método, base e constância para sustentar o que foi aberto.',
  4: 'Você sai de um ano de esforço e organização e entra num ano de movimento: a base construída é justamente o que permite mudar com segurança.',
  5: 'Você sai de um ano de mudanças e entra num ano de responsabilidades afetivas: depois do movimento, o próximo ciclo pede assentar, cuidar da casa, dos vínculos e dos compromissos.',
  6: 'Você sai de um ano de cuidado com os outros e entra num ano de introspecção: o próximo ciclo pede tempo para si, estudo e silêncio para compreender.',
  7: 'Você sai de um ano de recolhimento e entra num ano de realização: o que foi compreendido por dentro pede agora resultado concreto e posicionamento.',
  8: 'Você sai de um ano de colheita e poder pessoal e entra num ano de encerramento: o próximo ciclo fecha uma etapa de nove anos e pede concluir, agradecer e soltar.',
  9: 'Você sai de um ano de encerramento e entra num ano de recomeço: é a virada mais marcante do ciclo numerológico — termina uma etapa de nove anos e começa outra.',
});

// ------------------------------------------------------------------ aplicações concretas (foco)
const APLICACOES = Object.freeze({
  inicio: 'tirar do papel o projeto adiado, com um primeiro passo pequeno e com data', encerramento: 'concluir pendências antigas antes de abrir frentes novas',
  transformacao: 'escolher um hábito para transformar por vez, em vez de tudo ao mesmo tempo', ruptura: 'rever com honestidade as estruturas que já não se sustentam, sem pressa de derrubar nada',
  estabilidade: 'organizar rotina e finanças com metas simples, revistas a cada trimestre', movimento: 'reservar espaço na agenda para experiências novas, cursos ou viagens possíveis',
  espera: 'definir prazos realistas e respeitar o tempo de maturação das coisas', uniao: 'investir de forma consciente em uma ou duas relações que importam',
  separacao: 'proteger momentos de autonomia e de tempo só seu', conflito: 'treinar conversas difíceis com calma, uma de cada vez',
  harmonia: 'equilibrar trabalho, descanso e afeto com combinados claros', abundancia: 'definir um objetivo financeiro concreto e acompanhar mês a mês',
  escassez: 'mapear o essencial nos gastos e cortar o que pesa sem trazer valor', clareza: 'colocar por escrito prioridades e decisões importantes',
  ilusao: 'checar fatos antes de decidir e pedir uma segunda opinião em escolhas grandes', introspeccao: 'reservar um tempo fixo por semana para silêncio, estudo ou reflexão',
  expansao: 'ampliar horizontes: uma formação, um novo público, um passo fora da zona de conforto', celebracao: 'marcar conquistas, mesmo pequenas, e compartilhá-las com quem importa',
  perda: 'dar tempo ao luto do que terminou, sem apressar a recuperação', cura: 'criar uma rotina de descanso e cuidado que não dependa de sobrar tempo',
  esperanca: 'transformar um sonho em plano com etapas', poder: 'assumir uma decisão que você vem adiando', disciplina: 'escolher um hábito e sustentá-lo por 90 dias',
  liberdade: 'abrir espaço para escolhas próprias, mesmo que pequenas', apego: 'soltar uma coisa por mês — um objeto, um compromisso, uma expectativa',
  escolha: 'decidir uma questão em aberto, com prazo para isso', intuicao: 'anotar intuições e percepções e conferir depois o que se confirmou',
  acao: 'transformar uma intenção antiga em ação na primeira semana do ano', comunicacao: 'dizer o que precisa ser dito, com cuidado e clareza',
  cuidado: 'colocar você na lista de quem precisa de cuidado', sobrecarga: 'delegar ou recusar pelo menos um compromisso que pesa',
  vitoria: 'estabelecer uma meta ambiciosa e acompanhá-la de perto', medo: 'dar um passo pequeno e seguro na direção do que assusta', sabedoria: 'buscar mentoria ou estudar algo que aprofunde o seu caminho',
  tradicao: 'honrar uma tradição que nutre e rever outra que já pesa', sorte: 'estar disponível para convites inesperados, sem se prender a um único plano',
});

// ------------------------------------------------------------------ palavra do ano
const PALAVRAS = Object.freeze({
  inicio: 'Recomeço', encerramento: 'Conclusão', transformacao: 'Transformação', ruptura: 'Libertação', estabilidade: 'Raiz',
  movimento: 'Movimento', espera: 'Paciência', uniao: 'Vínculo', separacao: 'Autonomia', conflito: 'Posicionamento',
  harmonia: 'Equilíbrio', abundancia: 'Prosperidade', escassez: 'Essencial', clareza: 'Clareza', ilusao: 'Discernimento',
  introspeccao: 'Silêncio', expansao: 'Expansão', celebracao: 'Celebração', perda: 'Aceitação', cura: 'Cura',
  esperanca: 'Esperança', poder: 'Coragem', disciplina: 'Constância', liberdade: 'Liberdade', apego: 'Desapego',
  escolha: 'Escolha', intuicao: 'Intuição', acao: 'Ação', comunicacao: 'Voz', cuidado: 'Cuidado', sobrecarga: 'Leveza',
  vitoria: 'Conquista', medo: 'Coragem', sabedoria: 'Sabedoria', tradicao: 'Raízes', sorte: 'Abertura',
});
const PESO_POSICAO = { licao: 1, gratidao: 0.75, desapego: 0.75, oportunidades: 1.25, foco: 2, conselho: 2 };

function escolherPalavra(cartas, apNovo) {
  const pontos = {};
  const origem = {};
  const temaDe = {};
  const somar = (tema, peso, fonte) => {
    const p = PALAVRAS[tema];
    if (!p) return;
    pontos[p] = (pontos[p] || 0) + peso;
    (origem[p] = origem[p] || new Set()).add(fonte);
    temaDe[p] = temaDe[p] || tema;
  };
  cartas.forEach((c) => S.temasDe(c.cartaId).forEach((t) => somar(t, (PESO_POSICAO[c.posicaoId] || 1) * (c.invertida ? 0.7 : 1), c.nome)));
  (S.TEMAS_DOS_NUMEROS[apNovo] || []).forEach((t) => somar(t, 1.5, `ano pessoal ${apNovo}`));
  const foco = cartas.find((c) => c.posicaoId === 'foco');
  const ranking = Object.entries(pontos).sort((a, b) => (b[1] - a[1]) || ((origem[b[0]].has(foco.nome) ? 1 : 0) - (origem[a[0]].has(foco.nome) ? 1 : 0)));
  const [palavra] = ranking[0];
  return { palavra, tema: temaDe[palavra], contraponto: S.NEGATIVOS.has(temaDe[palavra]), fontes: [...origem[palavra]], alternativas: ranking.slice(1, 4).map(([p]) => p) };
}

// ------------------------------------------------------------------ relação entre duas cartas (para integrar respostas)
const FRASES_PAR = {
  reforco: ['{A} e {B} insistem no mesmo ponto: {a} e {b} se somam e ganham força', 'há eco entre {A} e {B}: {b} confirma o que {a} já dizia'],
  complementacao: ['{B} completa {A}: {a} ganha sentido quando encontra {b}', 'entre {A} e {B} há encaixe — {a} e {b} se apoiam'],
  contradicao: ['{A} e {B} puxam para lados diferentes: {a} de um lado, {b} do outro, e essa tensão é real', 'existe um atrito entre {A} e {B}: {a} não combina facilmente com {b}, e não vale esconder isso'],
  espelhamento: ['{A} e {B} se espelham: {a} e {b} são a mesma lição vista de dois ângulos', '{B} devolve, como reflexo, o que {A} mostra: {a} reaparece como {b}'],
  bloqueio: ['{A} pode travar {B}: enquanto {a} não for olhado, {b} tem dificuldade de circular', 'há um freio entre {A} e {B}: {a} segura o fluxo de {b}'],
  transformacao: ['entre {A} e {B} há uma passagem: {a} pode se converter em {b}', '{A} é matéria-prima e {B} é o que ela pode virar: de {a} para {b}'],
  progressao: ['{A} e {B} formam um degrau: {a} prepara o passo seguinte, que é {b}', 'de {A} para {B} o processo amadurece: {a} evolui para {b}'],
  resolucao: ['{B} responde a {A}: diante de {a}, o caminho apontado é {b}', 'se {A} mostra o nó de {a}, {B} mostra onde puxar o fio: {b}'],
  transicao: ['de {A} para {B} há uma travessia: sai-se de {a} rumo a {b}', 'entre {A} e {B} há mudança de estação: {a} cede lugar a {b}'],
  continuidade: ['{A} e {B} são a mesma história em estágios diferentes: {a} segue em {b}', 'o fio que começa em {A} continua em {B}: {a} desemboca em {b}'],
  ruptura: ['{B} rompe com {A}: o que havia de {a} encontra um corte em {b}', 'há uma quebra entre {A} e {B}: {a} não segue intacto quando chega {b}'],
  'causa-consequencia': ['{A} ajuda a explicar {B}: {a} prepara o terreno para {b}', 'o que aparece em {B} tem raiz em {A}: {a} conduz a {b}'],
};

// ------------------------------------------------------------------ preparar
function preparar(dossie, perfil) {
  if (!perfil) throw new Error('O Portal de Ano Novo exige nome completo de nascimento e data de nascimento.');
  const I = perfil.indicadores;
  const periodo = perfil.consulta.periodo;
  const anoQueEncerra = periodo.anoQueEncerra || periodo.ano - 1;
  const anoNovo = periodo.ano;
  const apX = I.anoPessoalEncerramento ? I.anoPessoalEncerramento.valor : I.anoPessoalAtual.valor;
  const apY = I.anoPessoalPeriodo.valor;
  const cartas = ORDEM.map((id) => dossie.cartas.find((c) => c.posicaoId === id));
  if (cartas.some((c) => !c)) throw new Error('A mesa do Portal precisa das seis posições.');
  const porPos = Object.fromEntries(cartas.map((c) => [c.posicaoId, c]));

  const relacaoDe = (a, b) => dossie.combinacoes.relacoes.find((r) => r.posicoes.length === 2 && r.posicoes.includes(a) && r.posicoes.includes(b));
  const pares = dossie.modalidade.regras.eixos.filter((e) => e.prioritario).map((e) => ({ ...e, relacao: relacaoDe(e.a, e.b) }));

  const temasLinha = (ids) => ids.flatMap((id) => S.temasDe(porPos[id].cartaId));
  const cargaLinha = (ids) => ids.reduce((s, id) => s + porPos[id].carga * (porPos[id].invertida ? 0.5 : 1), 0);

  return {
    anoQueEncerra, anoNovo, apX, apY,
    vibracaoNovo: I.anoPessoalPeriodo.vibracaoMestre || null,
    caminho: I.caminhoDeVida.valor, expressao: I.expressao.valor, alma: I.alma.valor,
    desafio: I.desafios.atual.valor,
    arcanoAnual: { nome: I.arcanoAnual.nome, id: I.arcanoAnual.id, numero: I.arcanoAnual.numero },
    universal: I.anoUniversal.valor,
    primeiroNome: perfil.consulente.nomeApresentacao.split(' ')[0],
    nomeCompleto: perfil.consulente.nomeApresentacao,
    cartas, porPos, pares,
    linhas: {
      anterior: { ids: ORDEM.slice(0, 3), temas: temasLinha(ORDEM.slice(0, 3)), carga: cargaLinha(ORDEM.slice(0, 3)), invertidas: ORDEM.slice(0, 3).filter((id) => porPos[id].invertida).length },
      novo: { ids: ORDEM.slice(3), temas: temasLinha(ORDEM.slice(3)), carga: cargaLinha(ORDEM.slice(3)), invertidas: ORDEM.slice(3).filter((id) => porPos[id].invertida).length },
    },
    palavra: escolherPalavra(cartas, apY),
  };
}

// ------------------------------------------------------------------ compor (leitura por código)
/**
 * Estilo da Astrogilda no Portal (pedido da Geysa, dez/2026):
 *   palavras do dia a dia, frases curtas, resposta logo no começo, tom afirmativo e acolhedor;
 *   carta difícil = o que está sendo superado + o caminho; nada de termos técnicos nem de rodeios.
 */
function polaridade(c) {
  if (!c.invertida) return c.carga;
  return c.carga < 0 ? 0.5 : c.carga > 0 ? -0.5 : 0;
}
const desafiadora = (c) => polaridade(c) < 0;
/** Carta de natureza pesada (independe da orientação). */
const pesada = (c) => c.carga < 0;

/** Ligação entre duas cartas, em linguagem simples. */
const FRASES_PAR_SIMPLES = {
  reforco: '{A} e {B} dizem a mesma coisa: {a} e {b} andam juntos, e isso dá força ao recado',
  complementacao: '{B} completa {A}: {a} fica mais forte com {b}',
  contradicao: '{A} e {B} mostram lados diferentes, {a} de um lado e {b} do outro; o segredo é equilibrar os dois',
  espelhamento: '{A} e {B} contam a mesma história: {a} e {b} se parecem',
  bloqueio: '{A} ainda segura um pouco {B}: cuidando de {a}, {b} flui melhor',
  transformacao: '{A} se transforma em {B}: {a} abre caminho para {b}',
  progressao: '{A} prepara {B}: primeiro vem {a}, depois {b}',
  resolucao: '{B} mostra a saída para {A}: diante de {a}, o caminho é {b}',
  transicao: 'de {A} para {B} você passa de {a} para {b}',
  continuidade: '{A} continua em {B}: {a} segue firme em {b}',
  ruptura: '{B} fecha uma porta que {A} abriu: {a} dá lugar a {b}',
  'causa-consequencia': '{A} explica {B}: {a} leva a {b}',
};

/** Segunda forma de dizer (para não repetir a mesma frase em duas cartas). */
const INVERTIDA_SIMPLES_2 = {
  bloqueio: 'A carta invertida mostra um freio: vale descobrir o que está segurando e soltar aos poucos',
  resistencia: 'Invertida, a carta pede menos resistência: aceitar o recado já destrava muita coisa',
  atraso: 'Invertida, a carta mostra que o tempo disso é outro: o que é seu chega na hora certa',
  interiorizacao: 'Invertida, a carta mostra um trabalho interno: primeiro você sente, depois aparece por fora',
  excesso: 'Invertida, a carta pede medida: o equilíbrio é o que faz isso dar certo',
  desequilibrio: 'Invertida, a carta pede equilíbrio entre dar e receber',
  ausencia: 'Invertida, a carta mostra algo para desenvolver: com prática, vira força',
  potencial: 'Invertida, a carta mostra um talento guardado que está pronto para aparecer',
  liberacao: 'Invertida, a carta mostra alívio: o que pesava está ficando para trás',
  superacao: 'Invertida, a carta mostra que você está virando essa página',
  transformacao: 'Invertida, a carta mostra mudança por dentro: o que doía está virando experiência',
};
const FRASES_PAR_SIMPLES_2 = {
  reforco: 'aqui as duas cartas batem: {a} ({A}) e {b} ({B}) apontam para o mesmo lado',
  complementacao: 'uma carta ajuda a outra: {A} traz {a} e {B} traz {b}, e juntas ficam mais fortes',
  contradicao: '{A} pede {a} e {B} pede {b}: dá para viver os dois, cada um na sua hora',
  espelhamento: '{A} e {B} se refletem: {a} aparece de novo como {b}',
  bloqueio: 'cuidando de {a} ({A}), você libera o caminho para {b} ({B})',
  transformacao: 'o que era {a} ({A}) vira {b} ({B})',
  progressao: 'é uma escada: {a} ({A}) é o primeiro degrau, {b} ({B}) é o próximo',
  resolucao: 'para {a} ({A}), a resposta é {b} ({B})',
  transicao: 'é uma passagem: sai {a} ({A}), entra {b} ({B})',
  continuidade: 'a história segue: {a} ({A}) continua em {b} ({B})',
  ruptura: 'há uma virada de página: {a} ({A}) termina para {b} ({B}) começar',
  'causa-consequencia': 'uma coisa puxa a outra: {a} ({A}) leva a {b} ({B})',
};
/** Carta invertida, dita de forma simples. */
const INVERTIDA_SIMPLES = {
  bloqueio: 'Como a carta saiu invertida, essa energia está um pouco travada: ela vem, mas pede paciência e um empurrão seu',
  resistencia: 'Como a carta saiu invertida, existe uma resistência: quando você aceitar o recado, as coisas andam',
  atraso: 'Como a carta saiu invertida, isso vem, mas no seu tempo: sem pressa, vai acontecendo',
  interiorizacao: 'Como a carta saiu invertida, isso acontece mais por dentro do que por fora: é um movimento seu, silencioso',
  excesso: 'Como a carta saiu invertida, o recado é dosar: nem de mais, nem de menos',
  desequilibrio: 'Como a carta saiu invertida, o recado é equilibrar: dar a medida certa para cada coisa',
  ausencia: 'Como a carta saiu invertida, essa força ainda está sendo construída em você, e vai crescer com a prática',
  potencial: 'Como a carta saiu invertida, essa força está guardada em você, esperando para ser usada',
  liberacao: 'Como a carta saiu invertida, o peso dessa carta está indo embora: o pior já passou',
  superacao: 'Como a carta saiu invertida, ela mostra superação: você já está saindo dessa fase',
  transformacao: 'Como a carta saiu invertida, ela mostra uma mudança acontecendo: o que pesava está virando aprendizado',
};

/** Áreas da vida: grupos de temas e frases simples por área. */
const GRUPO_DO_TEMA = {
  inicio: 'comeco', acao: 'comeco', sorte: 'comeco', esperanca: 'comeco',
  expansao: 'crescimento', vitoria: 'crescimento', abundancia: 'crescimento', celebracao: 'crescimento',
  estabilidade: 'estrutura', disciplina: 'estrutura', tradicao: 'estrutura',
  movimento: 'movimento', liberdade: 'movimento', transformacao: 'movimento',
  uniao: 'afeto', harmonia: 'afeto', cuidado: 'afeto',
  clareza: 'mente', escolha: 'mente', comunicacao: 'mente', sabedoria: 'mente', intuicao: 'mente', introspeccao: 'mente',
  espera: 'pausa', encerramento: 'pausa', cura: 'pausa', poder: 'poder',
  medo: 'pesoEmocional', ilusao: 'pesoEmocional', perda: 'pesoEmocional', separacao: 'pesoEmocional', conflito: 'pesoEmocional',
  escassez: 'pesoMaterial', sobrecarga: 'pesoMaterial', apego: 'pesoMaterial', ruptura: 'pesoMaterial',
};
const AREAS = {
  saude: {
    titulo: 'Saúde e bem-estar',
    comeco: 'energia boa para começar um hábito novo: uma caminhada, um horário de sono, um cuidado que você vinha adiando',
    crescimento: 'disposição em alta: o corpo responde bem quando você mantém o ritmo',
    estrutura: 'o que faz bem é rotina: horário para comer, dormir e se movimentar',
    movimento: 'o corpo pede movimento: atividades novas, ar livre e menos tempo parado',
    afeto: 'estar perto de quem você gosta faz bem para o corpo e para o coração',
    mente: 'a cabeça trabalha muito: pausas, leitura leve e boas noites de sono equilibram o ano',
    pausa: 'é um bom ano para se recuperar e respeitar o seu tempo de descanso',
    poder: 'vitalidade e disposição: use essa energia sem passar do seu limite',
    pesoEmocional: 'o cuidado principal é com a ansiedade: falar, descansar e pedir apoio faz diferença',
    pesoMaterial: 'atenção ao cansaço e ao excesso de tarefas: dividir responsabilidades protege a sua energia',
  },
  trabalho: {
    titulo: 'Trabalho',
    comeco: 'ano de começar: projeto novo, curso ou aquela ideia que finalmente sai do papel',
    crescimento: 'o seu trabalho aparece e é valorizado: é tempo de crescer e ser reconhecido',
    estrutura: 'crescer com organização: prazos, método e constância trazem resultado',
    movimento: 'mudanças no trabalho: novas funções, novos ares ou novas formas de trabalhar',
    afeto: 'parcerias e trabalho em equipe são o ponto forte do ano',
    mente: 'boas decisões e boas conversas: estudar, planejar e se comunicar bem faz a diferença',
    pausa: 'ano de concluir o que está pendente antes de abrir frentes novas',
    poder: 'é hora de assumir o seu lugar, liderar e tomar decisões',
    pesoEmocional: 'o desafio é não deixar a insegurança decidir por você: prepare-se, pergunte e siga',
    pesoMaterial: 'cuidado com a sobrecarga: priorizar e dizer alguns nãos mantém o trabalho saudável',
  },
  financas: {
    titulo: 'Finanças',
    comeco: 'boa hora para começar uma reserva ou um projeto que gere renda',
    crescimento: 'fase de colheita: o esforço de antes volta em dinheiro e estabilidade',
    estrutura: 'organização é a palavra: metas e gastos sob controle deixam o ano tranquilo',
    movimento: 'o dinheiro circula mais, entra e sai, então planejar faz toda a diferença',
    afeto: 'gastos com casa e família aparecem e, com planejamento, cabem no orçamento',
    mente: 'decisões com dinheiro pedem calma: pesquise e compare antes de fechar negócio',
    pausa: 'ano bom para quitar pendências e fechar contas antigas',
    poder: 'você tem força para negociar e buscar o que é seu',
    pesoEmocional: 'evite decidir por impulso ou por medo: com calma, as contas se ajeitam',
    pesoMaterial: 'cortar o que não é essencial libera espaço para o que importa',
  },
  familia: {
    titulo: 'Família',
    comeco: 'novidades em casa e na família trazem alegria',
    crescimento: 'motivos para comemorar em família: encontros, conquistas e festas',
    estrutura: 'a família é porto seguro: tradições, rotina e apoio de uns aos outros ficam mais fortes',
    movimento: 'mudanças em casa ou na rotina da família pedem paciência e conversa',
    afeto: 'ano de união: estar junto, cuidar e ser cuidado',
    mente: 'conversas sinceras resolvem questões antigas em família',
    pausa: 'bom momento para fechar mágoas antigas e fazer as pazes com o passado',
    poder: 'você tem um papel importante na família: liderar sem carregar tudo sozinho',
    pesoEmocional: 'algumas tensões pedem paciência; ouvir antes de falar acalma a casa',
    pesoMaterial: 'dividir as tarefas da casa evita que alguém fique sobrecarregado',
  },
  amor: {
    titulo: 'Amor',
    comeco: 'disposição para viver o amor de um jeito novo: mais leve, mais aberto, com coragem de dizer o que sente',
    crescimento: 'o amor tem espaço para crescer e ser celebrado: os bons momentos a dois ganham força',
    estrutura: 'o amor pede compromisso e constância: cuidar do dia a dia fortalece a relação',
    movimento: 'a relação pede novidade: sair da rotina, fazer planos e viver coisas diferentes juntos',
    afeto: 'ano de carinho e parceria: viver a relação com mais presença, escuta e cuidado',
    mente: 'conversar com sinceridade é o que aproxima: dizer o que sente e ouvir de verdade',
    pausa: 'tempo de curar e de amar com mais calma, respeitando o seu ritmo',
    poder: 'amor com autoestima: viver a relação sem se anular',
    pesoEmocional: 'o caminho é trocar insegurança por conversa: o que é falado se resolve melhor',
    pesoMaterial: 'leveza no amor: menos cobrança e mais cumplicidade',
  },
};
/** Afinidade de cada naipe e grupo com as áreas (para escolher qual carta fala de qual área). */
const AFINIDADE_NAIPE = { ouros: { financas: 2, trabalho: 1.5 }, paus: { trabalho: 2, saude: 1 }, copas: { amor: 2, familia: 1.5 }, espadas: { saude: 1.5, trabalho: 1 } };
const AFINIDADE_GRUPO = {
  afeto: { amor: 1.5, familia: 1.5 }, estrutura: { financas: 1.2, trabalho: 1 }, crescimento: { trabalho: 1.2, financas: 1.2 },
  pausa: { saude: 1.5 }, mente: { trabalho: 1, saude: 0.8 }, movimento: { trabalho: 1, saude: 0.8 }, comeco: { trabalho: 1.2 },
  poder: { trabalho: 1 }, pesoEmocional: { saude: 1.2, amor: 0.8 }, pesoMaterial: { financas: 1.2, saude: 0.6 },
};
const AMOR_PROIBIDO = /(encontrar|conhecer) (alguem|um amor|o amor|uma pessoa)|nova pessoa|novo amor|alguem especial|novo relacionamento|nova relacao/;

function grupoDaCarta(c) {
  const conta = {};
  S.temasDe(c.cartaId).forEach((t) => { const g = GRUPO_DO_TEMA[t]; if (g) conta[g] = (conta[g] || 0) + 1; });
  let g = Object.entries(conta).sort((a, b) => b[1] - a[1])[0];
  g = g ? g[0] : 'mente';
  // carta pesada invertida: o peso está indo embora → recuperação
  if (c.carga < 0 && c.invertida) return 'pausa';
  return g;
}

/**
 * O texto cita o nome desta carta como nome próprio? ("A Força", "Dez de Paus", "a Estrela")
 * Palavras comuns em minúscula ("força", "justiça", "no mundo") não contam.
 */
function citaNome(texto, nome) {
  const nucleo = String(nome).replace(/^(O|A|Os|As) /, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^\\p{L}])${nucleo}(?![\\p{L}])`, 'u').test(String(texto || ''));
}

/**
 * Recados que, na ficha, falam da IMAGEM da carta (taça, espada, navio, cavalo…).
 * Para o consulente não ficar confuso, o Portal usa a versão em palavras do dia a dia.
 */
const SEM_IMAGEM = {
  'maior-00-louco': { conselhos: 'Dê o passo, mas leve só o essencial e escute os sinais de alerta.', advertencias: 'Um pouco de prudência evita tropeços.' },
  'maior-09-eremita': { conselhos: 'Desacelere, faça silêncio e escute a sua voz interior.' },
  'maior-10-roda': { conselhos: 'Aproveite as mudanças a seu favor.', advertencias: 'A vida tem altos e baixos: aproveite as fases boas e se prepare para as mais difíceis.' },
  'maior-13-morte': { conselhos: 'Deixe ir o que já cumpriu o seu papel; algo novo está começando.' },
  'maior-15-diabo': { aprendizados: 'Reconhecer o que prende você e perceber que dá para se soltar.' },
  'maior-17-estrela': { conselhos: 'Confie em você e cuide do que quer ver crescer.' },
  'copas-01-as': { advertencias: 'Sinta tudo, mas com consciência: emoção demais também transborda.' },
  'copas-04-quatro': { advertencias: 'Quem fica de braços cruzados pode deixar uma boa chance passar.' },
  'copas-05-cinco': { aprendizados: 'Mesmo depois de uma perda, ainda existe muita coisa boa e um caminho pela frente.', conselhos: 'Viva a tristeza, mas olhe também para o que continua bom na sua vida.' },
  'copas-07-sete': { conselhos: 'Escolha um sonho e trate-o como um projeto de verdade.' },
  'copas-13-rainha': { advertencias: 'Proteger o próprio coração também é sabedoria.' },
  'copas-14-rei': { desenvolvimentoPessoal: 'Sentir as emoções sem deixar que elas mandem em você.', advertencias: 'Ter calma não é deixar de sentir.' },
  'ouros-02-dois': { advertencias: 'Dar conta de tudo ao mesmo tempo tem limite.' },
  'ouros-11-valete': { advertencias: 'Só planejar não faz o dinheiro render: é preciso agir.' },
  'ouros-12-cavaleiro': { advertencias: 'Método demais pode virar imobilidade.' },
  'espadas-01-as': { advertencias: 'Palavras e decisões firmes podem ferir: use a verdade com cuidado.' },
  'espadas-06-seis': { bloqueios: 'Carregar todas as dores do passado com você.' },
  'paus-03-tres': { advertencias: 'Os resultados demoram um pouco: planeje a espera.' },
  'paus-10-dez': { conselhos: 'Largue alguns pesos pelo caminho e olhe para onde você está indo.' },
  'paus-12-cavaleiro': { advertencias: 'Correr demais esgota a energia.' },
};

function compor(dossie, x) {
  const sem = dossie.semente;
  const P = x.porPos;
  const nomeO = (c) => (c.invertida ? `${c.nome} ${/^Os? /.test(c.nome) ? "invertido" : "invertida"}` : c.nome);
  const ficha = (c) => obterCarta(c.cartaId).ficha;
  const e = (c) => c.essencia;
  const usados = new Set();
  const usar = (t) => { const k = sa(sp(t || '')); if (!t || usados.has(k)) return null; usados.add(k); return t; };

  // ======================================================================
  // REGRA DE OURO DESTA VERSÃO: o texto nunca cita o nome das cartas.
  // Ele diz o que cada carta disse (com as frases concretas da ficha) e o que a combinação traz.
  // O nome e a imagem de cada carta já aparecem na tela e no relatório, ao lado de cada resposta.
  // ======================================================================
  const semCarta = (t) => !x.cartas.some((o) => citaNome(t, o.nome));
  const ALTERNATIVOS = { aprendizados: ['desenvolvimentoPessoal', 'luz'], luz: ['aprendizados'], bloqueios: ['resistencias', 'sombra'], oportunidades: ['recomecos', 'luz'],
    desenvolvimentoPessoal: ['aprendizados', 'luz'], conselhos: ['desenvolvimentoPessoal', 'aprendizados'], advertencias: ['resistencias'], resistencias: ['bloqueios'],
    recomecos: ['encerramentos', 'espiritualidade'], normal: ['fundamental'], fundamental: ['normal'],
    carreira: ['trabalho'], trabalho: ['carreira'], dinheiro: ['trabalho'], relacionamentos: ['amor', 'familia'], espiritualidade: ['recomecos', 'encerramentos'],
    encerramentos: ['recomecos', 'espiritualidade'], amor: ['relacionamentos'], familia: ['relacionamentos'] };
  // recados que descrevem a figura da carta (taça, espada, ponte…) confundem quem não conhece tarô
  const IMAGEM = /\b(taças?|cálices?|espadas?|bastões|bastão|moedas?|pentáculos?|trouxa|cachorro|cão|navios?|barcos?|ponte|trono|coroa|cajado|lanterna|leão|cavalo|correntes?|anjo|castelo|círculo)\b/i;
  /** Texto da ficha da carta, sem nome de carta dentro (se tiver, usa o campo seguinte). */
  const dito = (c, campo) => {
    const plano = SEM_IMAGEM[c.cartaId] || {};
    const opcoes = [campo, ...(ALTERNATIVOS[campo] || [])].map((k) => plano[k] || ficha(c)[k]).filter(Boolean);
    // sem dois-pontos dentro do recado (o texto já usa dois-pontos para apresentar o recado)
    const ok = (t) => semCarta(t) && !IMAGEM.test(t) && !/^".*"/.test(t);
    return min(sp(opcoes.find(ok) || opcoes.find(semCarta) || 'seguir com calma e confiança')).replace(/:\s+/g, ', ');
  };
  /** O assunto da carta nesta tiragem: normal → o sentido principal; invertida → o primeiro sentido invertido. */
  const assunto = (c) => {
    if (c.invertida) { const t = (ficha(c).invertida || []).find(semCarta); if (t) return min(sp(t)); }
    return min(sp(String(dito(c, 'fundamental')).split(/[,;—]/)[0])); // só o núcleo: "dor emocional", "ruptura e revelação"
  };
  /** O que a carta mostra, em frase corrida (sem "Indica…", sem nome de carta). */
  const mostra = (c) => {
    if (c.invertida) return assunto(c);
    return min(sp(dito(c, 'normal').replace(/^(indica|fala de|aponta para|aponta|sinaliza|anuncia|traz|convida a|convida)\s+/i, '')));
  };
  const leve = (t) => !/angusti|profissional|depress|desesper|morte|luto/.test(sa(t));
  const NOME_POS = { licao: 'a lição', gratidao: 'o que você agradece', desapego: 'o que você solta', oportunidades: 'o que se abre', foco: 'o seu foco', conselho: 'o conselho' };
  const CONTEUDO_POS = { licao: 'aprendizados', gratidao: 'luz', desapego: 'bloqueios', oportunidades: 'oportunidades', foco: 'desenvolvimentoPessoal', conselho: 'conselhos' };
  const conteudo = (c) => dito(c, CONTEUDO_POS[c.posicaoId]);
  /** Tipo de relação entre duas posições (do dossiê ou deduzido pelos temas). */
  const tipoEntre = (a, b) => {
    const r = dossie.combinacoes.relacoes.find((rel) => rel.posicoes.length === 2 && rel.posicoes.includes(a.posicaoId) && rel.posicoes.includes(b.posicaoId));
    if (r) return r.tipo;
    const ta = S.temasDe(a.cartaId); const tb = S.temasDe(b.cartaId);
    if (S.passagens(S.TRANSFORMACOES, ta, tb).length) return 'transformacao';
    if (S.temasOpostos(ta, tb).length) return 'contradicao';
    if (ta.some((t) => tb.includes(t))) return 'reforco';
    return 'continuidade';
  };
  /** Nota pronta da ficha para esta dupla de cartas (ex.: "Cura depois da dor."). */
  const notaDupla = (a, b) => {
    const n = (ficha(a).relacoes || []).find((r) => r.com === b.cartaId) || (ficha(b).relacoes || []).find((r) => r.com === a.cartaId);
    return n && semCarta(n.nota) ? min(sp(n.nota)) : null;
  };
  /** O que a combinação traz, em uma frase clara. */
  const RESULTADO = {
    reforco: (A, B) => `${maiusc(NOME_POS[A])} e ${NOME_POS[B]} dizem a mesma coisa, então esse recado vem forte para você`,
    complementacao: (A, B) => `${maiusc(NOME_POS[A])} e ${NOME_POS[B]} se completam: uma coisa fortalece a outra`,
    contradicao: (A, B) => `${maiusc(NOME_POS[A])} e ${NOME_POS[B]} puxam para lados diferentes, e o segredo é equilibrar: dá para viver os dois, cada um na sua hora`,
    espelhamento: (A, B) => `${maiusc(NOME_POS[A])} e ${NOME_POS[B]} contam a mesma história, para você não esquecer`,
    bloqueio: (A, B) => `Cuidando de ${NOME_POS[A]}, ${NOME_POS[B]} flui melhor`,
    transformacao: (A, B) => `${maiusc(NOME_POS[A])} se transforma em ${NOME_POS[B]}: o que você viveu vira base para o que vem`,
    progressao: (A, B) => `${maiusc(NOME_POS[A])} prepara ${NOME_POS[B]}: é um passo de cada vez`,
    resolucao: (A, B) => `${maiusc(NOME_POS[B])} mostra a saída para ${NOME_POS[A]}`,
    transicao: (A, B) => `É uma passagem: termina ${NOME_POS[A]} e começa ${NOME_POS[B]}`,
    continuidade: (A, B) => `${maiusc(NOME_POS[A])} continua em ${NOME_POS[B]}: o caminho segue na mesma direção`,
    ruptura: (A, B) => `Uma fase fecha para outra abrir: ${NOME_POS[A]} dá lugar a ${NOME_POS[B]}`,
    'causa-consequencia': (A, B) => `${maiusc(NOME_POS[A])} leva a ${NOME_POS[B]}: uma coisa puxa a outra`,
  };
  /** Contrações do português para os rótulos das posições ("de o" → "do", "a o" → "ao"…). */
  const ctr = (t) => t.replace(/(^|\s)(de|em|a|De|Em|A) (o|a|os|as) /g, (m, ini, p, art) => {
    const r = { de: { o: 'do', a: 'da', os: 'dos', as: 'das' }, em: { o: 'no', a: 'na', os: 'nos', as: 'nas' }, a: { o: 'ao', a: 'à', os: 'aos', as: 'às' } }[p.toLowerCase()][art];
    return ini + (p[0] === p[0].toUpperCase() ? r[0].toUpperCase() + r.slice(1) : r) + ' ';
  });
  const resultadoDe = (tipo, A, B) => ctr((RESULTADO[tipo] || RESULTADO.continuidade)(A, B));
  const combinacao = (c, o) => {
    const [A, B] = c.ordemRevelacao < o.ordemRevelacao ? [c, o] : [o, c];
    const nota = notaDupla(A, B);
    const base = resultadoDe(tipoEntre(A, B), A.posicaoId, B.posicaoId);
    return nota ? `${base}. Essa combinação traz: ${nota}` : base;
  };
  const N = (v) => NUMEROS[v] || NUMEROS[String(v).split('').reduce((a, d) => a + Number(d), 0)];
  const ano = (v) => ANOS_PESSOAIS[v];
  const arcAnual = ARCANOS[x.arcanoAnual.id];
  const pesadaNormal = (c) => (pesada(c) || desafiadora(c)) && !c.invertida;
  /** Só temas difíceis (ex.: dor, perda): aí a lição e a gratidão falam de travessia. */
  const muitoPesada = (c) => !c.invertida && S.temasDe(c.cartaId).length > 0 && S.temasDe(c.cartaId).every((t) => S.NEGATIVOS.has(t));
  /** A combinação dita dentro de uma resposta: com o recado concreto da outra carta. */
  const CURTA = {
    reforco: 'as duas dizem a mesma coisa, então esse recado vem forte', complementacao: 'uma coisa fortalece a outra',
    contradicao: 'são forças diferentes, e o segredo é equilibrar as duas', espelhamento: 'o mesmo recado aparece duas vezes',
    bloqueio: 'cuidando de uma, a outra flui melhor', transformacao: 'o que você viveu vira base para o que vem', progressao: 'é um passo de cada vez',
    resolucao: 'aí está a saída', transicao: 'uma fase termina para a outra começar', continuidade: 'o caminho segue na mesma direção',
    ruptura: 'uma fase termina para a outra começar', 'causa-consequencia': 'uma coisa puxa a outra',
  };
  const conversa = (c, o) => {
    const nota = notaDupla(c, o);
    return `Isso conversa com ${NOME_POS[o.posicaoId]} (${conteudo(o)}): ${nota ? `juntas, elas trazem ${nota}` : CURTA[tipoEntre(c, o)] || CURTA.continuidade}`;
  };

  // ---------- variação: cada consulta escolhe as suas frases, e uma mesma frase não se repete na consulta ----------
  const v = (chave, lista) => escolher(lista, sem, chave);
  const anoX = x.anoQueEncerra; const anoY = x.anoNovo;
  const apAno = (n, campo, i = 0) => { const a = ano(n) || {}; const l = a[campo] || []; return min(sp(l[i] || l[0] || '')); };
  const temas6 = (c) => S.temasDe(c.cartaId);
  const nucleo = (t) => min(sp(String(t).split(/[,;—]/)[0]));
  /** Carta que, nesta tiragem, fala de algo difícil (tema pesado de pé, ou sentido invertido negativo). */
  // invertida: só não é difícil quando a carta de pé é pesada (aí a inversão alivia, ex.: dor → cura)
  const dificil = (c) => (c.invertida ? polaridade(c) <= 0 : temas6(c).some((t) => S.NEGATIVOS.has(t)));
  /** Como a carta entra na história das fileiras (sem repetir o recado inteiro). */
  const narr = (c) => {
    if (c.posicaoId === 'desapego') return nucleo(dito(c, 'sombra'));
    if (c.posicaoId === 'gratidao') return muitoPesada(c) ? `ter atravessado ${assunto(c)}` : dificil(c) ? nucleo(dito(c, 'aprendizados')) : assunto(c);
    return dificil(c) ? nucleo(dito(c, 'luz')) : assunto(c);
  };
  const aplicacoesUsadas = new Set();
  const aplicacaoDe = (c) => {
    const a = temas6(c).map((t) => APLICACOES[t]).find((t) => t && !aplicacoesUsadas.has(t));
    if (a) aplicacoesUsadas.add(a);
    return a || null;
  };

  // ---------- 1. Lição ----------
  const c1 = P.licao;
  const nota12 = notaDupla(c1, P.gratidao);
  const ap1 = aplicacaoDe(c1);
  const r1 = juntar([
    muitoPesada(c1)
      ? `${anoX} não foi um ano fácil, e justamente por isso deixa uma lição valiosa: ${conteudo(c1)}`
      : v('q1a', [`Olhando para trás, ${anoX} deixa uma lição bem clara para você: ${conteudo(c1)}`, `Se tem uma coisa que ${anoX} quis te ensinar, é esta: ${conteudo(c1)}`, `A lição que fica de ${anoX} é esta: ${conteudo(c1)}`]),
    dificil(c1) ? v('q1c', [`Ela veio de momentos de ${assunto(c1)}, que agora ficam para trás`, `Você aprendeu isso passando por ${assunto(c1)}, e esse aprendizado é seu`])
      : v('q1b', [`Ela nasce de tudo o que você viveu: ${mostra(c1)}`, `Você aprendeu isso na prática, vivendo ${mostra(c1)}`, `Foi no dia a dia que isso apareceu: ${mostra(c1)}`]),
    nota12 ? `E, somada ao que você tem para agradecer, essa lição traz ${nota12}` : null,
    `Isso tem tudo a ver com o seu caminho de vida ${x.caminho}: ${min(fr(N(x.caminho).aprendizados[0]))}`,
    `Para ${anoY}, leve isto com você: ${dito(c1, 'desenvolvimentoPessoal')}`,
    ap1 ? `Um jeito prático de usar essa lição: ${ap1}` : null,
  ]);

  // ---------- 2. Gratidão ----------
  const c2 = P.gratidao;
  const r2 = juntar([
    muitoPesada(c2)
      ? `Agradeça por ter atravessado uma fase de ${assunto(c2)}: você saiu dela mais forte do que entrou`
      : v('q2a', [`Agradeça pelo que ${anoX} mostrou de bom em você: ${conteudo(c2)}`, `O presente de ${anoX} para você foi este: ${conteudo(c2)}`, `Vale reconhecer o que você mostrou de melhor em ${anoX}: ${conteudo(c2)}`]),
    muitoPesada(c2) ? `E reconheça o que essa fase revelou em você: ${conteudo(c2)}`
      : c2.invertida ? `E isso vale ainda mais porque o ano também trouxe ${assunto(c2)}, e você seguiu em frente`
        : dificil(c2) ? `Isso veio de uma fase de ${assunto(c2)}, e você atravessou` : v('q2b', [`Isso apareceu no seu ano assim: ${mostra(c2)}`, `Deu para ver isso em momentos de ${mostra(c2)}`]),
    v('q2d', [`Reconhecer isso é importante: são essas qualidades que você leva para ${anoY}`, `Não deixe isso passar batido: é com isso que você entra em ${anoY}`]),
    `O seu número da alma ${x.alma} explica por que isso importa tanto: ${min(fr(N(x.alma).motivacoes[0]))}`,
    v('q2c', [`Uma sugestão simples: anote três momentos bons de ${anoX}, mesmo pequenos, e releia essa lista no começo do ano`,
      `Antes da virada, agradeça em voz alta por três coisas deste ano, nem que sejam pequenas`,
      `Se puder, escreva um bilhete de agradecimento para alguém que fez parte do seu ${anoX}`]),
  ]);

  // ---------- 3. Desapego ----------
  const c3 = P.desapego;
  const desafioTxt = DESAFIOS[x.desafio] ? DESAFIOS[x.desafio].desafio[0] : null;
  const r3 = juntar([
    v('q3a', [`O que pode ficar em ${anoX} é isto: ${conteudo(c3)}`, `Para entrar mais leve em ${anoY}, vale deixar isto para trás: ${conteudo(c3)}`]),
    pesadaNormal(c3)
      ? `É um peso de ${assunto(c3)}, e ele não precisa ir com você`
      : c3.invertida && polaridade(c3) < 0
        ? `O que está travando aqui é ${assunto(c3)}, e isso pode ir embora`
        : c3.invertida
          ? `E a boa notícia: ${assunto(c3)} já começa a aparecer em você`
        : `Não é largar o que é bom (${assunto(c3)}); é soltar o excesso, a cobrança e o apego`,
    `Na prática, deixe ir: ${dito(c3, 'resistencias')}`,
    'Desapegar, aqui, não é cortar pessoas nem tomar decisões drásticas: é soltar, com calma, hábitos, medos e expectativas que pesam',
    desafioTxt ? `O seu desafio numerológico ${x.desafio} ajuda nisso: ${min(fr(desafioTxt))}` : null,
  ]);

  // ---------- 4. Oportunidades ----------
  const c4 = P.oportunidades;
  const nota34 = notaDupla(c3, c4);
  const r4 = juntar([
    v('q4a', [`Em ${anoY}, o que se abre para você é isto: ${conteudo(c4)}`, `A porta que se abre em ${anoY} é esta: ${conteudo(c4)}`]),
    !c4.invertida && dificil(c4)
      ? `Essa chance aparece quando você cuida de ${assunto(c4)}: cuidando disso, as portas se abrem`
      : c4.invertida && c4.carga < 0
        ? `E a notícia é boa: ${assunto(c4)}`
        : c4.invertida
          ? `Para aproveitar bem, cuide de um ponto: ${assunto(c4)}`
          : `É tempo de ${mostra(c4)}`,
    nota34 ? `E quando você solta o que pesa, isso fica ainda mais claro: ${nota34}` : null,
    `Você tem talento para aproveitar isso. O seu número de expressão ${x.expressao} mostra: ${min(fr(N(x.expressao).talentos[0]))} E o ano pessoal ${x.apY} favorece ${min(fr(ano(x.apY).favorece[0]))}`,
    'As possibilidades estão aí, e quem faz acontecer é você',
  ]);

  // ---------- 5. Foco ----------
  const c5 = P.foco;
  const ap5 = [aplicacaoDe(c5), aplicacaoDe(c5)].filter(Boolean);
  const r5 = juntar([
    v('q5a', [`Em ${anoY}, ponha a sua energia nisto: ${conteudo(c5)}`, `O seu foco em ${anoY} é este: ${conteudo(c5)}`]),
    ap5.length ? `No dia a dia, isso quer dizer: ${ap5.join('; ')}` : `No dia a dia, isso quer dizer: ${dito(c5, 'trabalho')}`,
    !c5.invertida && dificil(c5) ? `O cuidado do ano é não cair em ${assunto(c5)}: quando você cuida disso, o resto anda` : c5.invertida && dificil(c5) ? `O ponto de atenção: ${assunto(c5)}` : `Esse foco traz ${mostra(c5)}`,
    'É nisso que vale colocar tempo e atenção, mesmo quando aparecerem outras urgências',
    `No ano pessoal ${x.apY}, fique de olho em ${min(fr(ano(x.apY).cuidado[0]))}`,
    v('q5c', ['Uma boa pergunta para se fazer toda semana: o que eu fiz hoje por isso?',
      'Vale escrever esse foco num papel e deixar num lugar onde você veja todo dia',
      'Quando surgir um convite ou uma decisão, pergunte: isso me aproxima ou me afasta desse foco?']),
  ]);

  // ---------- 6. Conselho ----------
  const c6 = P.conselho;
  const lembrete6 = dito(c6, 'advertencias');
  const ap6 = aplicacaoDe(c6);
  const r6 = juntar([
    v('q6a', [`O conselho das cartas para ${anoY} é este: ${dito(c6, 'conselhos')}`, `Se eu tivesse que te dar um conselho só para ${anoY}, seria este: ${dito(c6, 'conselhos')}`]),
    ap6 ? `Na prática, comece por aqui: ${ap6}` : null,
    leve(lembrete6) ? `E um lembrete: ${lembrete6}` : null,
    `A energia que acompanha o seu ano é de ${min(fr(arcAnual.anual[0])).replace(/^ano de /, '')} E o ano pessoal ${x.apY} aconselha: ${min(fr(ano(x.apY).conselho[0]))}`,
    v('q6c', ['Guarde esse conselho para os dias de dúvida: ele foi tirado para o seu ano, e não para o de qualquer pessoa',
      'Nos momentos de indecisão, volte a ele: é uma orientação simples, mas que faz diferença quando você pratica',
      'Não precisa seguir tudo de uma vez: escolha uma parte desse conselho e comece por ela']),
  ]);

  const leituras = [r1, r2, r3, r4, r5, r6].map((texto, i) => ({ posicaoId: x.cartas[i].posicaoId, texto: S.contrair(texto) }));

  // ---------- abertura e transição ----------
  const abertura = juntar([
    v('ab', [`${x.primeiroNome}, que bom ter você aqui`, `${x.primeiroNome}, a mesa está pronta para você`, `Que alegria ter você na mesa, ${x.primeiroNome}`]),
    `Esta é a sua consulta do ${CONFIG.nome}, para a virada de ${anoX} para ${anoY}`,
    'Na primeira fileira estão as cartas do ano que termina; na segunda, as do ano que começa. Vamos ver, com calma, o que elas dizem para você',
  ]);
  const transicao = juntar([
    `Em ${anoX} você viveu um ano pessoal ${x.apX}: ${apAno(x.apX, 'tema')}`,
    `Em ${anoY} você entra num ano pessoal ${x.apY}: ${apAno(x.apY, 'tema')}`,
    TRANSICOES[x.apX],
    `No mundo, ${anoY} é um ano universal ${x.universal}: ${min(sp(ANOS_UNIVERSAIS[x.universal][0]))}`,
  ]);

  // ---------- alquimia: a história das duas fileiras, sem repetir os recados ----------
  const L = x.linhas;
  const cicloAnterior = juntar([
    `Pelas cartas, ${anoX} teve três marcas: ${narr(P.licao)}, que virou aprendizado; ${narr(P.gratidao)}, que merece reconhecimento; e ${narr(P.desapego)}, que já pode ficar para trás`,
    L.anterior.carga >= 0 ? v('ca', ['É um fechamento bom: o ano termina deixando mais aprendizado do que peso', 'O saldo é positivo: você termina o ano com mais do que começou'])
      : v('ca2', ['Foi um ano que pediu muito de você, e você está saindo dele mais forte', 'Não foi um ano leve, mas foi um ano que te fez crescer']),
    `É o fim de um ciclo: ${apAno(x.apX, 'cicloEncerramento')}`,
  ]);
  const novoCiclo = juntar([
    `Para ${anoY}, o desenho é outro: ${narr(P.oportunidades)} aparece como porta que se abre, ${narr(P.foco)} como foco e ${narr(P.conselho)} como orientação`,
    L.novo.carga >= L.anterior.carga ? `${anoY} chega com mais fôlego do que ${anoX}` : `${anoY} é um ano de construir com calma, e cada passo conta`,
    `O seu ano pessoal ${x.apY} dá o tom: ${apAno(x.apY, 'tema', 1)}`,
  ]);
  // ---------- combinações: cada dupla responde a uma pergunta concreta, com informação nova ----------
  // Usa campos da ficha que não aparecem nas respostas nem no resumo (pessoas, trabalho, dinheiro, recomeço, jeito de encerrar),
  // para trazer contexto sem repetir. Carta invertida ganha um cuidado específico.
  const cuidadoInv = (c) => {
    if (!c.invertida) return null;
    const t = (ficha(c).invertida || []).slice(1).find((f) => semCarta(f) && !IMAGEM.test(f));
    return t ? `Só tenha um cuidado: ${min(sp(t))}` : null;
  };
  const cuidadosDitos = new Set(); // cada cuidado de carta invertida aparece uma vez só
  const cuidado1 = (c) => { if (!c.invertida || cuidadosDitos.has(c.posicaoId)) return null; const t = cuidadoInv(c); if (t) cuidadosDitos.add(c.posicaoId); return t; };
  const { licao: Lc, gratidao: Gr, desapego: De, oportunidades: Op, foco: Fo, conselho: Co } = P;
  const COMBINA = {
    'gratidao|licao': () => [
      `Quem e o que te ajudou a aprender em ${anoX}? Olhando para as suas relações, as cartas mostram isto: ${dito(Gr, 'relacionamentos')}`,
      'Reconheça quem esteve do seu lado nessa caminhada: vale agradecer pessoalmente, nem que seja com uma mensagem',
      cuidado1(Gr)],
    'desapego|licao': () => [
      `Como fechar ${anoX} do jeito certo? O que você aprendeu é justamente o que torna mais fácil soltar`,
      `E o jeito de encerrar que as cartas sugerem é este: ${dito(De, 'encerramentos')}. Um fechamento bem feito evita levar pendências para o ano novo`,
      cuidado1(De)],
    'desapego|oportunidades': () => [
      `Aqui está a troca do ano: o que sai e o que entra no lugar. Quando você abre mão do que pesa, chega um recomeço: ${dito(Op, 'recomecos')}`,
      'É como arrumar um armário: só cabe o novo quando o velho sai',
      cuidado1(Op)],
    'foco|oportunidades': () => [
      dificil(Op) ? `Onde a oportunidade de ${anoY} pode render mais? No trabalho, primeiro algo se encerra para abrir espaço: ${dito(Op, 'carreira')}`
        : `Onde a oportunidade de ${anoY} pode render mais? No trabalho, as cartas apontam para isto: ${dito(Op, 'carreira')}`,
      `${dificil(Fo) ? 'No dinheiro, o ponto a organizar é este' : 'E no dinheiro'}: ${dito(Fo, 'dinheiro')}. Juntar a chance certa com a energia certa é o que faz o ano andar`,
      cuidado1(Fo)],
    'conselho|foco': () => [
      `Como manter o foco o ano inteiro, sem se perder? ${dificil(Fo) ? 'No dia a dia, o que pede ajuste é isto' : 'No dia a dia, ele aparece assim'}: ${dito(Fo, 'trabalho')}`,
      `E, por dentro, o conselho pede ${dito(Co, 'desenvolvimentoPessoal')}. Foco não é fazer tudo: é escolher bem onde pôr o seu tempo`,
      cuidado1(Co)],
    'licao|oportunidades': () => [
      `O que você aprendeu em ${anoX} vira bagagem para ${anoY}. A lição prepara um recomeço: ${dito(Lc, 'recomecos')}`,
      dificil(Op) ? `Nas relações, o novo ano pede uma limpeza: ${dito(Op, 'relacionamentos')}` : `E nas relações, o novo ano traz isto: ${dito(Op, 'relacionamentos')}`,
      cuidado1(Lc)],
    'foco|gratidao': () => [
      `Você não começa ${anoY} do zero. O que você já tem a seu favor, no trabalho: ${dito(Gr, 'carreira')}`,
      dificil(Fo) ? `Com as pessoas, o ponto de atenção é este: ${dito(Fo, 'relacionamentos')}` : `Use isso também com as pessoas, porque o foco do ano passa por elas: ${dito(Fo, 'relacionamentos')}`,
      cuidado1(Gr)],
    'conselho|desapego': () => [
      `Como fazer essa mudança sem sofrer? Para soltar o que pesa, as cartas sugerem um caminho por dentro: ${dito(Co, 'espiritualidade')}`,
      'Mudança feita com calma dura mais do que mudança feita na marra',
      cuidado1(De)],
  };
  const pares = x.pares.map((p) => {
    const a = P[p.a]; const b = P[p.b];
    const tipo = p.relacao ? p.relacao.tipo : tipoEntre(a, b);
    const chave = [p.a, p.b].sort().join('|');
    const nota = notaDupla(a, b);
    const corpo = COMBINA[chave] ? COMBINA[chave]() : [resultadoDe(tipo, p.a, p.b)];
    const texto = juntar([...corpo, nota ? `Essa combinação traz ${nota}` : null]);
    return { posicoes: [p.a, p.b], rotulo: p.rotulo, tipo, rotuloTipo: p.relacao ? p.relacao.rotuloTipo : null, texto: S.contrair(texto) };
  });
  const diferenca = L.novo.carga - L.anterior.carga;
  const virada = juntar([
    diferenca >= 0 ? `Olhando as seis cartas juntas, a virada é boa: ${anoY} chega mais leve do que ${anoX} foi` : `Olhando as seis cartas juntas, ${anoY} é um ano de construir com calma, e você tem o que precisa para isso`,
    v('vr', ['A grande virada da sua mesa está em trocar o peso do que você solta pela porta que se abre: é aí que o ano muda de cor',
      'A chave da virada é simples: quanto mais você solta o que pesa, mais espaço sobra para o que está chegando']),
    `É uma transformação que combina com o seu ano pessoal ${x.apY}: ${apAno(x.apY, 'cicloTransformacao')}`,
    `Daí vem a sua palavra para ${anoY}`,
  ]);

  // ---------- resumo ----------
  // No resumo, na mensagem, na afirmação e no conselho final as cartas NÃO são citadas pelo nome:
  // diz-se o que elas disseram (a lição, o que agradecer, o que soltar, o que se abre, onde focar e o conselho).
  const licaoTxt = dito(P.licao, 'aprendizados');
  const gratidaoTxt = dito(P.gratidao, 'luz');
  const soltarTxt = dito(P.desapego, 'bloqueios');
  const oportTxt = dito(P.oportunidades, 'oportunidades');
  const focoTxt = dito(P.foco, 'desenvolvimentoPessoal');
  const conselhoTxt = maiusc(dito(P.conselho, 'conselhos'));
  const forcaTxt = dito(P.conselho, 'luz');
  const resumo = {
    levar: S.contrair(`A lição de ${x.anoQueEncerra}: ${licaoTxt}.`),
    agradecer: S.contrair(`O que ${x.anoQueEncerra} mostrou de bom em você: ${gratidaoTxt}.`),
    deixarParaTras: S.contrair(`${maiusc(soltarTxt)}. Sem pressa, um pouco de cada vez.`),
    oportunidades: S.contrair(`Em ${x.anoNovo}: ${oportTxt}.`),
    foco: S.contrair(`Pôr a sua energia em ${focoTxt}.`),
    conselho: S.contrair(conselhoTxt.length >= 26 ? `${maiusc(conselhoTxt)}.` : `O conselho das cartas: ${min(conselhoTxt)}.`),
  };
  // áreas da vida: cada área fala por uma das cartas do novo ciclo
  const novas = ['oportunidades', 'foco', 'conselho'].map((id) => P[id]);
  const usadasArea = {};
  const areas = {};
  // cartas invertidas positivas pedem calma — dito de jeitos diferentes, sem repetir
  const RITMOS = [', no seu ritmo e sem pressa', ', com calma e passo a passo', ', devagar e com constância'];
  let ritmoUsado = 0;
  ['trabalho', 'financas', 'amor', 'familia', 'saude'].forEach((area) => {
    const pont = novas.map((c) => {
      const naipe = (obterCarta(c.cartaId).naipe || '');
      const g = grupoDaCarta(c);
      const v = ((AFINIDADE_NAIPE[naipe] || {})[area] || 0) + ((AFINIDADE_GRUPO[g] || {})[area] || 0) + (c.posicaoId === 'foco' ? 0.3 : 0) - (usadasArea[c.posicaoId] || 0) * 2.5 - ((usadasArea[c.posicaoId] || 0) >= 2 ? 100 : 0);
      return { c, g, v };
    }).sort((a, b) => b.v - a.v);
    const { c, g } = pont[0];
    usadasArea[c.posicaoId] = (usadasArea[c.posicaoId] || 0) + 1;
    const frase = AREAS[area][g] || AREAS[area].mente;
    const anoY = ano(x.apY);
    const extra = area === 'trabalho' ? anoY.carreira[0] : area === 'financas' ? anoY.dinheiro[0] : area === 'saude' ? `Ponto de atenção do ano pessoal ${x.apY}: ${min(sp(anoY.cuidado[0]))}.`
      : area === 'familia' ? anoY.favorece[0] : (anoY.relacionamentos || []).find((t) => !AMOR_PROIBIDO.test(sa(t)));
    const ritmo = c.invertida && c.carga >= 0 && ritmoUsado < RITMOS.length ? RITMOS[ritmoUsado++] : '';
    const numeroArea = area === 'saude' ? `No seu ano pessoal ${x.apY}, cuide de: ${min(sp(anoY.cuidado[0]))}.` : extra ? `O seu ano pessoal ${x.apY} reforça: ${min(fr(extra))}` : '';
    const textoArea = S.contrair(`${maiusc(frase)}${ritmo}. ${numeroArea}${area === 'amor' ? ' Isso vale para viver melhor o relacionamento que você tem e também a relação com o seu próprio coração.' : ''}`.replace(/\s+/g, ' ').trim());
    areas[area] = { titulo: AREAS[area].titulo, carta: c.nome, posicaoId: c.posicaoId, texto: textoArea };
  });
  resumo.areas = areas;

  // ---------- palavra do ano ----------
  const pal = x.palavra;
  const palavraDoAno = {
    palavra: pal.palavra,
    justificativa: S.contrair(`${pal.palavra} é a palavra que resume a sua mesa para ${x.anoNovo} e combina com o seu ano pessoal ${x.apY}. Use como um lembrete: quando ficar em dúvida entre dois caminhos, escolha o que tem mais ${pal.palavra.toLowerCase()}.`),
  };

  // ---------- afirmação ----------
  const dons = sp(N(x.expressao).talentos[0]).split(/, | e /).map((t) => t.trim().toLowerCase()).filter(Boolean);
  const dom = dons.length > 1 ? `${dons[0]} e ${dons[1]}` : dons[0];
  const afirmacao = S.contrair(v('af', [
    `Eu fecho ${anoX} com gratidão pelo que aprendi e solto o que já não me serve. Eu abro espaço para o novo, confio no meu jeito de ${dom} e deixo que ${pal.palavra.toLowerCase()} guie o meu ${anoY}.`,
    `Eu agradeço tudo o que ${anoX} me ensinou e sigo mais leve. Em ${anoY}, eu confio no meu jeito de ${dom}, e ${pal.palavra} é a minha palavra.`,
  ]));

  // ---------- mensagem final (curta, afetiva, sem repetir os recados) ----------
  const mensagemFinal = juntar([
    v('mf1', [`${x.primeiroNome}, obrigada por abrir este portal comigo`, `${x.primeiroNome}, que bom que você veio`]),
    L.anterior.carga < 0 ? `Eu sei que ${anoX} pediu muito de você, e mesmo assim você chegou até aqui com o coração aberto` : `Você fecha ${anoX} com mais aprendizado do que peso, e isso já é motivo para comemorar`,
    `Que ${anoY} chegue do jeito que as suas cartas mostram: ${apAno(x.apY, 'tema', 1)}`,
    `Guarde a palavra ${pal.palavra} perto de você`,
    v('mf2', ['Vá com leveza: as cartas mostram o caminho, e quem caminha é você', 'E vá com leveza: o caminho está aberto, e o primeiro passo é seu']),
  ]);

  // ---------- conselho final: uma conversa, não uma lista ----------
  // Não repete os recados das respostas: traz o arco do ano, o ponto mais luminoso da mesa, um cuidado e um plano simples.
  const desafiosMesa = ORDEM.map((id) => P[id]).filter((c) => (desafiadora(c) || pesada(c)) && c.posicaoId !== 'conselho');
  const cartaCuidado = desafiosMesa.find((c) => leve(ficha(c).advertencias || ''));
  const cuidado = cartaCuidado ? dito(cartaCuidado, 'advertencias') : null;
  const luminosa = ['oportunidades', 'foco', 'licao', 'conselho'].map((id) => P[id]).filter((c) => !c.invertida).sort((a, b) => b.carga - a.carga)[0];
  const brilho = luminosa ? dito(luminosa, 'luz') : null;
  const apInicio = aplicacaoDe(P.oportunidades) || aplicacaoDe(P.licao);
  const conselhoFinal = juntar([
    v('cf1', [`${x.primeiroNome}, se eu pudesse resumir a sua mesa numa conversa, eu diria assim`, `${x.primeiroNome}, antes de você ir, quero juntar tudo numa conversa só`]),
    `${L.anterior.carga < 0 ? 'Você vem de um ano que exigiu bastante' : 'Você vem de um ano que te ensinou muito'}, e entra num ano pessoal ${x.apY}, tempo de ${apAno(x.apY, 'favorece', 1)}`,
    brilho ? `O que mais brilha na sua mesa é isto: ${brilho}. Use isso a seu favor` : null,
    cuidado ? `O que pede atenção é outra coisa: ${cuidado}` : 'E a boa notícia é que a sua mesa não traz nenhum grande peso: o caminho está aberto',
    apInicio ? `Para começar o ano, uma ideia prática: ${apInicio}` : null,
    `Ao longo dos meses, lembre: ${apAno(x.apY, 'conselho', 1)}`,
    `E nos dias de cansaço, volte para o essencial: ${apAno(x.apY, 'desenvolvimentoPessoal')}`,
    v('cf2', ['Você não precisa resolver o ano inteiro em janeiro. Um passo de cada vez, com leveza, já muda muita coisa',
      'O ano não se resolve num dia só. Vá no seu ritmo, cuidando bem de você, e deixe o resto acontecer']),
  ]);

  return {
    abertura, transicaoNumerologica: transicao, leituras,
    alquimia: { cicloAnterior, novoCiclo, pares, virada },
    resumo, palavraDoAno, mensagemFinal, afirmacao, conselhoFinal,
  };
}

// ------------------------------------------------------------------ IA
function ferramenta(dossie) {
  const ids = ORDEM;
  const ent = dossie.modalidade.regras.entrega;
  const str = (mn, mx) => ({ type: 'string', minLength: mn, maxLength: mx });
  return {
    name: 'entregar_portal_ano_novo',
    description: 'Entrega a consulta completa do Portal de Ano Novo para a mesa já sorteada.',
    input_schema: {
      type: 'object', additionalProperties: false,
      required: ['abertura', 'transicaoNumerologica', 'leituras', 'alquimia', 'resumo', 'palavraDoAno', 'mensagemFinal', 'afirmacao', 'conselhoFinal'],
      properties: {
        abertura: str(120, 700),
        transicaoNumerologica: str(250, 1600),
        leituras: {
          type: 'array', minItems: 6, maxItems: 6,
          items: { type: 'object', additionalProperties: false, required: ['posicaoId', 'texto'], properties: { posicaoId: { type: 'string', enum: ids }, texto: str(ent.leituraMin, ent.leituraMax) } },
        },
        alquimia: {
          type: 'object', additionalProperties: false, required: ['cicloAnterior', 'novoCiclo', 'pares', 'virada'],
          properties: {
            cicloAnterior: str(250, 1400),
            novoCiclo: str(250, 1400),
            pares: {
              type: 'array', minItems: 8, maxItems: 10,
              items: { type: 'object', additionalProperties: false, required: ['posicoes', 'texto'], properties: { posicoes: { type: 'array', minItems: 2, maxItems: 2, items: { type: 'string', enum: ids } }, texto: str(120, 900) } },
            },
            virada: str(400, 2400),
          },
        },
        resumo: {
          type: 'object', additionalProperties: false, required: ['levar', 'agradecer', 'deixarParaTras', 'oportunidades', 'foco', 'conselho', 'areas'],
          properties: {
            levar: str(20, 400), agradecer: str(20, 400), deixarParaTras: str(20, 400), oportunidades: str(20, 400), foco: str(20, 400), conselho: str(20, 400),
            areas: {
              type: 'object', additionalProperties: false, required: ['saude', 'trabalho', 'financas', 'familia', 'amor'],
              properties: Object.fromEntries(['saude', 'trabalho', 'financas', 'familia', 'amor'].map((k) => [k, {
                type: 'object', additionalProperties: false, required: ['texto', 'posicaoId'],
                properties: { posicaoId: { type: 'string', enum: ids }, texto: str(80, 600) },
              }])),
            },
          },
        },
        palavraDoAno: { type: 'object', additionalProperties: false, required: ['palavra', 'justificativa'], properties: { palavra: str(3, 24), justificativa: str(60, 900) } },
        mensagemFinal: str(300, 1600),
        afirmacao: str(80, 520),
        conselhoFinal: str(600, 2600),
      },
    },
  };
}

function instrucoes() {
  return `FORMATO: ${CONFIG.nome} — ${CONFIG.subtitulo}
Estrutura obrigatória: abertura (nome, modalidade, período, saudação breve) → transição numerológica (ano pessoal que se encerra e novo ano pessoal) → seis respostas na ordem → alquimia da virada → resumo (levar, agradecer, deixar para trás, oportunidades, foco, conselho) → palavra do ano (uma só palavra) → mensagem final.

AS SEIS PERGUNTAS (responda exatamente a elas, sem trocar por previsão mensal):
1. Lição — "Qual lição eu deveria levar junto comigo para o próximo ano?" Considere aprendizados, amadurecimento, experiências, padrões, conhecimentos, caminho de vida, ano pessoal que se encerra e a combinação com as cartas 2 e 3. Diga diretamente qual aprendizado a carta simboliza e como ele contribui para o próximo ano.
2. Gratidão — "Pelo que eu deveria ser mais grato no ano passado?" Considere conquistas, aprendizados, superações, recursos pessoais, oportunidades que podem ter passado despercebidas, número da alma, ano pessoal que se encerra e a combinação com a carta 1. NÃO invente acontecimentos: ofereça aspectos que a pessoa possa reconhecer.
3. Desapego — "Do que eu deveria abrir mão para ter um bom novo começo no próximo ano?" Considere apegos, resistências, medos, crenças, comportamentos, hábitos, padrões, desafios numerológicos e a combinação com as cartas 1 e 4. Diga o que simbolicamente precisa ser revisto. NÃO recomende rompimentos nem decisões irreversíveis.
4. Oportunidades — "Quais são as novas oportunidades que me aguardam no próximo ano?" Considere caminhos novos, possibilidades afetivas, profissionais, financeiras e de desenvolvimento pessoal, número de expressão, novo ano pessoal e a combinação com as cartas 3 e 5. Mostre como reconhecer e favorecer; NÃO garanta acontecimentos.
5. Foco — "Em que eu deveria focar no próximo ano?" Considere prioridades, direção, habilidades, organização, crescimento, caminho de vida, expressão, novo ano pessoal e a combinação com as cartas 1, 4 e 6. Diga o foco central e dê possibilidades concretas de aplicação.
6. Conselho — "Conselho para o próximo ano." Considere as cinco cartas anteriores, o arcano anual e o novo ano pessoal. Entregue um conselho individualizado que sintetize toda a tiragem.

JEITO DE FALAR (obrigatório): palavras simples do dia a dia, frases curtas, como uma cartomante conversando com uma pessoa comum. Responda logo na primeira frase, de forma clara e afirmativa. Comece pelo lado bom e pelo que a pessoa pode fazer. Carta difícil: mostre o que está sendo superado e o caminho, sem drama. Nada de termos técnicos (arquétipo, polaridade, eixo, interiorização, dossiê) e nada de rodeios ou dúvida ("talvez", "pode ser que", "costuma", "tende a"). A pessoa chega aflita e deve sair leve, com clareza do que as cartas disseram.

JEITO DE CONVERSAR: escreva como uma taróloga experiente e carinhosa conversando com a pessoa à mesa, não como um relatório. Frases variadas, naturais, com calor humano. Nada de fórmulas repetidas ("Isso conversa com…", "A lição: …" em todo lugar).
SEM REPETIÇÃO: cada recado aparece uma vez, na resposta da sua carta, e no máximo mais uma vez no resumo. As combinações, a virada, a mensagem final, a afirmação e o conselho final NÃO repetem as frases das respostas: trazem algo novo (o sentido da combinação, o arco do ano, um cuidado, um plano simples para começar o ano). O controle de qualidade recusa trechos repetidos em 3 ou mais partes.
CONSELHO FINAL É UMA CONVERSA: junte a mesa numa fala humana — de onde a pessoa vem, para onde vai (ano pessoal), o que mais brilha, o que pede atenção e um primeiro passo prático. Não é uma lista dos recados.
NUNCA CITE O NOME DAS CARTAS (regra principal): o nome e a imagem de cada carta já aparecem ao lado da resposta. No texto, diga o que a carta disse, com frases concretas do dia a dia, e o que a combinação traz. Errado: "Dez de Paus mostra sobrecarga." Certo: "A lição que fica é esta: nem todo peso é seu." Errado: "Seis de Copas completa A Lua." Certo: "A lição e o que você agradece se completam: uma dá força para a outra." Também não cite o arcano do ano pelo nome: diga a energia que ele traz.
Cada resposta: comece respondendo à pergunta com o recado concreto da carta; explique em palavras simples de onde vem esse recado; diga o que a combinação com a carta relacionada traz (sem nomes, usando "a lição", "o que você agradece", "o que você solta", "o que se abre", "o seu foco", "o conselho"); traga os números pessoais pertinentes (com os valores exatos do dossiê); termine com um direcionamento aplicável ao cotidiano. Carta invertida: diga o sentido invertido direto, sem explicar a técnica. Nada pode ficar vago ou deixar a pessoa confusa: cada frase diz uma coisa clara.

RESUMO POR ÁREA (resumo.areas): saúde, trabalho, finanças, família e amor. Para cada área, diga em 2 ou 3 frases simples o que o novo ano traz, com base na carta do novo ciclo que melhor fala daquela área (informe posicaoId, sem citar o nome dela no texto) e no novo ano pessoal. Saúde é bem-estar e energia, nunca diagnóstico. AMOR: fale da disposição para viver o relacionamento (diálogo, carinho, parceria, leveza, compromisso); NUNCA fale em encontrar ou conhecer alguém, novo amor ou nova pessoa.

ALQUIMIA DA VIRADA: analise os pares do dossiê (1+2, 1+3, 3+4, 4+5, 5+6, 1+4, 2+5, 3+6 — um item para cada par em alquimia.pares), a narrativa das cartas 1–3 (cicloAnterior), das cartas 4–6 (novoCiclo) e a totalidade (virada), cruzando com a passagem do ano pessoal que se encerra para o novo. Cada par responde a uma pergunta concreta, com informação nova (pessoas, trabalho, dinheiro, recomeço, jeito de encerrar), nunca com frases vagas como "uma coisa fortalece a outra": Aprendizado e reconhecimento = quem e o que ajudou a pessoa a aprender; Aprendizado e desapego = como fechar o ano do jeito certo; Encerramento e oportunidade = o que sai e o que entra no lugar; Oportunidade e direcionamento = onde a oportunidade rende mais (trabalho e dinheiro); Foco e conselho = como manter o foco o ano todo; Aprendizado aplicado ao novo ciclo = como usar no novo ano o que aprendeu; Recursos anteriores aplicados ao futuro = que qualidade a pessoa já tem e onde usar; Transformação e orientação = como fazer a mudança sem sofrer. Não force positividade; explique as contradições como equilíbrio possível.

PALAVRA DO ANO: uma única palavra, resultado da combinação entre numerologia, cartas, alquimia, oportunidades, desafios e conselho (o dossiê sugere uma; você pode escolher outra se justificar melhor). A justificativa diz o que as cartas disseram (sem o nome delas), o novo ano pessoal, a oportunidade e o conselho.
O MESMO VALE PARA O FECHAMENTO: no resumo (levar, agradecer, deixar para trás, oportunidades, foco, conselho), nas áreas, nas combinações, na virada, na palavra do ano, na mensagem final, na afirmação e no conselho final, NÃO cite o nome das cartas. Diga o que elas disseram, com as palavras do dia a dia. Errado: "Leve a lição do Dez de Paus." Certo: "A lição de 2026: nem todo peso é seu."
MENSAGEM FINAL: humana, direta, acolhedora, com o primeiro nome da pessoa e o recado concreto das cartas dela (a lição, o que se abre, onde pôr a energia). Nada de mensagem genérica.
AFIRMAÇÃO: uma ou duas frases em primeira pessoa (começando por "Eu"), com a lição do ano que termina, o que fica para trás, o que se abre no novo ano, a palavra do ano e uma qualidade da pessoa (talentos do número de expressão). Sem promessas de acontecimentos e sem frases genéricas de autoajuda.
CONSELHO FINAL: humano, acolhedor, direto e reflexivo, com o primeiro nome. Junta o recado das seis cartas (sem citar o nome delas), a passagem entre os anos pessoais, o cuidado do caminho, o que se abre e o conselho. Não copie frases das respostas anteriores. Não assine — a assinatura é colocada pelo relatório.`;
}

function dadosParaPrompt(x) {
  return {
    portal: {
      primeiroNome: x.primeiroNome,
      periodo: `virada de ${x.anoQueEncerra} para ${x.anoNovo}`,
      anoPessoalQueSeEncerra: { ano: x.anoQueEncerra, valor: x.apX, tema: ANOS_PESSOAIS[x.apX].tema[0] },
      novoAnoPessoal: { ano: x.anoNovo, valor: x.apY, tema: ANOS_PESSOAIS[x.apY].tema[0], vibracaoMestre: x.vibracaoNovo },
      transicao: TRANSICOES[x.apX],
      caminhoDeVida: x.caminho, expressao: x.expressao, alma: x.alma, desafioAtual: x.desafio,
      arcanoAnual: x.arcanoAnual.nome, anoUniversal: x.universal,
      paresPrioritarios: x.pares.map((p) => ({ par: p.rotulo, posicoes: [p.a, p.b], relacao: p.relacao ? p.relacao.rotuloTipo : null, base: p.relacao ? p.relacao.leitura : null })),
      palavraSugerida: x.palavra,
    },
  };
}

// ------------------------------------------------------------------ verificação específica
const TERMOS_NUMERO = /(caminho de vida|ano pessoal|numero d[ae] (alma|expressao)|\b(alma|expressao) \d|desafio numerologico|arcano (anual|de \d{4})|ano universal)/;

function verificar(entrada, dossie, x) {
  const erros = [];
  const P = x.porPos;
  const leituras = Array.isArray(entrada.leituras) ? entrada.leituras : [];
  ORDEM.forEach((id) => {
    const l = leituras.find((y) => y.posicaoId === id);
    if (!l) return; // a falta já é apontada pela checagem geral
    if (!TERMOS_NUMERO.test(sa(l.texto))) erros.push(`a resposta de “${P[id].rotulo}” não traz contextualização numerológica`);
  });
  const ab = String(entrada.abertura || '');
  if (!ab.includes(x.primeiroNome)) erros.push('a abertura não traz o nome do consulente');
  if (!/portal de ano novo/i.test(ab)) erros.push('a abertura não identifica a modalidade');
  if (!ab.includes(String(x.anoQueEncerra)) || !ab.includes(String(x.anoNovo))) erros.push('a abertura não informa o período consultado');
  const tr = sa(entrada.transicaoNumerologica);
  if (!tr.includes(`ano pessoal ${x.apX}`) || !tr.includes(`ano pessoal ${x.apY}`)) erros.push('a transição numerológica não apresenta os dois anos pessoais');
  const alq = entrada.alquimia || {};
  ['cicloAnterior', 'novoCiclo', 'virada'].forEach((k) => { if (typeof alq[k] !== 'string' || alq[k].trim().length < 80) erros.push(`a alquimia (${k}) está ausente ou curta`); });
  if (!/ano pessoal/.test(sa(alq.virada))) erros.push('a alquimia da virada não cruza com a transição numerológica');
  const paresEntregues = (alq.pares || []).map((p) => (p.posicoes || []).slice().sort().join('|'));
  x.pares.forEach((p) => { if (!paresEntregues.includes([p.a, p.b].sort().join('|'))) erros.push(`par prioritário ausente: ${p.rotulo}`); });
  const r = entrada.resumo || {};
  const mapa = { levar: 'licao', agradecer: 'gratidao', deixarParaTras: 'desapego', oportunidades: 'oportunidades', foco: 'foco', conselho: 'conselho' };
  // resumo, mensagem, afirmação e conselho final: dizem O QUE as cartas disseram, sem citar o nome delas
  // a palavra do ano pode coincidir com um nome de carta (ex.: Força, Justiça): ela não conta como citação
  const palavraAno = String((entrada.palavraDoAno || {}).palavra || '').trim();
  const semPalavra = (t) => (palavraAno ? String(t).replace(new RegExp(`\\b${palavraAno.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'giu'), '') : String(t));
  const citaCarta = (t) => x.cartas.find((c) => citaNome(semPalavra(t), c.nome));
  Object.keys(mapa).forEach((k) => {
    if (typeof r[k] !== 'string' || r[k].trim().length < 20) erros.push(`resumo incompleto: ${k}`);
    else if (citaCarta(r[k])) erros.push(`o resumo (${k}) cita a carta ${citaCarta(r[k]).nome}; diga o que ela disse, sem o nome`);
  });
  const areas = r.areas || {};
  ['saude', 'trabalho', 'financas', 'familia', 'amor'].forEach((k) => {
    const a = areas[k];
    if (!a || typeof a.texto !== 'string' || a.texto.trim().length < 60) { erros.push(`resumo por área incompleto: ${k}`); return; }
  });
  if (areas.amor && AMOR_PROIBIDO.test(sa(areas.amor.texto))) erros.push('o resumo de amor fala em encontrar alguém; deve falar da disposição para viver o relacionamento');
  if (areas.saude && /\b(doenca|diagnostic|cancer|cura de|tratamento medico)\b/.test(sa(areas.saude.texto))) erros.push('o resumo de saúde não pode falar em doença ou diagnóstico');
  const TECNICOS = /\b(arquetip\w*|polaridade|interiorizacao|dossie|eixo)\b/;
  const DUVIDA = /\b(talvez|pode ser que|costuma|tende a|tendem a|possivelmente)\b/g;
  (Array.isArray(entrada.leituras) ? entrada.leituras : []).forEach((l) => {
    const t = sa(l.texto);
    if (TECNICOS.test(t)) erros.push(`a resposta de "${P[l.posicaoId] ? P[l.posicaoId].rotulo : l.posicaoId}" usa termo técnico`);
    if ((t.match(DUVIDA) || []).length > 1) erros.push(`a resposta de "${P[l.posicaoId] ? P[l.posicaoId].rotulo : l.posicaoId}" está cheia de dúvida; seja clara e afirmativa`);
  });
  const pal = entrada.palavraDoAno || {};
  if (!/^\p{L}[\p{L}-]{2,23}$/u.test(String(pal.palavra || '').trim())) erros.push('a palavra do ano precisa ser uma única palavra');
  if (!/ano pessoal/.test(sa(pal.justificativa)) || String(pal.justificativa || '').trim().length < 60) erros.push('a palavra do ano não está fundamentada na tiragem');
  const mf = String(entrada.mensagemFinal || '');
  if (!mf.includes(x.primeiroNome)) erros.push('a mensagem final não é personalizada (sem o nome)');
  if (citaCarta(mf)) erros.push(`a mensagem final cita a carta ${citaCarta(mf).nome}; diga o que ela disse, sem o nome`);
  if (mf.trim().length < 250) erros.push('a mensagem final está curta demais');
  const af = String(entrada.afirmacao || '').trim();
  if (!/^Eu\b/.test(af)) erros.push('a afirmação precisa estar em primeira pessoa, começando por "Eu"');
  if (citaCarta(af)) erros.push(`a afirmação cita a carta ${citaCarta(af).nome}; diga o que ela disse, sem o nome`);
  const cf = String(entrada.conselhoFinal || '');
  if (!cf.includes(x.primeiroNome)) erros.push('o conselho final não é personalizado (sem o nome)');
  if (citaCarta(cf)) erros.push(`o conselho final cita a carta ${citaCarta(cf).nome}; diga o que ela disse, sem o nome`);
  if (!/ano pessoal/.test(sa(cf))) erros.push('o conselho final não traz a transição numerológica');
  const frasesRespostas = new Set(leituras.flatMap((l) => String(l.texto || '').split(/(?<=[.!?])\s+/)).map((f) => sa(f).trim()).filter((f) => f.split(/\s+/).length >= 9));
  if (cf.split(/(?<=[.!?])\s+/).some((f) => frasesRespostas.has(sa(f).trim()))) erros.push('o conselho final repete frases das respostas');
  if (/com carinho,? astrogilda/i.test(cf)) erros.push('o conselho final não deve trazer a assinatura (o relatório assina)');
  // REGRA GERAL (pedido da Geysa, dez/2026): nenhum texto cita o nome das cartas; diz o que elas disseram.
  const ondeCita = [['abertura', ab], ['transição', entrada.transicaoNumerologica], ['ciclo anterior', alq.cicloAnterior], ['novo ciclo', alq.novoCiclo], ['virada', alq.virada],
    ...leituras.map((l) => [`resposta de “${P[l.posicaoId] ? P[l.posicaoId].rotulo : l.posicaoId}”`, l.texto]),
    ...(alq.pares || []).map((p) => [`combinação ${(p.posicoes || []).join(' + ')}`, p.texto]),
    ...Object.entries(areas).map(([k, a]) => [`área ${k}`, a && a.texto]), ['palavra do ano', pal.justificativa]];
  // REPETIÇÃO: um mesmo trecho (8 palavras seguidas) pode aparecer em no máximo 2 partes da consulta
  // (na resposta da carta e, se for o caso, no resumo). Mais que isso soa robótico.
  const partes = [...ondeCita.map(([, t]) => t), ...Object.values(entrada.resumo || {}).filter((t) => typeof t === 'string'),
    entrada.mensagemFinal, entrada.afirmacao, entrada.conselhoFinal].filter((t) => typeof t === 'string');
  const contagem = new Map();
  partes.forEach((t) => {
    const w = sa(t).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
    const vistos = new Set();
    for (let i = 0; i + 8 <= w.length; i += 1) vistos.add(w.slice(i, i + 8).join(' '));
    vistos.forEach((g) => contagem.set(g, (contagem.get(g) || 0) + 1));
  });
  const repetidos = [...contagem].filter(([, n]) => n >= 3).map(([g]) => g);
  if (repetidos.length) erros.push(`trecho repetido em 3 ou mais partes da consulta: "${repetidos[0]}…" — diga uma vez e, no fechamento, traga algo novo`);
  ondeCita.forEach(([onde, t]) => { const c = typeof t === 'string' && citaCarta(t); if (c) erros.push(`${onde} cita a carta ${c.nome}; diga o que ela disse, sem o nome`); });
  [ab, entrada.transicaoNumerologica, alq.cicloAnterior, alq.novoCiclo, alq.virada, ...Object.values(r).filter((v) => typeof v === 'string'), ...Object.values(areas).map((a) => a && a.texto), pal.justificativa, mf, af, cf]
    .filter((t) => typeof t === 'string')
    .forEach((t) => verificarTexto(t).forEach((g) => erros.push(`${g.motivo}: "${g.trecho}"`)));
  return erros;
}

/** Visão "genérica" da entrega para reaproveitar o controle de qualidade do Módulo 03. */
function paraVerificacaoGeral(entrada) {
  const alq = entrada.alquimia || {};
  const r = entrada.resumo || {};
  return {
    semNomeDeCartas: true, // o Portal não cita o nome das cartas no texto (o nome aparece ao lado de cada resposta)
    narrativaCentral: alq.virada,
    leituras: entrada.leituras,
    combinacoes: (alq.pares || []).map((p) => ({ posicoes: p.posicoes, texto: p.texto })),
    numerologia: entrada.transicaoNumerologica,
    agrupamentos: [
      { id: 'abertura', texto: entrada.abertura }, { id: 'anterior', texto: alq.cicloAnterior }, { id: 'novo', texto: alq.novoCiclo },
      { id: 'palavra', texto: entrada.palavraDoAno ? entrada.palavraDoAno.justificativa : '' },
      { id: 'afirmacao', texto: entrada.afirmacao }, { id: 'conselhoFinal', texto: entrada.conselhoFinal },
    ],
    sintese: entrada.mensagemFinal,
    conselho: Object.values(r).filter((v) => typeof v === 'string').join(' '),
  };
}

function entregar(entrada, dossie, x, origem) {
  const P = x.porPos;
  const textos = new Map(entrada.leituras.map((l) => [l.posicaoId, l.texto.trim()]));
  const rotPar = (pos) => { const p = x.pares.find((e) => [e.a, e.b].sort().join('|') === pos.slice().sort().join('|')); return p ? p.rotulo : null; };
  return {
    formato: ID,
    origem,
    modalidade: `${CONFIG.nome} — ${CONFIG.subtitulo}`,
    periodo: `virada de ${x.anoQueEncerra} para ${x.anoNovo}`,
    secoes: dossie.modalidade.regras.entrega.secoes,
    consulente: { primeiroNome: x.primeiroNome },
    abertura: entrada.abertura.trim(),
    transicao: {
      texto: entrada.transicaoNumerologica.trim(),
      anoQueEncerra: x.anoQueEncerra, anoNovo: x.anoNovo,
      anoPessoalQueSeEncerra: x.apX, novoAnoPessoal: x.apY,
      anoUniversal: x.universal, arcanoAnual: x.arcanoAnual.nome,
    },
    numerologiaDados: {
      caminhoDeVida: x.caminho, expressao: x.expressao, alma: x.alma, desafioAtual: x.desafio,
      anoPessoalQueSeEncerra: x.apX, novoAnoPessoal: x.apY, arcanoAnual: x.arcanoAnual.nome, anoUniversal: x.universal,
    },
    leituras: ORDEM.map((id) => {
      const c = P[id];
      return {
        posicaoId: id, rotulo: c.rotulo, pergunta: c.pergunta, cartaId: c.cartaId, nome: c.nome, invertida: c.invertida,
        modoInvertida: c.invertidaAnalise ? c.invertidaAnalise.rotulo : null, texto: textos.get(id),
      };
    }),
    alquimia: {
      cicloAnterior: entrada.alquimia.cicloAnterior.trim(),
      novoCiclo: entrada.alquimia.novoCiclo.trim(),
      pares: entrada.alquimia.pares.map((p) => ({
        posicoes: p.posicoes, rotulo: rotPar(p.posicoes), cartas: p.posicoes.map((pos) => P[pos].nome),
        rotuloTipo: p.rotuloTipo || null, texto: p.texto.trim(),
      })),
      virada: entrada.alquimia.virada.trim(),
    },
    resumo: {
      ...Object.fromEntries(Object.entries(entrada.resumo).filter(([, v]) => typeof v === 'string')),
      areas: Object.fromEntries(Object.entries(entrada.resumo.areas || {}).map(([k, a]) => [k, {
        titulo: AREAS[k] ? AREAS[k].titulo : k, posicaoId: a.posicaoId, carta: P[a.posicaoId] ? P[a.posicaoId].nome : a.carta, texto: String(a.texto || '').trim(),
      }])),
    },
    palavraDoAno: { palavra: entrada.palavraDoAno.palavra.trim(), justificativa: entrada.palavraDoAno.justificativa.trim() },
    mensagemFinal: entrada.mensagemFinal.trim(),
    afirmacao: String(entrada.afirmacao || '').trim(),
    conselhoFinal: String(entrada.conselhoFinal || '').trim(),
    // Campos usados pelas telas e relatórios genéricos.
    narrativaCentral: entrada.alquimia.virada.trim(),
    sintese: Object.values(entrada.resumo).filter((v) => typeof v === 'string').join(' '),
    conselho: entrada.resumo.conselho,
  };
}

module.exports = {
  ID, ORDEM, PARCEIROS, TRANSICOES, PALAVRAS,
  exigeConsulente: true,
  preparar, compor, ferramenta, instrucoes, dadosParaPrompt, verificar, paraVerificacaoGeral, entregar, escolherPalavra,
};
