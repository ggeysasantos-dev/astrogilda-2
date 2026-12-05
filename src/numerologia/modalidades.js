'use strict';
/**
 * Mapa de modalidades de consulta de tarô → período de referência e indicadores pertinentes.
 *
 * Para criar uma modalidade nova, acrescente uma entrada aqui. Nada mais precisa mudar:
 * o motor calcula tudo e o integrador filtra o que essa modalidade usa.
 *
 * periodo.tipo:
 *   'dia' → a data da consulta (deslocamentoDias opcional)
 *   'mes' → o mês da consulta (deslocamentoMeses opcional)
 *   'ano' → o ano civil da consulta (deslocamentoAnos opcional), janeiro a dezembro
 *
 * campos: quais campos do banco de inteligência interessam a essa modalidade.
 */

const CAMPOS_TODOS = Object.freeze([
  'caracteristicas', 'potencialidades', 'talentos', 'motivacoes', 'luz', 'sombra', 'desafios',
  'aprendizados', 'relacionamentos', 'carreira', 'dinheiro', 'desenvolvimentoPessoal',
  'cicloEncerramento', 'cicloTransformacao', 'cicloRecomeco',
]);

const MODALIDADES = Object.freeze({
  'tarot-online': {
    rotulo: 'Tarô Online (leitura geral)',
    periodo: { tipo: 'ano', deslocamentoAnos: 0 },
    indicadores: ['caminhoDeVida', 'expressao', 'alma', 'anoPessoalPeriodo', 'mesPessoal', 'arcanoNascimento', 'arcanoAnual', 'pinaculos', 'desafios'],
    campos: ['caracteristicas', 'motivacoes', 'luz', 'sombra', 'desafios', 'aprendizados', 'desenvolvimentoPessoal'],
  },
  'tarot-do-dia': {
    rotulo: 'Tarô do Dia',
    periodo: { tipo: 'dia' },
    indicadores: ['diaPessoal', 'mesPessoal', 'anoPessoalPeriodo', 'caminhoDeVida'],
    campos: ['luz', 'sombra', 'desafios', 'desenvolvimentoPessoal'],
  },
  amor: {
    rotulo: 'Tarô do Amor',
    periodo: { tipo: 'ano', deslocamentoAnos: 0 },
    indicadores: ['alma', 'personalidade', 'caminhoDeVida', 'anoPessoalPeriodo', 'mesPessoal', 'arcanoAnual'],
    campos: ['motivacoes', 'relacionamentos', 'luz', 'sombra', 'aprendizados'],
  },
  carreira: {
    rotulo: 'Tarô da Carreira',
    periodo: { tipo: 'ano', deslocamentoAnos: 0 },
    indicadores: ['expressao', 'caminhoDeVida', 'maturidade', 'pinaculos', 'anoPessoalPeriodo', 'mesPessoal', 'paixoesOcultas'],
    campos: ['talentos', 'potencialidades', 'carreira', 'desafios', 'sombra'],
  },
  dinheiro: {
    rotulo: 'Tarô da Prosperidade',
    periodo: { tipo: 'ano', deslocamentoAnos: 0 },
    indicadores: ['expressao', 'caminhoDeVida', 'anoPessoalPeriodo', 'mesPessoal', 'desafios', 'licoesCarmicas'],
    campos: ['dinheiro', 'talentos', 'sombra', 'aprendizados'],
  },
  'previsao-mensal': {
    rotulo: 'Previsão do Mês',
    periodo: { tipo: 'mes', deslocamentoMeses: 0 },
    indicadores: ['mesPessoal', 'anoPessoalPeriodo', 'caminhoDeVida', 'arcanoAnual'],
    campos: ['luz', 'sombra', 'desafios', 'relacionamentos', 'carreira', 'dinheiro'],
  },
  'previsao-anual': {
    rotulo: 'Previsão do Ano',
    periodo: { tipo: 'ano', deslocamentoAnos: 0 },
    indicadores: ['anoPessoalAnterior', 'anoPessoalPeriodo', 'anoPessoalSeguinte', 'anoUniversal', 'arcanoAnual', 'pinaculos', 'desafios', 'caminhoDeVida'],
    campos: ['relacionamentos', 'carreira', 'dinheiro', 'desenvolvimentoPessoal', 'cicloEncerramento', 'cicloTransformacao', 'cicloRecomeco'],
  },
  'proximo-ano': {
    rotulo: 'Previsão para o Próximo Ano',
    periodo: { tipo: 'ano', deslocamentoAnos: 1 },
    indicadores: ['anoPessoalAtual', 'anoPessoalPeriodo', 'anoUniversal', 'arcanoAnual', 'pinaculos', 'caminhoDeVida'],
    campos: ['relacionamentos', 'carreira', 'dinheiro', 'desenvolvimentoPessoal', 'cicloEncerramento', 'cicloTransformacao', 'cicloRecomeco'],
  },
  'portal-ano-novo': {
    rotulo: 'Portal de Ano Novo',
    // "virada": de julho em diante o período é a passagem do ano atual para o seguinte;
    // de janeiro a junho, a passagem do ano anterior para o atual. Atualiza-se sozinho todo ano.
    periodo: { tipo: 'virada', mesDeCorte: 7 },
    indicadores: ['caminhoDeVida', 'expressao', 'alma', 'desafios', 'anoPessoalEncerramento', 'anoPessoalPeriodo', 'arcanoAnual', 'anoUniversal'],
    campos: ['aprendizados', 'motivacoes', 'talentos', 'desafios', 'cicloEncerramento', 'cicloRecomeco', 'cicloTransformacao', 'desenvolvimentoPessoal'],
  },
  'autoconhecimento': {
    rotulo: 'Tarô do Autoconhecimento',
    periodo: { tipo: 'ano', deslocamentoAnos: 0 },
    indicadores: ['caminhoDeVida', 'expressao', 'alma', 'personalidade', 'nascimento', 'maturidade', 'licoesCarmicas', 'paixoesOcultas', 'arcanoNascimento'],
    campos: CAMPOS_TODOS,
  },
});

