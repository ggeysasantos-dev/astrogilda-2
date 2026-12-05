'use strict';
/**
 * ASTROGILDA 2.0 — Módulo 01: Motor de identificação e inteligência numerológica.
 *
 * Uso básico:
 *   const numerologia = require('./src/numerologia');
 *   const perfil = numerologia.calcularPerfil({ nome, dataNascimento: 'DD/MM/AAAA' }, { modalidade: 'amor' });
 *   const contexto = numerologia.montarContextoNumerologico(perfil, { semente: idDaConsulta });
 *   const blocoPrompt = numerologia.INSTRUCOES_IA + '\n' + numerologia.paraPrompt(contexto);
 *
 * Este módulo é independente do sorteio e da interpretação das cartas.
 */

const motor = require('./motor');
const validacao = require('./validacao');
const integracao = require('./integracao');
const privacidade = require('./privacidade');
const modalidades = require('./modalidades');
const banco = require('./banco');
const calculos = require('./calculos');
const arcanos = require('./arcanos');
const tabela = require('./tabela');
const reducao = require('./reducao');
const datas = require('./datas');

module.exports = {
  // principal
  calcularPerfil: motor.calcularPerfil,
  validarConsulente: validacao.validarConsulente,
  montarContextoNumerologico: integracao.montarContextoNumerologico,
  INSTRUCOES_IA: integracao.INSTRUCOES_IA,
  paraPrompt: integracao.paraPrompt,
  auditarTextoIA: integracao.auditarTextoIA,
  removerFrasesDivergentes: integracao.removerFrasesDivergentes,
  consultarSignificado: banco.consultarSignificado,
  ErroValidacao: motor.ErroValidacao,
  VERSAO_METODOLOGIA: motor.VERSAO_METODOLOGIA,
  ROTULOS: motor.ROTULOS,
  MODALIDADES: modalidades.MODALIDADES,
  // privacidade
  privacidade,
  // submódulos (testes e usos avançados)
  _interno: { motor, validacao, integracao, modalidades, banco, calculos, arcanos, tabela, reducao, datas },
};
