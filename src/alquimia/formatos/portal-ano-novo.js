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
 * Polaridade da carta diante da pergunta: positiva (luminosa) ou desafiadora.
 * Invertidas pesadas tendem a liberação (ficam menos pesadas); luminosas invertidas tendem a bloqueio.
 */
function polaridade(c) {
  if (!c.invertida) return c.carga;
  return c.carga < 0 ? 0.5 : c.carga > 0 ? -0.5 : 0;
}
const desafiadora = (c) => polaridade(c) < 0;
/** Carta de natureza pesada (independe da orientação). */
const pesada = (c) => c.carga < 0;

function compor(dossie, x) {
  const sem = dossie.semente;
  const usados = new Set();
  const usar = (t) => { const k = sa(sp(t)); if (!t || usados.has(k)) return null; usados.add(k); return t; };
  const P = x.porPos;
  const nomeO = (c) => (c.invertida ? `${c.nome} invertida` : c.nome);
  const ficha = (c) => obterCarta(c.cartaId).ficha;
  const usoPar = {};
  const e = (c) => c.essencia;

  function integrar(c, outroId) {
    const o = P[outroId];
    const r = dossie.combinacoes.relacoes.find((rel) => rel.posicoes.length === 2 && rel.posicoes.includes(c.posicaoId) && rel.posicoes.includes(outroId));
    let tipo = r ? r.tipo : null;
    if (!tipo) {
      const ta = S.temasDe(c.cartaId); const tb = S.temasDe(o.cartaId);
      if (S.passagens(S.TRANSFORMACOES, ta, tb).length) tipo = 'transformacao';
      else if (S.temasOpostos(ta, tb).length) tipo = 'contradicao';
      else if (ta.some((t) => tb.includes(t))) tipo = 'reforco';
      else tipo = 'continuidade';
    }
    const chave = [c.posicaoId, outroId].sort().join('|');
    const n = usoPar[chave] || 0;
    usoPar[chave] = n + 1;
    const lista = FRASES_PAR[tipo];
    const modelo = lista[(lista.indexOf(escolher(lista, sem, chave)) + n) % lista.length];
    const [A, B] = c.ordemRevelacao < o.ordemRevelacao ? [c, o] : [o, c];
    const texto = modelo.replace(/\{A\}/g, nomeO(A)).replace(/\{B\}/g, nomeO(B)).replace(/\{a\}/g, e(A)).replace(/\{b\}/g, e(B));
    const eixo = r && r.eixo ? r.eixo.rotulo.toLowerCase() : null;
    return `${eixo ? `No par ${eixo}, ` : `Olhando junto com a carta de ${o.rotulo.toLowerCase()}, `}${texto}`;
  }

  function invertida(c) {
    if (!c.invertida) return null;
    const a = c.invertidaAnalise;
    const op = escolher(a.possibilidadesDaFicha, sem, `inv.${c.posicaoId}`);
    return `Como a carta veio invertida, a leitura mais coerente aqui é de ${a.rotulo}: ${textoDoModo(a.modo, e(c), c.ordemRevelacao)}. Na prática, isso pode aparecer como ${min(sp(op))}`;
  }

  let usoTensao = 0;
  function tom(cartaId, numero, rotuloNumero) {
    const nomeCarta = obterCarta(cartaId).nome;
    const tc = S.temasDe(cartaId);
    const tn = S.TEMAS_DOS_NUMEROS[numero] || [];
    const comum = tc.filter((t) => tn.includes(t));
    if (comum.length) return `${nomeCarta} e o seu ${rotuloNumero} se encontram no tema de ${comum.map((t) => S.TEMA_TEXTO[t]).join(' e ')}, o que aprofunda essa leitura`;
    const op = S.temasOpostos(tc, tn);
    if (op.length) {
      const fecho = ['Essas forças podem conviver, e o atrito entre elas faz parte da resposta', 'Não é preciso escolher uma: a resposta mora no equilíbrio entre as duas', 'Esse descompasso é um dado importante, não um erro'][usoTensao++] || '';
      return `Há uma tensão a considerar: ${nomeCarta} fala de ${S.TEMA_TEXTO[op[0][0]]}, enquanto o seu ${rotuloNumero} pede ${S.TEMA_TEXTO[op[0][1]]}.${fecho ? ` ${fecho}` : ''}`;
    }
    return null;
  }

  function aplicacoes(c, quantas) {
    const temas = S.temasDe(c.cartaId);
    return temas.map((t) => APLICACOES[t]).filter(Boolean).slice(0, quantas);
  }

  const N = (v) => NUMEROS[v] || NUMEROS[String(v).split('').reduce((a, d) => a + Number(d), 0)];
  const arq = (v) => N(v).arquetipo.replace(/ \(número mestre\)/, '');
  const ano = (v) => ANOS_PESSOAIS[v];

  // ---------- 1. Lição ----------
  const c1 = P.licao; const f1 = ficha(c1);
  const r1 = juntar([
    desafiadora(c1)
      ? `A lição que vale levar para ${x.anoNovo} vem de ${nomeO(c1)}, e não é das mais leves: ${e(c1)}. Justamente por isso, ela costuma ensinar muito`
      : escolher([`A lição que vale levar para ${x.anoNovo} vem de ${nomeO(c1)}: ${e(c1)}`, `${nomeO(c1)} responde à primeira pergunta — o aprendizado que segue com você para ${x.anoNovo} é ${e(c1)}`], sem, 'q1'),
    invertida(c1) || usar(f1.normal),
    usar(`O aprendizado que fica: ${min(fr(f1.aprendizados))}`),
    usar(`Como padrão a observar, ${min(fr(f1.sombra))}`),
    integrar(c1, 'gratidao'),
    integrar(c1, 'desapego'),
    `Seu caminho de vida ${x.caminho} (${arq(x.caminho)}) reforça uma lição de fundo: ${min(fr(N(x.caminho).aprendizados[0]))}`,
    `Num ano pessoal ${x.apX} como foi ${x.anoQueEncerra}, o amadurecimento costuma passar por isto: ${min(fr(ano(x.apX).desenvolvimentoPessoal[0]))}`,
    tom(c1.cartaId, x.caminho, 'caminho de vida'),
    usar(`Para que essa lição contribua com ${x.anoNovo}, vale ${min(fr(f1.desenvolvimentoPessoal))}`),
  ]);

  // ---------- 2. Gratidão ----------
  const c2 = P.gratidao; const f2 = ficha(c2);
  const r2 = juntar([
    pesada(c2) && c2.invertida
      ? `${nomeO(c2)} mostra que o peso de ${e(c2)} começou a se soltar em ${x.anoQueEncerra} — e é por essa travessia, mais do que pela dificuldade, que vale agradecer`
      : pesada(c2) || desafiadora(c2)
        ? `${nomeO(c2)} não aponta um presente fácil: fala de ${e(c2)}. A gratidão, aqui, não é pelo desconforto em si, mas pelo que você conseguiu sustentar e aprender enquanto ele durou`
        : escolher([`${nomeO(c2)} aponta para o que merece reconhecimento em ${x.anoQueEncerra}: ${e(c2)}`, `Pelo que agradecer? ${nomeO(c2)} responde com ${e(c2)}`], sem, 'q2'),
    invertida(c2) || usar(f2.normal),
    'Não é preciso que isso tenha sido grandioso: muitas vezes o que esta carta mostra passou quase despercebido',
    usar(`Talvez você reconheça em si, olhando para o ano, sinais de ${min(sp(f2.luz))}`),
    usar(`Também vale perceber o que pode ter passado sem o devido valor: ${min(fr(f2.oportunidades))}`),
    integrar(c2, 'licao'),
    `Seu número da alma ${x.alma} mostra o que move você por dentro — ${min(fr(N(x.alma).motivacoes[0]))} Reconhecer o que alimentou essa motivação em ${x.anoQueEncerra} é parte da gratidão`,
    `Num ano pessoal ${x.apX}, o que costuma render frutos é: ${min(fr(ano(x.apX).favorece[0]))}`,
    tom(c2.cartaId, x.alma, 'número da alma'),
    pesada(c2) || desafiadora(c2)
      ? `Um exercício simples: anote três momentos de ${x.anoQueEncerra} em que você atravessou algo ligado a ${e(c2)} e percebeu a própria força, mesmo que pequenos`
      : `Um exercício simples: anote três momentos de ${x.anoQueEncerra} em que ${e(c2)} esteve presente, mesmo que pequenos, e o que eles deixaram em você`,
  ]);

  // ---------- 3. Desapego ----------
  const c3 = P.desapego; const f3 = ficha(c3);
  const desafioTxt = DESAFIOS[x.desafio] ? DESAFIOS[x.desafio].desafio[0] : null;
  const r3 = juntar([
    desafiadora(c3) || c3.invertida
      ? escolher([`O que pede para ser revisto e deixado para trás é mostrado por ${nomeO(c3)}: o que envolve ${e(c3)}`, `Para começar ${x.anoNovo} mais leve, ${nomeO(c3)} indica abrir mão do que gira em torno de ${e(c3)}`], sem, 'q3')
      : `${nomeO(c3)} pede um desapego sutil: não se trata de abrir mão de ${e(c3)} em si, mas do jeito como isso vem sendo vivido — o excesso, a expectativa ou o apego a uma forma única de que aconteça`,
    invertida(c3) || usar(f3.normal),
    usar(`A resistência que costuma aparecer aqui: ${min(fr(f3.resistencias))}`),
    usar(`O que tende a travar: ${min(fr(f3.bloqueios))}`),
    usar(`O lado de sombra a reconhecer: ${min(fr(f3.sombra))}`),
    integrar(c3, 'licao'),
    integrar(c3, 'oportunidades'),
    desafioTxt ? `O seu desafio numerológico atual (${x.desafio}) conversa com isso: ${min(fr(desafioTxt))} É um bom lugar para observar quais hábitos e crenças ainda seguram você` : null,
    'Abrir mão, aqui, é simbólico: rever apegos, medos, hábitos e expectativas. Não é um pedido de rompimento nem de decisão drástica — decisões importantes merecem tempo, conversa e outras referências além das cartas',
    usar(`O encerramento que a carta sugere tem a ver com ${min(fr(f3.encerramentos))}`),
  ]);

  // ---------- 4. Oportunidades ----------
  const c4 = P.oportunidades; const f4 = ficha(c4);
  const neg4 = desafiadora(c4) || pesada(c4);
  const r4 = juntar([
    neg4
      ? `A oportunidade de ${x.anoNovo} não chega embrulhada como presente: ${nomeO(c4)} mostra que ela aparece através de ${e(c4)}. É no trabalho com isso que a porta se abre`
      : escolher([`As oportunidades de ${x.anoNovo} chegam com ${nomeO(c4)}: possibilidades ligadas a ${e(c4)}`, `${nomeO(c4)} mostra o que pode se abrir em ${x.anoNovo}: ${e(c4)}`], sem, 'q4'),
    invertida(c4) || usar(f4.normal),
    usar(`${neg4 ? 'A chance escondida aqui' : 'Como novo caminho'}: ${min(fr(f4.oportunidades))}`),
    usar(`Na vida afetiva, ${neg4 ? 'o ponto a trabalhar é' : 'a carta sugere'} ${min(fr(f4.amor))}`),
    usar(`No trabalho, ${neg4 ? 'a atenção vai para' : 'abre-se espaço para'} ${min(fr(f4.carreira))}`),
    usar(`Nas finanças, ${neg4 ? 'o cuidado é com' : 'o movimento é de'} ${min(fr(f4.dinheiro))}`),
    integrar(c4, 'desapego'),
    integrar(c4, 'foco'),
    `Seu número de expressão ${x.expressao} (${arq(x.expressao)}) indica os talentos que ajudam a aproveitar isso — ${min(fr(N(x.expressao).talentos[0]))}`,
    `E o novo ano pessoal ${x.apY} favorece: ${min(fr(ano(x.apY).favorece[0]))}`,
    tom(c4.cartaId, x.apY, 'novo ano pessoal'),
    'Nada disso é garantido: são possibilidades que tendem a aparecer para quem está atento a elas',
    usar(`Como favorecer: ${min(fr(f4.conselhos))}`),
  ]);

  // ---------- 5. Foco ----------
  const c5 = P.foco; const f5 = ficha(c5);
  const ap5 = aplicacoes(c5, 3);
  const r5 = juntar([
    desafiadora(c5) || pesada(c5)
      ? `O foco central sugerido para ${x.anoNovo} é cuidar do que ${nomeO(c5)} mostra — ${e(c5)} —, para que isso não conduza o ano por você`
      : escolher([`O foco central sugerido para ${x.anoNovo} é ${e(c5)}, trazido por ${nomeO(c5)}`, `Em que focar? ${nomeO(c5)} é clara: em ${e(c5)}`], sem, 'q5'),
    invertida(c5) || usar(f5.normal),
    usar(`Como prioridade de crescimento: ${min(fr(f5.desenvolvimentoPessoal))}`),
    usar(`No trabalho e na rotina, a carta fala de ${min(fr(f5.trabalho))}`),
    integrar(c5, 'licao'),
    integrar(c5, 'oportunidades'),
    integrar(c5, 'conselho'),
    `Seu caminho de vida ${x.caminho} lembra onde o crescimento costuma acontecer para você: ${min(fr(N(x.caminho).desenvolvimentoPessoal[0]))}`,
    `Sua expressão ${x.expressao} oferece um recurso para isso — ${min(fr(N(x.expressao).potencialidades[0]))}`,
    `No ano pessoal ${x.apY}, o ponto de cuidado é: ${min(fr(ano(x.apY).cuidado[0]))}`,
    tom(c5.cartaId, x.apY, 'novo ano pessoal'),
    ap5.length ? `Possibilidades concretas para ${x.anoNovo}: ${ap5.join('; ')}` : null,
  ]);

  // ---------- 6. Conselho ----------
  const c6 = P.conselho; const f6 = ficha(c6);
  const arcAnual = ARCANOS[x.arcanoAnual.id];
  const arcanoNaMesa = x.cartas.find((c) => obterCarta(c.cartaId).arcanoId === x.arcanoAnual.id);
  const r6 = juntar([
    desafiadora(c6) || pesada(c6)
      ? `O conselho para ${x.anoNovo} vem por contraste: ${nomeO(c6)} mostra ${e(c6)}, e o recado é não deixar que isso dite o ritmo do ano`
      : escolher([`O conselho para ${x.anoNovo} vem de ${nomeO(c6)}: ${e(c6)}`, `${nomeO(c6)} fecha a mesa com um conselho — ${e(c6)}`], sem, 'q6'),
    invertida(c6) || usar(f6.normal),
    `Esse conselho reúne as cinco cartas anteriores: a lição de ${e(P.licao)} (${P.licao.nome}), o reconhecimento ligado a ${e(P.gratidao)} (${P.gratidao.nome}), o desapego do que envolve ${e(P.desapego)} (${P.desapego.nome}), a oportunidade que passa por ${e(P.oportunidades)} (${P.oportunidades.nome}) e o foco em ${e(P.foco)} (${P.foco.nome})`,
    integrar(c6, 'foco'),
    integrar(c6, 'desapego'),
    `O seu arcano de ${x.anoNovo} é ${x.arcanoAnual.nome} — ${min(fr(arcAnual.anual[0]))}${arcanoNaMesa ? ` E ele aparece na própria mesa, na carta de ${arcanoNaMesa.rotulo.toLowerCase()}: um sinal de que esse arquétipo é central no seu ano` : ''}`,
    `Do novo ano pessoal ${x.apY}, o conselho é: ${min(fr(ano(x.apY).conselho[0]))}`,
    tom(c6.cartaId, x.apY, 'novo ano pessoal'),
    usar(`Na prática: ${min(fr(f6.conselhos))}`),
  ]);

  const leituras = [r1, r2, r3, r4, r5, r6].map((texto, i) => ({ posicaoId: x.cartas[i].posicaoId, texto }));

  // ---------- abertura ----------
  const abertura = juntar([
    escolher([`${x.primeiroNome}, que bom ter você na minha mesa`, `${x.primeiroNome}, a mesa está pronta para você`, `Boas-vindas, ${x.primeiroNome}`], sem, 'ab'),
    `Esta é a sua consulta do ${CONFIG.nome} — ${CONFIG.subtitulo.toLowerCase()} — para a virada de ${x.anoQueEncerra} para ${x.anoNovo}`,
    'Seis cartas foram sorteadas para você: a primeira fileira fala do ciclo que se encerra, a segunda do que começa. Vamos ver o que cada uma tem a dizer, com calma',
  ]);

  // ---------- transição ----------
  const vib = x.vibracaoNovo && VIBRACAO_MESTRE[x.vibracaoNovo] ? VIBRACAO_MESTRE[x.vibracaoNovo][0] : null;
  const transicao = juntar([
    `Em ${x.anoQueEncerra}, você viveu um ano pessoal ${x.apX}: ${min(sp(ano(x.apX).tema[0]))}`,
    `${x.anoNovo} será, para você, um ano pessoal ${x.apY}: ${min(sp(ano(x.apY).tema[0]))}`,
    TRANSICOES[x.apX],
    vib,
    `No plano coletivo, ${x.anoNovo} é um ano universal ${x.universal} — ${min(sp(ANOS_UNIVERSAIS[x.universal][0]))}`,
    `E o seu arcano anual de ${x.anoNovo} é ${x.arcanoAnual.nome}, que tem como palavras-chave ${arcAnual.palavrasChave.join(', ')}`,
  ]);

  // ---------- alquimia ----------
  const L = x.linhas;
  let tensoesLinha = 0;
  const convergenciaLinha = (linha, apv, anoRef) => {
    const tn = S.TEMAS_DOS_NUMEROS[apv] || [];
    const comuns = [...new Set(linha.temas.filter((t) => tn.includes(t)))];
    const op = S.temasOpostos([...new Set(linha.temas)], tn);
    if (comuns.length) return `Essa fileira conversa com o seu ano pessoal ${apv} de ${anoRef}, pelo tema de ${comuns.map((t) => S.TEMA_TEXTO[t]).join(' e ')}`;
    if (op.length) {
      tensoesLinha += 1;
      return `Essa fileira tensiona o seu ano pessoal ${apv} de ${anoRef}: as cartas falam de ${S.TEMA_TEXTO[op[0][0]]}, o número pede ${S.TEMA_TEXTO[op[0][1]]}. ${tensoesLinha === 1 ? 'Vale manter essa contradição à vista, em vez de escolher um lado' : 'De novo, a contradição é informação, não defeito'}`;
    }
    return `Essa fileira não tem ligação direta com o seu ano pessoal ${apv} de ${anoRef}, e não vale forçar uma: aqui as cartas falam por si`;
  };
  const tipoPar = (a, b) => { const p = x.pares.find((q) => (q.a === a && q.b === b) || (q.a === b && q.b === a)); return p && p.relacao ? p.relacao.rotuloTipo.toLowerCase() : 'diálogo'; };
  const cicloAnterior = juntar([
    `Lidas em fileira, ${nomeO(P.licao)}, ${nomeO(P.gratidao)} e ${nomeO(P.desapego)} contam como ${x.anoQueEncerra} se encerra para você: ${e(P.licao)} como lição, ${e(P.gratidao)} como algo a reconhecer, e o que envolve ${e(P.desapego)} como o que pede para ir`,
    `Entre a lição e a gratidão há ${tipoPar('licao', 'gratidao')}; entre a lição e o desapego, ${tipoPar('licao', 'desapego')}`,
    L.anterior.invertidas >= 2 ? `Com ${L.anterior.invertidas} cartas invertidas nessa fileira, muito do encerramento acontece por dentro, sem precisar de gestos grandes` : null,
    convergenciaLinha(L.anterior, x.apX, x.anoQueEncerra),
  ]);
  const novoCiclo = juntar([
    `Já ${nomeO(P.oportunidades)}, ${nomeO(P.foco)} e ${nomeO(P.conselho)} desenham a abertura de ${x.anoNovo}: a oportunidade passa por ${e(P.oportunidades)}, o foco por ${e(P.foco)} e a orientação por ${e(P.conselho)}`,
    `Entre oportunidade e foco há ${tipoPar('oportunidades', 'foco')}; entre foco e conselho, ${tipoPar('foco', 'conselho')}`,
    L.novo.invertidas >= 2 ? `Com ${L.novo.invertidas} cartas invertidas, o novo ciclo pede ajustes internos antes de grandes movimentos` : null,
    convergenciaLinha(L.novo, x.apY, x.anoNovo),
  ]);
  const pares = x.pares.map((p) => ({
    posicoes: [p.a, p.b], rotulo: p.rotulo,
    tipo: p.relacao ? p.relacao.tipo : p.tipo,
    rotuloTipo: p.relacao ? p.relacao.rotuloTipo : null,
    texto: p.relacao ? p.relacao.leitura : `${P[p.a].nome} e ${P[p.b].nome} formam o par ${p.rotulo.toLowerCase()}.`,
  }));
  const diferenca = L.novo.carga - L.anterior.carga;
  const tensoes = dossie.combinacoes.relacoes.filter((r) => ['contradicao', 'ruptura', 'bloqueio'].includes(r.tipo));
  const porta = x.pares.find((p) => p.a === 'desapego' && p.b === 'oportunidades');
  const compasso = ano(x.apX).tipoDeCiclo === 'encerramento' ? 'fechar de verdade para poder recomeçar'
    : ano(x.apY).tipoDeCiclo === 'transformacao' ? 'sair da estabilidade conhecida para o movimento'
      : ano(x.apY).tipoDeCiclo === 'recomeco' ? 'abrir um ciclo inteiramente novo'
        : 'seguir construindo sobre o que já existe, mudando o tom';
  const virada = juntar([
    diferenca > 1.5 ? `Olhando as seis cartas juntas, a abertura de ${x.anoNovo} é mais leve do que o fechamento de ${x.anoQueEncerra}: a mesa sugere que o peso do ciclo anterior não precisa atravessar a virada`
      : diferenca < -1.5 ? `Olhando as seis cartas juntas, a fileira do novo ciclo pede mais trabalho que a do ciclo anterior: ${x.anoNovo} não se anuncia como ano de descanso, e sim de construção consciente`
        : 'Olhando as seis cartas juntas, as duas fileiras se equilibram: o que termina e o que começa têm pesos parecidos, e a virada é mais continuidade do que corte',
    `A porta do portal está entre ${nomeO(P.desapego)} e ${nomeO(P.oportunidades)}: é ao rever o que envolve ${e(P.desapego)} que ${e(P.oportunidades)} encontra espaço${porta && porta.relacao ? ` — uma relação de ${porta.relacao.rotuloTipo.toLowerCase()}` : ''}`,
    tensoes.length ? `Há ${tensoes.length === 1 ? 'uma contradição' : 'contradições'} que vale manter à vista: ${tensoes.slice(0, 2).map((r) => r.cartas.join(' × ')).join(' e ')}. Não são erros da leitura — mostram onde a virada pede escolhas conscientes` : 'As cartas não brigam entre si: a virada tem uma direção relativamente clara',
    `Na numerologia, a passagem do ano pessoal ${x.apX} para o ${x.apY} dá o compasso dessa virada: ${compasso}`,
    `É desse conjunto que nasce a sua palavra para ${x.anoNovo}`,
  ]);

  // ---------- resumo ----------
  const resumo = {
    levar: S.contrair(`A lição de ${e(P.licao)}, trazida por ${nomeO(P.licao)}.`),
    agradecer: S.contrair(pesada(P.gratidao) && P.gratidao.invertida ? `A travessia de ${e(P.gratidao)}, que já começa a se soltar, como mostra ${nomeO(P.gratidao)}.`
      : pesada(P.gratidao) || desafiadora(P.gratidao) ? `O que você sustentou atravessando ${e(P.gratidao)}, como mostra ${nomeO(P.gratidao)}.` : `${maiusc(e(P.gratidao))} — o recurso que ${nomeO(P.gratidao)} pede para reconhecer.`),
    deixarParaTras: S.contrair(`O que envolve ${e(P.desapego)}, como aponta ${nomeO(P.desapego)}, revisto com calma e sem rupturas bruscas.`),
    oportunidades: S.contrair(desafiadora(P.oportunidades) || pesada(P.oportunidades) ? `A oportunidade escondida em ${e(P.oportunidades)}, com ${nomeO(P.oportunidades)}.` : `Possibilidades de ${e(P.oportunidades)}, com ${nomeO(P.oportunidades)}.`),
    foco: S.contrair(desafiadora(P.foco) || pesada(P.foco) ? `Cuidar de ${e(P.foco)}, como pede ${nomeO(P.foco)}.` : `${maiusc(e(P.foco))}, o eixo proposto por ${nomeO(P.foco)}.`),
    conselho: S.contrair(`${nomeO(P.conselho)}: ${min(sp(ficha(P.conselho).conselhos))}.`),
  };

  // ---------- palavra do ano ----------
  const pal = x.palavra;
  const cartasFonte = pal.fontes.filter((f) => !/ano pessoal/.test(f));
  const listaCartas = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}` : l[0]);
  const desafiosMesa = ORDEM.map((id) => P[id]).filter((c) => desafiadora(c) || pesada(c));
  const desafioDaMesa = desafiosMesa.length
    ? `ao desafio que a mesa mostra em ${desafiosMesa.slice(0, 2).map(nomeO).join(' e ')}`
    : `ao seu desafio numerológico ${x.desafio}`;
  const basePalavra = pal.contraponto
    ? `${pal.palavra} é o contraponto ao tema de ${S.TEMA_TEXTO[pal.tema]}, que aparece em ${listaCartas(cartasFonte) || 'várias cartas'}: o que a mesa mostra como peso, a palavra aponta como direção, em sintonia com o seu ano pessoal ${x.apY}.`
    : `${pal.palavra} é a palavra que atravessa ${listaCartas(cartasFonte) || 'a sua mesa'}${pal.fontes.some((f) => /ano pessoal/.test(f)) ? ` e o seu ano pessoal ${x.apY}` : ` e conversa com o seu ano pessoal ${x.apY}`}${sa(pal.palavra) === sa(S.TEMA_TEXTO[pal.tema]) ? '' : `, ligada ao tema de ${S.TEMA_TEXTO[pal.tema]}`}.`;
  const palavraDoAno = {
    palavra: pal.palavra,
    justificativa: S.contrair(`${basePalavra} Ela responde ${desafioDaMesa}, acompanha a passagem que a alquimia da virada aponta entre ${nomeO(P.desapego)} e ${nomeO(P.oportunidades)}, ajuda a reconhecer a oportunidade de ${e(P.oportunidades)} e resume o conselho de ${nomeO(P.conselho)}.`),
  };

  // ---------- afirmação personalizada ----------
  const soltar = pesada(P.desapego) ? `o peso de ${e(P.desapego)}`
    : desafiadora(P.desapego) ? `o que bloqueia ${e(P.desapego)} em mim` : `o apego a ${e(P.desapego)}`;
  const doAno = pesada(P.gratidao) || desafiadora(P.gratidao) ? `a travessia de ${e(P.gratidao)}` : e(P.gratidao);
  // aprendizado + desapego + oportunidade + direção (palavra) + potencialidade (talento da expressão)
  const dons = sp(N(x.expressao).talentos[0]).split(/, | e /).map((t) => t.trim().toLowerCase()).filter(Boolean);
  const dom = dons.length > 1 ? `${dons[0]} e ${dons[1]}` : dons[0];
  const opFrase = pesada(P.oportunidades) || desafiadora(P.oportunidades) ? `o que pode nascer de ${e(P.oportunidades)}` : `as possibilidades de ${e(P.oportunidades)}`;
  const afirmacao = S.contrair(escolher([
    `Eu levo comigo o que aprendi com ${e(P.licao)}, solto aos poucos ${soltar} e abro espaço para ${opFrase}. Confio na minha capacidade de ${dom} e escolho a palavra ${pal.palavra} para orientar os meus passos em ${x.anoNovo}.`,
    `Eu agradeço o que ${x.anoQueEncerra} me ensinou sobre ${e(P.licao)}, deixo ir com calma ${soltar} e recebo ${x.anoNovo} de olhos abertos para ${opFrase}, usando o que sei fazer de melhor: ${dom}. A palavra ${pal.palavra} é o meu guia, um passo de cada vez.`,
  ], sem, 'afirmacao'));

  // ---------- conselho final ----------
  const temaY = ANOS_PESSOAIS[x.apY] ? min(sp(ANOS_PESSOAIS[x.apY].tema[0])) : null;
  const conselhoFinal = juntar([
    `${x.primeiroNome}, antes de fechar a consulta, quero que você olhe para a mesa inteira, e não para cada carta separada`,
    `${nomeO(P.licao)} e ${nomeO(P.gratidao)} contam o que ${x.anoQueEncerra} deixou: ${e(P.licao)} como aprendizado e ${doAno} como algo a reconhecer; ${nomeO(P.desapego)} mostra o que pode ficar para trás quando houver espaço para isso`,
    `Você sai de um ano pessoal ${x.apX} e entra num ano pessoal ${x.apY}${temaY ? ` — ${temaY}` : ''}; com o seu caminho de vida ${x.caminho}, essa passagem pede ${compasso}`,
    desafiosMesa.length
      ? `O ponto de atenção está em ${desafiosMesa.slice(0, 3).map(nomeO).join(', ').replace(/, ([^,]*)$/, ' e $1')}, somado ao seu desafio numerológico ${x.desafio}: é ali que a virada pode pesar, e é ali que o cuidado faz mais diferença`
      : `Nenhuma carta da sua mesa pesa de forma especial, mas o seu desafio numerológico ${x.desafio} continua pedindo atenção no dia a dia`,
    `${nomeO(P.oportunidades)} abre a possibilidade de ${e(P.oportunidades)} — algo para cultivar, não para esperar pronto`,
    `A direção vem de ${nomeO(P.foco)} e ${nomeO(P.conselho)}: ${e(P.foco)} como prioridade e ${e(P.conselho)} como atitude, sob o arcano ${x.arcanoAnual.nome}, que acompanha o seu ${x.anoNovo}`,
    tensoes.length ? 'Se algumas cartas parecem puxar para lados diferentes, não tente resolver tudo de uma vez: a contradição também é informação, e escolher com calma já é parte do caminho' : null,
    'Você não precisa decidir o ano inteiro no primeiro dia de janeiro. Volte a esta leitura quando precisar e confie no que você já sabe fazer',
  ]);

  // ---------- mensagem final ----------
  const mensagemFinal = juntar([
    escolher([
      `${x.primeiroNome}, ${x.anoQueEncerra} não precisa ser resumido como ano bom ou ruim: ele deixou ${e(P.licao)} como lição e ${e(P.gratidao)} como algo a reconhecer`,
      `${x.primeiroNome}, o ano que termina deixa com você ${e(P.licao)}, e isso não é pouco`,
    ], sem, 'mf1'),
    escolher([
      `O que a mesa pede é que você não carregue para ${x.anoNovo} o que envolve ${e(P.desapego)}`,
      `Para entrar em ${x.anoNovo} com as mãos livres, o convite é soltar aos poucos o que envolve ${e(P.desapego)}`,
    ], sem, 'mf2'),
    `${P.conselho.nome} resume o caminho com ${e(P.conselho)}, e ${P.foco.nome} lembra onde pôr a energia: ${e(P.foco)}`,
    `Guarde a palavra ${pal.palavra}. Num ano pessoal ${x.apY}, ela pode servir de bússola quando o dia a dia apertar`,
    escolher([
      'As cartas mostram tendências, não sentenças: as escolhas continuam sendo suas. Que a virada seja boa',
      'Use esta leitura como espelho, não como destino. As decisões continuam nas suas mãos — e elas contam muito',
    ], sem, 'mf3'),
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
          type: 'object', additionalProperties: false, required: ['levar', 'agradecer', 'deixarParaTras', 'oportunidades', 'foco', 'conselho'],
          properties: { levar: str(30, 400), agradecer: str(30, 400), deixarParaTras: str(30, 400), oportunidades: str(30, 400), foco: str(30, 400), conselho: str(30, 400) },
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

Cada resposta: comece respondendo à pergunta; diga o nome da carta e a orientação; interprete no contexto; integre as cartas relacionadas pelo nome; traga os números pessoais pertinentes (com os valores exatos do dossiê); termine com um direcionamento aplicável ao cotidiano. Linguagem natural, de cartomante conversando — não ficha técnica.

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
  [ab, entrada.transicaoNumerologica, alq.cicloAnterior, alq.novoCiclo, alq.virada, ...Object.values(r), pal.justificativa, mf, af, cf]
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
    conselho: Object.values(r).join(' '),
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
    resumo: entrada.resumo,
    palavraDoAno: { palavra: entrada.palavraDoAno.palavra.trim(), justificativa: entrada.palavraDoAno.justificativa.trim() },
    mensagemFinal: entrada.mensagemFinal.trim(),
    afirmacao: String(entrada.afirmacao || '').trim(),
    conselhoFinal: String(entrada.conselhoFinal || '').trim(),
    // Campos usados pelas telas e relatórios genéricos.
    narrativaCentral: entrada.alquimia.virada.trim(),
    sintese: Object.values(entrada.resumo).join(' '),
    conselho: entrada.resumo.conselho,
  };
}

module.exports = {
  ID, ORDEM, PARCEIROS, TRANSICOES, PALAVRAS,
  exigeConsulente: true,
  preparar, compor, ferramenta, instrucoes, dadosParaPrompt, verificar, paraVerificacaoGeral, entregar, escolherPalavra,
};