const MODALIDADE_PADRAO = 'tarot-online';

function obterModalidade(id) {
  return MODALIDADES[id] || null;
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/**
 * Resolve o período concreto de referência para a modalidade, a partir da data da consulta.
 * @returns {{ tipo, ano, mes, dia, descricao }}
 */
function resolverPeriodo(modalidadeId, dataConsulta) {
  const mod = obterModalidade(modalidadeId) || obterModalidade(MODALIDADE_PADRAO);
  const p = mod.periodo;
  if (p.tipo === 'dia') {
    const base = new Date(Date.UTC(dataConsulta.ano, dataConsulta.mes - 1, dataConsulta.dia + (p.deslocamentoDias || 0)));
    const d = { ano: base.getUTCFullYear(), mes: base.getUTCMonth() + 1, dia: base.getUTCDate() };
    return { tipo: 'dia', ...d, descricao: `${String(d.dia).padStart(2, '0')}/${String(d.mes).padStart(2, '0')}/${d.ano}` };
  }
  if (p.tipo === 'mes') {
    const total = dataConsulta.ano * 12 + (dataConsulta.mes - 1) + (p.deslocamentoMeses || 0);
    const ano = Math.floor(total / 12);
    const mes = (total % 12) + 1;
    return { tipo: 'mes', ano, mes, dia: null, descricao: `${MESES[mes - 1]} de ${ano}` };
  }
  if (p.tipo === 'virada') {
    const anoNovo = dataConsulta.mes >= (p.mesDeCorte || 7) ? dataConsulta.ano + 1 : dataConsulta.ano;
    return { tipo: 'virada', ano: anoNovo, anoQueEncerra: anoNovo - 1, mes: 1, dia: null, descricao: `virada de ${anoNovo - 1} para ${anoNovo}` };
  }
  const ano = dataConsulta.ano + (p.deslocamentoAnos || 0);
  // Para o ano corrente o mês de referência é o da consulta; para outro ano, janeiro (início do ciclo).
  const mes = ano === dataConsulta.ano ? dataConsulta.mes : 1;
  return { tipo: 'ano', ano, mes, dia: null, descricao: `janeiro a dezembro de ${ano}` };
}

module.exports = {
  CAMPOS_TODOS,
  MODALIDADES,
  MODALIDADE_PADRAO,
  MESES,
  obterModalidade,
  resolverPeriodo,
};
