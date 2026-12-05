'use strict';
/**
 * Módulo 06 — Serviço: prepara, guarda e entrega os banhos de uma consulta.
 *
 * - A seleção é feita UMA vez por consulta e guardada (dados/banhos/<tiragemId>.json, nunca sobrescrito).
 *   O relatório (Módulo 05) só lê o que foi guardado: o gerador de PDF não altera receitas.
 * - As restrições informadas (alergias, gestação, pele) são usadas na seleção e NÃO são gravadas:
 *   guarda-se apenas quantas receitas foram excluídas e se foi preciso usar a versão sem contato com a pele.
 * - Em modo de teste (ASTROGILDA_PORTAL_TESTE=1) receitas ainda não aprovadas podem ser usadas;
 *   o resultado fica marcado como provisório, em pasta separada, e pode ser refeito.
 */

const fs = require('fs');
const path = require('path');
const numerologia = require('../numerologia');
const registro = require('../tarot/registro');
const { selecionarBanhos } = require('./motor');
const { verificarBanhos } = require('./qualidade');

function erro(mensagem, status, detalhes) {
  const e = new Error(mensagem);
  e.status = status;
  if (detalhes) e.detalhes = detalhes;
  return e;
}
const modoTeste = () => ['1', 'true', 'sim', 'on'].includes(String(process.env.ASTROGILDA_PORTAL_TESTE || '').toLowerCase());

function pasta(teste) {
  const p = path.join(registro.pastaBase(), teste ? 'banhos-teste' : 'banhos');
  fs.mkdirSync(p, { recursive: true });
  return p;
}
const ID = /^[A-Za-z0-9_-]{8,80}$/;
function arquivo(tiragemId, teste) {
  if (!ID.test(String(tiragemId || ''))) throw erro('Consulta inválida.', 400);
  return path.join(pasta(teste), `${tiragemId}.json`);
}

/** Banhos já preparados (o definitivo tem prioridade sobre o de teste). */
function carregar(tiragemId) {
  for (const teste of [false, true]) {
    const a = arquivo(tiragemId, teste);
    if (fs.existsSync(a)) return JSON.parse(fs.readFileSync(a, 'utf8'));
  }
  return null;
}

function idade(dataNascimento, ref) {
  const [d, m, a] = String(dataNascimento).split('/').map(Number);
  let i = ref.getFullYear() - a;
  if (ref.getMonth() + 1 < m || (ref.getMonth() + 1 === m && ref.getDate() < d)) i -= 1;
  return i;
}

/**
 * @param {{ tiragemId, nome, dataNascimento, restricoes? }} p
 */
function preparar(p) {
  const tiragem = registro.carregarTiragem(p.tiragemId);
  if (!tiragem) throw erro('Consulta não encontrada.', 404);
  const interpretacao = registro.carregarInterpretacao(p.tiragemId);
  if (!interpretacao) throw erro('A leitura desta consulta ainda não foi feita.', 409);
  if (interpretacao.formato !== 'portal-ano-novo') throw erro('Os banhos personalizados fazem parte do Portal de Ano Novo.', 400);

  const definitivo = arquivo(p.tiragemId, false);
  if (fs.existsSync(definitivo)) return { banhos: JSON.parse(fs.readFileSync(definitivo, 'utf8')), novo: false };

  // dados do consulente: precisam ser os desta consulta
  const v = numerologia.validarConsulente({ nome: p.nome, dataNascimento: p.dataNascimento });
  if (!v.ok) throw erro(v.erros.map((x) => x.mensagem).join(' '), 422);
  const perfil = numerologia.calcularPerfil({ nome: p.nome, dataNascimento: p.dataNascimento }, { modalidade: tiragem.modalidade, agora: new Date(tiragem.criadoEm) });
  const nd = interpretacao.numerologiaDados || {};
  const I = perfil.indicadores;
  const novo = (I.anoPessoalPeriodo || I.anoPessoalSeguinte).valor;
  if (I.caminhoDeVida.valor !== nd.caminhoDeVida || I.expressao.valor !== nd.expressao || I.alma.valor !== nd.alma || novo !== nd.novoAnoPessoal
    || (I.anoPessoalEncerramento && I.anoPessoalEncerramento.valor !== nd.anoPessoalQueSeEncerra)) {
    throw erro('O nome ou a data de nascimento não conferem com esta consulta.', 422);
  }

  const teste = modoTeste();
  const resultado = selecionarBanhos({
    tiragem, interpretacao, perfil, restricoes: p.restricoes,
    permitirNaoAprovadas: teste, menorDeIdade: idade(p.dataNascimento, new Date(tiragem.criadoEm)) < 18,
  });
  const problemas = verificarBanhos(resultado, { tiragem, interpretacao, exigirAprovacao: !teste });
  if (problemas.length) throw erro('Os banhos não passaram no controle de qualidade.', 500, problemas);

  const final = { tiragemId: tiragem.id, criadoEm: new Date().toISOString(), ...resultado };
  const conteudo = JSON.stringify(final, null, 1);
  if (resultado.provisorio || teste) {
    fs.writeFileSync(arquivo(tiragem.id, true), conteudo); // teste: pode ser refeito
    return { banhos: final, novo: true };
  }
  try {
    fs.writeFileSync(definitivo, conteudo, { flag: 'wx' });
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    return { banhos: JSON.parse(fs.readFileSync(definitivo, 'utf8')), novo: false };
  }
  return { banhos: final, novo: true };
}

/** Explicação interna: por que estes banhos foram escolhidos para esta consulta. */
function explicar(tiragemId) {
  const b = carregar(tiragemId);
  if (!b) return null;
  return { tiragemId, criadoEm: b.criadoEm, provisorio: b.provisorio, versaoMotor: b.versaoMotor, motivos: b.motivos, limpeza: b.limpeza.receita, prosperidade: b.prosperidade.receita };
}

/** Versão para a tela e para o relatório (sem os motivos internos). */
function paraCliente(b) {
  if (!b) return null;
  const { motivos, ...resto } = b;
  return resto;
}

function apagar(tiragemId) {
  let n = 0;
  [false, true].forEach((t) => { const a = arquivo(tiragemId, t); if (fs.existsSync(a)) { fs.unlinkSync(a); n += 1; } });
  return n;
}

module.exports = { preparar, carregar, explicar, paraCliente, apagar };
