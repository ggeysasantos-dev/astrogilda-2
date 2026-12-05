'use strict';
/**
 * Motor de identificação e inteligência numerológica — ponto central de cálculo.
 *
 * calcularPerfil() valida os dados, calcula TODOS os indicadores por código e devolve
 * um objeto congelado (imutável). Nada aqui usa IA, aleatoriedade ou estado global.
 */

const { normalizarNome } = require('./tabela');
const { validarConsulente } = require('./validacao');
const { formatarData, FUSO_PADRAO } = require('./datas');
const calc = require('./calculos');
const arc = require('./arcanos');
const { resolverPeriodo, MODALIDADE_PADRAO, obterModalidade } = require('./modalidades');

const VERSAO_METODOLOGIA = '1.0.0';

const ROTULOS = Object.freeze({
  caminhoDeVida: 'Caminho de vida',
  expressao: 'Número de expressão',
  alma: 'Número da alma (motivação)',
  personalidade: 'Número de personalidade',
  nascimento: 'Número de nascimento',
  maturidade: 'Número de maturidade',
  licoesCarmicas: 'Lições cármicas',
  paixoesOcultas: 'Paixões ocultas',
  pinaculos: 'Pináculos',
  desafios: 'Desafios numerológicos',
  anoPessoalAnterior: 'Ano pessoal anterior',
  anoPessoalAtual: 'Ano pessoal atual',
  anoPessoalSeguinte: 'Ano pessoal seguinte',
  anoPessoalPeriodo: 'Ano pessoal do período consultado',
  mesPessoal: 'Mês pessoal',
  diaPessoal: 'Dia pessoal',
  arcanoNascimento: 'Arcano de nascimento',
  arcanoAnual: 'Arcano anual',
  anoUniversal: 'Ano universal',
  anoPessoalEncerramento: 'Ano pessoal do ciclo que se encerra',
});

class ErroValidacao extends Error {
  constructor(erros) {
    super(erros.map((e) => e.mensagem).join(' '));
    this.name = 'ErroValidacao';
    this.erros = erros;
  }
}

function congelarProfundo(obj) {
  if (obj && typeof obj === 'object' && !Object.isFrozen(obj)) {
    Object.freeze(obj);
    Object.values(obj).forEach(congelarProfundo);
  }
  return obj;
}

/**
 * @param {{ nome: string, dataNascimento: string }} dados
 * @param {{
 *   modalidade?: string,        // id em modalidades.js (define o período consultado)
 *   agora?: Date,               // injeção de data para testes
 *   fuso?: string,              // padrão America/Sao_Paulo
 *   sistemaArcanos?: 'rider-waite'|'marselha'
 * }} [opcoes]
 * @returns {Readonly<object>} perfil numerológico
 * @throws {ErroValidacao}
 */
function calcularPerfil(dados, opcoes = {}) {
  const validacao = validarConsulente(dados, { agora: opcoes.agora, fuso: opcoes.fuso });
  if (!validacao.ok) throw new ErroValidacao(validacao.erros);

  const { nascimento, dataConsulta } = validacao.dados;
  const nome = normalizarNome(validacao.dados.nome.original);
  const modalidadeId = obterModalidade(opcoes.modalidade) ? opcoes.modalidade : MODALIDADE_PADRAO;
  const periodo = resolverPeriodo(modalidadeId, dataConsulta);
  const sistema = arc.sistemaAtual(opcoes.sistemaArcanos);
  const anoAtual = dataConsulta.ano;

  const caminho = calc.caminhoDeVida(nascimento);
  const expressao = calc.numeroDeExpressao(nome.partes);
  const comArcano = (r) => ({ ...r, arcano: arc.arcanoDoIndicador(r.valor, sistema) });

  // Data usada para saber em qual pináculo/desafio a pessoa está no período consultado.
  let referenciaCiclos;
  if (periodo.tipo === 'dia') referenciaCiclos = { ano: periodo.ano, mes: periodo.mes, dia: periodo.dia };
  else if (periodo.ano === anoAtual && periodo.mes === dataConsulta.mes) referenciaCiclos = dataConsulta;
  else referenciaCiclos = { ano: periodo.ano, mes: periodo.mes, dia: 1 };

  const pin = calc.pinaculos(nascimento, caminho, referenciaCiclos);
  const des = calc.desafios(nascimento, caminho, referenciaCiclos);

  const mesRef = periodo.mes;
  const diaRef = periodo.tipo === 'dia' ? { ano: periodo.ano, mes: periodo.mes, dia: periodo.dia } : dataConsulta;

  const indicadores = {
    caminhoDeVida: comArcano(caminho),
    expressao: comArcano(expressao),
    alma: comArcano(calc.numeroDaAlma(nome.partes)),
    personalidade: comArcano(calc.numeroDePersonalidade(nome.partes)),
    nascimento: comArcano(calc.numeroDeNascimento(nascimento)),
    maturidade: comArcano(calc.numeroDeMaturidade(caminho, expressao)),
    licoesCarmicas: calc.licoesCarmicas(nome.partes),
    paixoesOcultas: calc.paixoesOcultas(nome.partes),
    pinaculos: {
      ...pin,
      lista: pin.lista.map((p) => ({ ...p, arcano: arc.arcanoDoIndicador(p.valor, sistema) })),
      atual: { ...pin.atual, arcano: arc.arcanoDoIndicador(pin.atual.valor, sistema) },
    },
    desafios: des,
    anoPessoalAnterior: comArcano(calc.anoPessoal(nascimento, anoAtual - 1)),
    anoPessoalAtual: comArcano(calc.anoPessoal(nascimento, anoAtual)),
    anoPessoalSeguinte: comArcano(calc.anoPessoal(nascimento, anoAtual + 1)),
    anoPessoalPeriodo: comArcano(calc.anoPessoal(nascimento, periodo.ano)),
    mesPessoal: comArcano(calc.mesPessoal(nascimento, periodo.ano, mesRef)),
    diaPessoal: comArcano(calc.diaPessoal(nascimento, diaRef)),
    arcanoNascimento: arc.arcanoDeNascimento(nascimento, sistema),
    arcanoAnual: arc.arcanoAnual(nascimento, periodo.ano, sistema),
    anoUniversal: comArcano(calc.anoUniversal(periodo.ano)),
  };
  // Modalidades de virada (ex.: Portal de Ano Novo): ano pessoal do ciclo que se encerra.
  if (periodo.anoQueEncerra) {
    indicadores.anoPessoalEncerramento = comArcano(calc.anoPessoal(nascimento, periodo.anoQueEncerra));
  }

  const perfil = {
    meta: {
      modulo: 'astrogilda-numerologia',
      versaoMetodologia: VERSAO_METODOLOGIA,
      sistema: 'pitagorico',
      sistemaArcanos: sistema,
      fuso: opcoes.fuso || FUSO_PADRAO,
      calculadoPor: 'codigo-deterministico',
    },
    consulente: {
      nomeApresentacao: nome.original,
      dataNascimento: formatarData(nascimento),
    },
    consulta: {
      data: formatarData(dataConsulta),
      anoAtual,
      modalidade: modalidadeId,
      periodo,
    },
    indicadores,
    rotulos: ROTULOS,
    // Dados de auditoria do cálculo (normalização). Não devem ir para o texto do consulente.
    auditoria: {
      nomeNormalizado: nome.partes.join(' '),
      partes: nome.partes,
    },
  };

  return congelarProfundo(perfil);
}

module.exports = {
  VERSAO_METODOLOGIA,
  ROTULOS,
  ErroValidacao,
  calcularPerfil,
  congelarProfundo,
};
