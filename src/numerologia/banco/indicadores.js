'use strict';
/**
 * "Lentes" de leitura: o mesmo número muda de sentido conforme o indicador em que aparece.
 * Ex.: um 5 no caminho de vida fala da trajetória; um 5 na alma fala do desejo íntimo.
 *
 * - oQueRevela: o que esse indicador representa, em linguagem simbólica.
 * - comoUsar: orientação para o motor interpretativo (não vai literalmente ao consulente).
 * - fonte: de onde vem o significado ('numeros' = banco-base; outros = bancos específicos).
 */

const LENTES = Object.freeze({
  caminhoDeVida: {
    fonte: 'numeros',
    oQueRevela: 'O tema central da trajetória: o tipo de experiência que tende a se repetir até ser aprendida.',
    comoUsar: 'Use como pano de fundo da leitura: a lição de vida que as cartas podem estar reforçando ou desafiando.',
  },
  expressao: {
    fonte: 'numeros',
    oQueRevela: 'Os talentos e recursos com que a pessoa costuma agir no mundo.',
    comoUsar: 'Use para falar de habilidades, trabalho e da forma de realizar.',
  },
  alma: {
    fonte: 'numeros',
    oQueRevela: 'O desejo íntimo, aquilo que move o coração por dentro.',
    comoUsar: 'Use para falar de motivações, afetos e do que traz satisfação verdadeira.',
  },
  personalidade: {
    fonte: 'numeros',
    oQueRevela: 'A impressão que costuma passar aos outros à primeira vista.',
    comoUsar: 'Use para falar de imagem, primeiras impressões e de como é percebida a energia da pessoa.',
  },
  nascimento: {
    fonte: 'numeros',
    oQueRevela: 'Um talento específico que acompanha a pessoa desde cedo.',
    comoUsar: 'Use como um dom complementar, de forma pontual.',
  },
  maturidade: {
    fonte: 'numeros',
    oQueRevela: 'A energia que tende a se fortalecer com o tempo, especialmente após os 35–40 anos.',
    comoUsar: 'Use para falar de propósito de longo prazo e de para onde a vida tende a amadurecer.',
  },
  licoesCarmicas: {
    fonte: 'licoesCarmicas',
    oQueRevela: 'Energias ausentes no nome — habilidades que a vida tende a pedir que sejam desenvolvidas.',
    comoUsar: 'Use com delicadeza, como convite ao aprendizado, nunca como falha ou castigo.',
  },
  paixoesOcultas: {
    fonte: 'numeros',
    oQueRevela: 'A energia mais repetida no nome: um impulso forte, um talento que pede expressão.',
    comoUsar: 'Use como força interna que pode ser direcionada a favor da pessoa.',
  },
  pinaculos: {
    fonte: 'numeros',
    oQueRevela: 'As grandes fases da vida e a oportunidade dominante de cada uma.',
    comoUsar: 'Use o pináculo atual para contextualizar o momento de vida (fase longa, de cerca de 9 anos).',
  },
  desafios: {
    fonte: 'desafios',
    oQueRevela: 'O ponto de atrito de cada fase da vida — o que tende a exigir mais esforço consciente.',
    comoUsar: 'Use o desafio atual como tema de crescimento, nunca como obstáculo intransponível.',
  },
  anoPessoalAnterior: {
    fonte: 'anosPessoais',
    oQueRevela: 'O tema do ano que passou, cujo aprendizado ainda ecoa.',
    comoUsar: 'Use para fazer ponte entre o que foi vivido e o momento atual.',
  },
  anoPessoalAtual: {
    fonte: 'anosPessoais',
    oQueRevela: 'O tema do ano civil em curso (janeiro a dezembro).',
    comoUsar: 'Use como clima geral do momento.',
  },
  anoPessoalSeguinte: {
    fonte: 'anosPessoais',
    oQueRevela: 'O tema que se aproxima no próximo ano civil.',
    comoUsar: 'Use para orientar preparação e expectativas.',
  },
  anoPessoalPeriodo: {
    fonte: 'anosPessoais',
    oQueRevela: 'O tema do ano ao qual a consulta se refere.',
    comoUsar: 'É o principal indicador temporal da leitura: costure as cartas com esse clima.',
  },
  mesPessoal: {
    fonte: 'mesesPessoais',
    oQueRevela: 'O tom do mês de referência dentro do ano pessoal.',
    comoUsar: 'Use para conselhos práticos e de curto prazo.',
  },
  diaPessoal: {
    fonte: 'mesesPessoais',
    oQueRevela: 'O tom do dia consultado.',
    comoUsar: 'Use apenas em leituras do dia, como nuance leve.',
  },
  arcanoNascimento: {
    fonte: 'arcanos',
    oQueRevela: 'O arcano maior que simboliza a essência e o aprendizado de vida da pessoa.',
    comoUsar: 'Pode dialogar com as cartas sorteadas: se o mesmo arcano aparecer, destaque a ressonância.',
  },
  arcanoAnual: {
    fonte: 'arcanos',
    oQueRevela: 'O arcano maior que simboliza o tema do ano de referência.',
    comoUsar: 'Use como "carta guia" do ano, em diálogo com as cartas sorteadas.',
  },
  anoPessoalEncerramento: {
    fonte: 'anosPessoais',
    oQueRevela: 'O tema do ano que está terminando, cujos aprendizados se levam para o próximo.',
    comoUsar: 'Use para falar do que se encerra: lições, gratidão e desapego.',
  },
  anoUniversal: {
    fonte: 'anosPessoais',
    oQueRevela: 'O clima coletivo do ano, igual para todas as pessoas.',
    comoUsar: 'Use apenas como contexto coletivo; o ano pessoal tem prioridade.',
  },
});

module.exports = { LENTES };
