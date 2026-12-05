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
    poder: 'força e vitalidade: use essa energia sem passar do seu limite',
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

function compor(dossie, x) {
  const sem = dossie.semente;
  const P = x.porPos;
  const nomeO = (c) => (c.invertida ? `${c.nome} ${/^Os? /.test(c.nome) ? "invertido" : "invertida"}` : c.nome);
  const ficha = (c) => obterCarta(c.cartaId).ficha;
  const e = (c) => c.essencia;
  const usados = new Set();
  const usar = (t) => { const k = sa(sp(t || '')); if (!t || usados.has(k)) return null; usados.add(k); return t; };

  const usoLigar = {};
  function ligar(c, outroId) {
    const o = P[outroId];
    const chaveLigar = [c.posicaoId, outroId].sort().join('|');
    usoLigar[chaveLigar] = (usoLigar[chaveLigar] || 0) + 1;
    if (usoLigar[chaveLigar] > 1) return `${nomeO(o)}, na posição de ${o.rotulo.toLowerCase()}, confirma esse recado`;
    const r = dossie.combinacoes.relacoes.find((rel) => rel.posicoes.length === 2 && rel.posicoes.includes(c.posicaoId) && rel.posicoes.includes(outroId));
    let tipo = r ? r.tipo : null;
    if (!tipo) {
      const ta = S.temasDe(c.cartaId); const tb = S.temasDe(o.cartaId);
      if (S.passagens(S.TRANSFORMACOES, ta, tb).length) tipo = 'transformacao';
      else if (S.temasOpostos(ta, tb).length) tipo = 'contradicao';
      else if (ta.some((t) => tb.includes(t))) tipo = 'reforco';
      else tipo = 'continuidade';
    }
    const [A, B] = c.ordemRevelacao < o.ordemRevelacao ? [c, o] : [o, c];
    const modelo = FRASES_PAR_SIMPLES[tipo] || FRASES_PAR_SIMPLES.continuidade;
    const t = modelo.replace(/\{A\}/g, nomeO(A)).replace(/\{B\}/g, nomeO(B)).replace(/\{a\}/g, e(A)).replace(/\{b\}/g, e(B));
    return maiusc(t);
  }
  const usoModo = {};
  const inv = (c) => {
    if (!c.invertida) return null;
    let m = (c.invertidaAnalise && c.invertidaAnalise.modo) || 'interiorizacao';
    if (!INVERTIDA_SIMPLES[m]) m = 'interiorizacao';
    const n = (usoModo[m] = (usoModo[m] || 0) + 1);
    if (n >= 3) return `Invertida, ${c.nome} segue o mesmo movimento: primeiro por dentro, depois por fora`;
    const base = n === 1 ? INVERTIDA_SIMPLES : INVERTIDA_SIMPLES_2;
    return base[m] || base.interiorizacao;
  };
  // o que fica para trás, dito de forma natural conforme a carta
  const oQueSoltar = (c) => (pesada(c) ? `o peso de ${e(c)}` : c.invertida ? `o que ainda trava ${e(c)}` : `o excesso de ${e(c)}`);
  const N = (v) => NUMEROS[v] || NUMEROS[String(v).split('').reduce((a, d) => a + Number(d), 0)];
  const ano = (v) => ANOS_PESSOAIS[v];
  const curto = (t) => min(sp(String(t || '').split(/[.;]/)[0]));

  // ---------- 1. Lição ----------
  const c1 = P.licao; const f1 = ficha(c1);
  const r1 = juntar([
    pesada(c1) && !c1.invertida
      ? `${nomeO(c1)} mostra que ${x.anoQueEncerra} ensinou pelo caminho mais difícil: ${e(c1)}. Mas essa lição já virou força em você`
      : escolher([`A lição que você leva para ${x.anoNovo} tem a ver com ${e(c1)}, e quem mostra isso é ${nomeO(c1)}`, `${nomeO(c1)} responde direto: a lição de ${x.anoQueEncerra} vem de ${e(c1)}`], sem, 'q1'),
    inv(c1) || usar(f1.normal),
    usar(`O que fica de bom: ${min(fr(f1.aprendizados))}`),
    ligar(c1, 'gratidao'),
    `Seu caminho de vida ${x.caminho} confirma: ${min(fr(N(x.caminho).aprendizados[0]))}`,
    usar(`Para ${x.anoNovo}, leve isto com você: ${min(fr(f1.desenvolvimentoPessoal))}`),
  ]);

  // ---------- 2. Gratidão ----------
  const c2 = P.gratidao; const f2 = ficha(c2);
  const r2 = juntar([
    pesada(c2)
      ? `Agradeça por ter atravessado ${e(c2)}: ${nomeO(c2)} mostra que você saiu disso mais forte do que entrou`
      : escolher([`Agradeça por ${e(c2)}: é isso que ${nomeO(c2)} mostra de bom em ${x.anoQueEncerra}`, `${nomeO(c2)} mostra o presente de ${x.anoQueEncerra}: ${e(c2)}`], sem, 'q2'),
    inv(c2) || usar(f2.normal),
    usar(`Reconheça em você: ${min(fr(f2.luz))}`),
    ligar(c2, 'licao'),
    `Seu número da alma ${x.alma} mostra o que te move por dentro: ${min(fr(N(x.alma).motivacoes[0]))}`,
    `Uma dica: anote três momentos bons de ${x.anoQueEncerra}, mesmo pequenos, e guarde essa lista para reler no começo do ano`,
  ]);

  // ---------- 3. Desapego ----------
  const c3 = P.desapego; const f3 = ficha(c3);
  const desafioTxt = DESAFIOS[x.desafio] ? DESAFIOS[x.desafio].desafio[0] : null;
  const r3 = juntar([
    pesada(c3)
      ? `O que fica em ${x.anoQueEncerra} é o peso de ${e(c3)}: ${nomeO(c3)} mostra que isso não precisa ir com você`
      : c3.invertida
        ? `O que fica em ${x.anoQueEncerra} é o medo ou a insegurança que travam ${e(c3)}: ${nomeO(c3)} mostra que isso pode ir embora`
        : `${nomeO(c3)} pede para soltar o excesso de ${e(c3)}: o que é bom fica, a cobrança e o apego vão embora`,
    inv(c3) || usar(f3.normal),
    usar(`Na prática, deixe ir: ${min(fr(f3.resistencias))}`),
    'Desapegar, aqui, não é cortar pessoas nem tomar decisões drásticas: é soltar, com calma, hábitos, medos e expectativas que pesam',
    ligar(c3, 'oportunidades'),
    desafioTxt ? `Seu desafio numerológico ${x.desafio} ajuda nisso: ${min(fr(desafioTxt))}` : null,
  ]);

  // ---------- 4. Oportunidades ----------
  const c4 = P.oportunidades; const f4 = ficha(c4);
  const neg4 = desafiadora(c4) || pesada(c4);
  const r4 = juntar([
    neg4
      ? `Em ${x.anoNovo}, a sua oportunidade nasce de ${e(c4)}: ${nomeO(c4)} mostra que, cuidando disso, as portas se abrem`
      : escolher([`Em ${x.anoNovo}, as portas se abrem para ${e(c4)}, como mostra ${nomeO(c4)}`, `${nomeO(c4)} traz a boa notícia de ${x.anoNovo}: espaço para ${e(c4)}`], sem, 'q4'),
    inv(c4) || usar(f4.normal),
    usar(`Fique de olho em: ${min(fr(f4.oportunidades))}`),
    ligar(c4, 'foco'),
    `Seu número de expressão ${x.expressao} mostra o talento que ajuda você a aproveitar isso: ${min(fr(N(x.expressao).talentos[0]))} E o ano pessoal ${x.apY} favorece ${min(fr(ano(x.apY).favorece[0]))}`,
    'As possibilidades estão aí, e quem faz acontecer é você',
  ]);

  // ---------- 5. Foco ----------
  const c5 = P.foco; const f5 = ficha(c5);
  const ap5 = S.temasDe(c5.cartaId).map((t) => APLICACOES[t]).filter(Boolean).slice(0, 2);
  const r5 = juntar([
    pesada(c5) && !c5.invertida
      ? `Seu foco em ${x.anoNovo} é cuidar de ${e(c5)}, como pede ${nomeO(c5)}: quando você cuida disso, o resto do ano anda`
      : escolher([`Seu foco em ${x.anoNovo} é ${e(c5)}, e ${nomeO(c5)} deixa isso claro`, `Em que focar? ${nomeO(c5)} responde: ${e(c5)}`], sem, 'q5'),
    inv(c5) || usar(f5.normal),
    ap5.length ? `Na prática: ${ap5.join('; ')}` : usar(`Na prática: ${min(fr(f5.trabalho))}`),
    ligar(c5, 'conselho'),
    `No ano pessoal ${x.apY}, o seu ponto de atenção é ${min(fr(ano(x.apY).cuidado[0]))}`,
  ]);

  // ---------- 6. Conselho ----------
  const c6 = P.conselho; const f6 = ficha(c6);
  const arcAnual = ARCANOS[x.arcanoAnual.id];
  const r6 = juntar([
    `O conselho das cartas para ${x.anoNovo} é este: ${min(fr(f6.conselhos))}`,
    pesada(c6) && !c6.invertida ? `${nomeO(c6)} pede que ${e(c6)} não dite o ritmo do seu ano` : `${nomeO(c6)} pede ${e(c6)}`,
    inv(c6),
    `Juntando tudo: leve a lição de ${P.licao.nome}, agradeça o que ${P.gratidao.nome} mostrou, solte o que ${P.desapego.nome} apontou, abra-se para ${P.oportunidades.nome} e mantenha o foco de ${P.foco.nome}`,
    `Seu arcano do ano é ${x.arcanoAnual.nome}: ${min(fr(arcAnual.anual[0]))} E o ano pessoal ${x.apY} aconselha: ${min(fr(ano(x.apY).conselho[0]))}`,
  ]);

  const leituras = [r1, r2, r3, r4, r5, r6].map((texto, i) => ({ posicaoId: x.cartas[i].posicaoId, texto: S.contrair(texto) }));

  // ---------- abertura e transição ----------
  const abertura = juntar([
    escolher([`${x.primeiroNome}, que bom ter você aqui`, `${x.primeiroNome}, a mesa está pronta para você`, `Que alegria ter você na mesa, ${x.primeiroNome}`], sem, 'ab'),
    `Esta é a sua consulta do ${CONFIG.nome}, para a virada de ${x.anoQueEncerra} para ${x.anoNovo}`,
    'Na primeira fileira estão as cartas do ano que termina; na segunda, as do ano que começa. Vamos ver o que elas dizem para você',
  ]);
  const transicao = juntar([
    `Em ${x.anoQueEncerra} você viveu um ano pessoal ${x.apX}: ${min(sp(ano(x.apX).tema[0]))}`,
    `Em ${x.anoNovo} você entra num ano pessoal ${x.apY}: ${min(sp(ano(x.apY).tema[0]))}`,
    TRANSICOES[x.apX],
    `No mundo, ${x.anoNovo} é um ano universal ${x.universal}: ${min(sp(ANOS_UNIVERSAIS[x.universal][0]))}`,
    `E o seu arcano do ano é ${x.arcanoAnual.nome}, que fala de ${arcAnual.palavrasChave.slice(0, 3).join(', ')}`,
  ]);

  // ---------- alquimia (em linguagem simples) ----------
  const L = x.linhas;
  const cicloAnterior = juntar([
    `As três cartas de cima contam como ${x.anoQueEncerra} termina para você: ${nomeO(P.licao)} traz a lição de ${e(P.licao)}, ${nomeO(P.gratidao)} mostra o que agradecer (${e(P.gratidao)}) e ${nomeO(P.desapego)} mostra o que deixar ir (${e(P.desapego)})`,
    L.anterior.carga >= 0 ? `É um fechamento bom: o ano termina deixando mais aprendizado do que peso` : `Foi um ano que pediu muito de você, e as cartas mostram que você está saindo dele mais forte`,
    `Isso combina com o seu ano pessoal ${x.apX}, que agora se encerra`,
  ]);
  const novoCiclo = juntar([
    `As três cartas de baixo mostram ${x.anoNovo}: ${nomeO(P.oportunidades)} abre a porta para ${e(P.oportunidades)}, ${nomeO(P.foco)} mostra onde pôr a energia (${e(P.foco)}) e ${nomeO(P.conselho)} dá o conselho (${e(P.conselho)})`,
    L.novo.carga >= L.anterior.carga ? `A fileira de ${x.anoNovo} é mais leve que a de ${x.anoQueEncerra}: o ano que chega traz mais fôlego` : `${x.anoNovo} é um ano de trabalho e construção, e cada passo conta`,
    `Seu ano pessoal ${x.apY} dá o tom: ${min(sp(ano(x.apY).favorece[0]))}`,
  ]);
  const pares = x.pares.map((p) => {
    const a = P[p.a]; const b = P[p.b];
    const tipo = p.relacao ? p.relacao.tipo : 'continuidade';
    const [A, B] = a.ordemRevelacao < b.ordemRevelacao ? [a, b] : [b, a];
    const texto = maiusc((FRASES_PAR_SIMPLES_2[tipo] || FRASES_PAR_SIMPLES_2.continuidade).replace(/\{A\}/g, nomeO(A)).replace(/\{B\}/g, nomeO(B)).replace(/\{a\}/g, e(A)).replace(/\{b\}/g, e(B)));
    return { posicoes: [p.a, p.b], rotulo: p.rotulo, tipo, rotuloTipo: p.relacao ? p.relacao.rotuloTipo : null, texto: S.contrair(fr(texto)) };
  });
  const diferenca = L.novo.carga - L.anterior.carga;
  const virada = juntar([
    diferenca >= 0 ? `Olhando as seis cartas juntas, a virada é boa: ${x.anoNovo} chega mais leve do que ${x.anoQueEncerra} foi` : `Olhando as seis cartas juntas, ${x.anoNovo} é um ano de construir com calma, e você tem o que precisa para isso`,
    `A chave da virada está entre ${nomeO(P.desapego)} e ${nomeO(P.oportunidades)}: quando você solta ${e(P.desapego)}, abre espaço para ${e(P.oportunidades)}`,
    `A passagem do ano pessoal ${x.apX} para o ${x.apY} confirma esse movimento`,
    `Daí vem a sua palavra para ${x.anoNovo}`,
  ]);

  // ---------- resumo ----------
  const resumo = {
    levar: S.contrair(`O que você aprendeu com ${e(P.licao)} (${nomeO(P.licao)}).`),
    agradecer: S.contrair(pesada(P.gratidao) ? `A força que você ganhou atravessando ${e(P.gratidao)} (${nomeO(P.gratidao)}).` : `${maiusc(e(P.gratidao))}, como mostra ${nomeO(P.gratidao)}.`),
    deixarParaTras: S.contrair(`${maiusc(oQueSoltar(P.desapego))}, com calma (${nomeO(P.desapego)}).`),
    oportunidades: S.contrair(`${maiusc(e(P.oportunidades))}, com ${nomeO(P.oportunidades)}.`),
    foco: S.contrair(`${maiusc(e(P.foco))}, como pede ${nomeO(P.foco)}.`),
    conselho: S.contrair(`${nomeO(P.conselho)}: ${min(sp(ficha(P.conselho).conselhos))}.`),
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
    const textoArea = S.contrair(`${maiusc(frase)}${ritmo}. É o que mostra ${nomeO(c)} para ${x.anoNovo}. ${numeroArea}${area === 'amor' ? ' Isso vale para viver melhor o relacionamento que você tem e também a relação com o seu próprio coração.' : ''}`.replace(/\s+/g, ' ').trim());
    areas[area] = { titulo: AREAS[area].titulo, carta: c.nome, posicaoId: c.posicaoId, texto: textoArea };
  });
  resumo.areas = areas;

  // ---------- palavra do ano ----------
  const pal = x.palavra;
  const cartasFonte = pal.fontes.filter((f) => !/ano pessoal/.test(f));
  const listaCartas = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}` : l[0]);
  const palavraDoAno = {
    palavra: pal.palavra,
    justificativa: S.contrair(`${pal.palavra} é a palavra que aparece em ${listaCartas(cartasFonte) || 'várias cartas da sua mesa'} e combina com o seu ano pessoal ${x.apY}. Ela resume o caminho de ${x.anoNovo}: a oportunidade de ${e(P.oportunidades)}, o foco em ${e(P.foco)} e o conselho de ${nomeO(P.conselho)}. Quando ficar em dúvida, volte para ela.`),
  };

  // ---------- afirmação ----------
  const dons = sp(N(x.expressao).talentos[0]).split(/, | e /).map((t) => t.trim().toLowerCase()).filter(Boolean);
  const dom = dons.length > 1 ? `${dons[0]} e ${dons[1]}` : dons[0];
  const soltar = oQueSoltar(P.desapego);
  const opFrase = pesada(P.oportunidades) || desafiadora(P.oportunidades) ? `o que nasce de ${e(P.oportunidades)}` : e(P.oportunidades);
  const afirmacao = S.contrair(`Eu levo comigo o que aprendi com ${e(P.licao)}, deixo ir ${soltar} e me abro para ${opFrase}. Eu confio no meu jeito de ${dom}, e ${pal.palavra.toLowerCase()} é a minha palavra para ${x.anoNovo}.`);

  // ---------- mensagem final ----------
  const mensagemFinal = juntar([
    `${x.primeiroNome}, ${x.anoQueEncerra} deixa com você um aprendizado sobre ${e(P.licao)}, e isso tem muito valor`,
    `Para ${x.anoNovo}, solte ${soltar} e abra espaço para ${opFrase}`,
    `${P.foco.nome} mostra onde pôr a sua energia (${e(P.foco)}) e ${P.conselho.nome} mostra como seguir (${e(P.conselho)})`,
    `Guarde a palavra ${pal.palavra}: ela é a sua bússola num ano pessoal ${x.apY}`,
    'Vá com leveza. As cartas mostram o caminho, e quem caminha é você',
  ]);

  // ---------- conselho final ----------
  const temaY = ANOS_PESSOAIS[x.apY] ? min(sp(ANOS_PESSOAIS[x.apY].tema[0])) : null;
  const desafiosMesa = ORDEM.map((id) => P[id]).filter((c) => desafiadora(c) || pesada(c));
  const conselhoFinal = juntar([
    `${x.primeiroNome}, para fechar, olhe a mesa inteira`,
    `De ${x.anoQueEncerra}, ${nomeO(P.licao)} deixa um aprendizado sobre ${e(P.licao)}, ${nomeO(P.gratidao)} mostra o que agradecer e ${nomeO(P.desapego)} mostra o que pode ficar para trás`,
    `Você sai de um ano pessoal ${x.apX} e entra num ano pessoal ${x.apY}${temaY ? `, ${temaY}` : ''}`,
    desafiosMesa.length
      ? `Onde pedir mais cuidado: ${desafiosMesa.slice(0, 2).map(nomeO).join(' e ').replace(/^(.)/, (m) => m)}. Com calma, isso vira aprendizado`
      : 'As cartas não trazem nenhum grande peso: o caminho está aberto',
    `${nomeO(P.oportunidades)} traz a sua chance de ${e(P.oportunidades)}, ${nomeO(P.foco)} pede foco em ${e(P.foco)} e ${nomeO(P.conselho)} mostra como seguir`,
    `Seu arcano do ano, ${x.arcanoAnual.nome}, acompanha você nessa caminhada`,
    'Você não precisa resolver o ano inteiro no primeiro dia de janeiro. Um passo de cada vez, com leveza',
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

Cada resposta: comece respondendo à pergunta; diga o nome da carta e a orientação; interprete no contexto; integre as cartas relacionadas pelo nome; traga os números pessoais pertinentes (com os valores exatos do dossiê); termine com um direcionamento aplicável ao cotidiano. Linguagem natural, de cartomante conversando — não ficha técnica.

RESUMO POR ÁREA (resumo.areas): saúde, trabalho, finanças, família e amor. Para cada área, diga em 2 ou 3 frases simples o que o novo ano traz, com base na carta do novo ciclo que melhor fala daquela área (informe posicaoId) e no novo ano pessoal. Saúde é bem-estar e energia, nunca diagnóstico. AMOR: fale da disposição para viver o relacionamento (diálogo, carinho, parceria, leveza, compromisso); NUNCA fale em encontrar ou conhecer alguém, novo amor ou nova pessoa.

ALQUIMIA DA VIRADA: analise os pares do dossiê (1+2, 1+3, 3+4, 4+5, 5+6, 1+4, 2+5, 3+6 — um item para cada par em alquimia.pares), a narrativa das cartas 1–3 (cicloAnterior), das cartas 4–6 (novoCiclo) e a totalidade (virada), cruzando com a passagem do ano pessoal que se encerra para o novo. Não force positividade; preserve e explique as contradições.

PALAVRA DO ANO: uma única palavra, resultado da combinação entre numerologia, cartas, alquimia, oportunidades, desafios e conselho (o dossiê sugere uma; você pode escolher outra se justificar melhor). A justificativa cita as cartas, o novo ano pessoal, o desafio, a oportunidade e o conselho.
MENSAGEM FINAL: humana, direta, acolhedora, com o primeiro nome da pessoa e referências às cartas dela. Nada de mensagem genérica.
AFIRMAÇÃO: uma ou duas frases em primeira pessoa (começando por "Eu"), integrando o aprendizado do ciclo anterior (carta 1), o desapego (carta 3), a oportunidade do novo ciclo (carta 4), a direção (palavra do ano ou cartas 5 e 6) e uma potencialidade da pessoa (talentos do número de expressão). Sem promessas de acontecimentos e sem frases genéricas de autoajuda.
CONSELHO FINAL: humano, acolhedor, direto e reflexivo, com o primeiro nome. Integra as seis cartas (pelo nome), a numerologia individual, a transição entre os anos pessoais, os desafios, as oportunidades simbólicas e a direção recomendada. Não copie frases das respostas anteriores. Não assine — a assinatura é colocada pelo relatório.`;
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
    const parceiros = PARCEIROS[id];
    const citados = parceiros.filter((p) => mencionaCarta(l.texto, P[p].nome));
    const minimo = id === 'conselho' ? 3 : 1;
    if (citados.length < minimo) erros.push(`a resposta de “${P[id].rotulo}” não integra as cartas relacionadas (${parceiros.map((p) => P[p].nome).join(', ')})`);
  });
  const ab = String(entrada.abertura || '');
  if (!ab.includes(x.primeiroNome)) erros.push('a abertura não traz o nome do consulente');
  if (!/portal de ano novo/i.test(ab)) erros.push('a abertura não identifica a modalidade');
  if (!ab.includes(String(x.anoQueEncerra)) || !ab.includes(String(x.anoNovo))) erros.push('a abertura não informa o período consultado');
  const tr = sa(entrada.transicaoNumerologica);
  if (!tr.includes(`ano pessoal ${x.apX}`) || !tr.includes(`ano pessoal ${x.apY}`)) erros.push('a transição numerológica não apresenta os dois anos pessoais');
  const alq = entrada.alquimia || {};
  ['licao', 'gratidao', 'desapego'].forEach((id) => { if (!mencionaCarta(alq.cicloAnterior, P[id].nome)) erros.push(`a narrativa do ciclo anterior não inclui ${P[id].nome}`); });
  ['oportunidades', 'foco', 'conselho'].forEach((id) => { if (!mencionaCarta(alq.novoCiclo, P[id].nome)) erros.push(`a narrativa do novo ciclo não inclui ${P[id].nome}`); });
  const naVirada = ORDEM.filter((id) => mencionaCarta(alq.virada, P[id].nome)).length;
  if (naVirada < 2) erros.push('a alquimia da virada não integra as cartas');
  if (!/ano pessoal/.test(sa(alq.virada))) erros.push('a alquimia da virada não cruza com a transição numerológica');
  const paresEntregues = (alq.pares || []).map((p) => (p.posicoes || []).slice().sort().join('|'));
  x.pares.forEach((p) => { if (!paresEntregues.includes([p.a, p.b].sort().join('|'))) erros.push(`par prioritário ausente: ${p.rotulo}`); });
  const r = entrada.resumo || {};
  const mapa = { levar: 'licao', agradecer: 'gratidao', deixarParaTras: 'desapego', oportunidades: 'oportunidades', foco: 'foco', conselho: 'conselho' };
  Object.entries(mapa).forEach(([k, id]) => {
    if (typeof r[k] !== 'string' || r[k].trim().length < 20) erros.push(`resumo incompleto: ${k}`);
    else if (!mencionaCarta(r[k], P[id].nome)) erros.push(`o resumo (${k}) não cita a carta ${P[id].nome}`);
  });
  const areas = r.areas || {};
  ['saude', 'trabalho', 'financas', 'familia', 'amor'].forEach((k) => {
    const a = areas[k];
    if (!a || typeof a.texto !== 'string' || a.texto.trim().length < 60) { erros.push(`resumo por área incompleto: ${k}`); return; }
    if (!x.cartas.some((c) => mencionaCarta(a.texto, c.nome))) erros.push(`o resumo de ${k} não cita a carta que o fundamenta`);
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
  if (!x.cartas.some((c) => mencionaCarta(pal.justificativa, c.nome)) && !/ano pessoal/.test(sa(pal.justificativa))) erros.push('a palavra do ano não está fundamentada na tiragem');
  const mf = String(entrada.mensagemFinal || '');
  if (!mf.includes(x.primeiroNome)) erros.push('a mensagem final não é personalizada (sem o nome)');
  if (!x.cartas.some((c) => mencionaCarta(mf, c.nome))) erros.push('a mensagem final não se refere às cartas da pessoa');
  if (mf.trim().length < 250) erros.push('a mensagem final está curta demais');
  const af = String(entrada.afirmacao || '').trim();
  if (!/^Eu\b/.test(af)) erros.push('a afirmação precisa estar em primeira pessoa, começando por "Eu"');
  if (!mencionaCarta(af, P.licao.nome) && !sa(af).includes(sa(P.licao.essencia))) erros.push('a afirmação não integra o aprendizado do ciclo anterior (carta 1)');
  if (!mencionaCarta(af, P.desapego.nome) && !sa(af).includes(sa(P.desapego.essencia))) erros.push('a afirmação não integra o desapego (carta 3)');
  if (!mencionaCarta(af, P.oportunidades.nome) && !sa(af).includes(sa(P.oportunidades.essencia))) erros.push('a afirmação não integra a oportunidade do novo ciclo (carta 4)');
  const cf = String(entrada.conselhoFinal || '');
  if (!cf.includes(x.primeiroNome)) erros.push('o conselho final não é personalizado (sem o nome)');
  const foraDoConselho = ORDEM.filter((id) => !mencionaCarta(cf, P[id].nome));
  if (foraDoConselho.length) erros.push(`o conselho final não integra todas as cartas (faltam: ${foraDoConselho.map((id) => P[id].nome).join(', ')})`);
  if (!/ano pessoal/.test(sa(cf))) erros.push('o conselho final não traz a transição numerológica');
  const frasesRespostas = new Set(leituras.flatMap((l) => String(l.texto || '').split(/(?<=[.!?])\s+/)).map((f) => sa(f).trim()).filter((f) => f.split(/\s+/).length >= 9));
  if (cf.split(/(?<=[.!?])\s+/).some((f) => frasesRespostas.has(sa(f).trim()))) erros.push('o conselho final repete frases das respostas');
  if (/com carinho,? astrogilda/i.test(cf)) erros.push('o conselho final não deve trazer a assinatura (o relatório assina)');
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
