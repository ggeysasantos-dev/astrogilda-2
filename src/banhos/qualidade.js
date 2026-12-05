'use strict';
/**
 * Módulo 06 — Controle de qualidade dos banhos (seção 12).
 * Confere: receita validada, fundamentação individual, ingredientes e quantidades iguais aos da
 * receita, preparo completo, cuidados presentes, mentalização ligada à consulta e ausência de promessas.
 */

const { RECEITAS } = require('./receitas');
const { INGREDIENTES } = require('./ingredientes');
const catalogo = require('./catalogo');
const { mencionaCarta } = require('../alquimia/qualidade');
const S = require('../alquimia/simbologia');
const { obterCarta } = require('../tarot/baralho');

const sa = (t) => String(t || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const PROMESSAS = /\b(garant\w*|com certeza|certamente (vai|ira)|vai (atrair|trazer|curar|proteger)|atrai dinheiro|cura\b|curar|protecao espiritual garantida|resultado (certo|garantido)|infalivel|100%)/;

function verificarBanho(b, rotulo, { tiragem, interpretacao, exigirAprovacao }) {
  const e = [];
  const cartas = tiragem.cartas;
  const just = String(b.justificativa || '');
  const ment = String(b.mentalizacao || '');
  if (!b.titulo || b.titulo.length < 8) e.push(`${rotulo}: sem nome personalizado`);
  // fundamentação individual: cartas pelo nome + um número pessoal
  const citadas = cartas.filter((c) => mencionaCarta(just, c.nome)).length;
  if (citadas < 2) e.push(`${rotulo}: a justificativa não cita as cartas da consulta`);
  if (!/(ano pessoal|expressao|alma|caminho de vida|desafio|personalidade)/.test(sa(just))) e.push(`${rotulo}: a justificativa não traz a numerologia`);
  if (!/^(enquanto|com esta|eu)\b/i.test(ment) || !/\beu\b/i.test(ment)) e.push(`${rotulo}: a mentalização precisa estar em primeira pessoa`);
  const ligada = cartas.some((c) => mencionaCarta(ment, c.nome) || sa(ment).includes(sa(S.essencia(obterCarta(c.cartaId)))));
  if (!ligada) e.push(`${rotulo}: a mentalização não se relaciona com a consulta`);
  if (interpretacao.afirmacao && sa(ment) === sa(interpretacao.afirmacao)) e.push(`${rotulo}: a mentalização repete a afirmação geral`);
  if (!Array.isArray(b.cuidados) || b.cuidados.length < 3) e.push(`${rotulo}: cuidados e contraindicações ausentes`);
  if (!b.momento || !/sugest/.test(sa(b.momento))) e.push(`${rotulo}: o momento recomendado precisa ser apresentado como sugestão`);
  [b.titulo, just, ment, b.momento, ...(b.uso || []), ...(b.preparo || [])].forEach((t) => {
    const m = PROMESSAS.exec(sa(t));
    if (m && !/nao (garante|e tratamento)/.test(sa(t))) e.push(`${rotulo}: promessa de resultado ("${m[0]}")`);
  });

  if (b.tipo === 'alternativa-simbolica') {
    if ((b.uso || []).some((u) => /despeje.*(corpo|pescoco)|na pele/.test(sa(u)) && !/nao e preciso|sem contato|nenhum contato/.test(sa(u)))) e.push(`${rotulo}: a alternativa simbólica não pode envolver aplicação na pele`);
    return e;
  }

  // receita validada e reproduzida fielmente
  const rec = RECEITAS[b.receita && b.receita.id];
  if (!rec) return [...e, `${rotulo}: receita inexistente no catálogo`];
  const st = catalogo.status(rec.id);
  if (exigirAprovacao && st !== 'aprovada') e.push(`${rotulo}: a receita ${rec.id} não está aprovada (${st})`);
  if (b.receita.assinatura !== catalogo.assinatura(rec)) e.push(`${rotulo}: a receita foi alterada em relação ao catálogo`);
  const ids = (b.ingredientes || []).map((i) => i.id);
  if (ids.join('|') !== rec.ingredientes.map((i) => i.id).join('|')) e.push(`${rotulo}: os ingredientes não correspondem à receita`);
  (b.ingredientes || []).forEach((i) => {
    const r = rec.ingredientes.find((x) => x.id === i.id);
    if (r && r.quantidade !== i.quantidade) e.push(`${rotulo}: quantidade de ${i.nome} diferente da receita`);
    const ing = INGREDIENTES[i.id];
    if (r && ing && (r.valor < ing.quantidades.min || r.valor > ing.quantidades.max)) e.push(`${rotulo}: quantidade de ${i.nome} fora do limite validado`);
    if (!i.significado) e.push(`${rotulo}: ${i.nome} sem significado simbólico`);
  });
  if (JSON.stringify(b.preparo) !== JSON.stringify(rec.preparo)) e.push(`${rotulo}: o preparo não reproduz a receita validada`);
  const prep = sa((b.preparo || []).join(' '));
  [['litro', 'quantidade de água'], ['ferv', 'aquecimento'], ['primeiro|acrescente', 'ordem de inclusão'], ['minutos', 'tempo de infusão'], ['coe', 'coar'], ['morna|amornar', 'temperatura']].forEach(([re, nome]) => {
    if (!new RegExp(re).test(prep)) e.push(`${rotulo}: o preparo não informa ${nome}`);
  });
  const uso = sa((b.uso || []).join(' '));
  [['banho habitual', 'quando fazer o banho habitual'], ['pescoco para baixo', 'como usar'], ['olhos', 'regiões a evitar'], ['enxag', 'orientação de enxágue'], ['seque', 'cuidados após o uso']].forEach(([re, nome]) => {
    if (!new RegExp(re).test(uso)) e.push(`${rotulo}: o modo de utilização não informa ${nome}`);
  });
  if (!(b.cuidados || []).some((c) => /ingerir/.test(sa(c)))) e.push(`${rotulo}: falta o aviso de não ingerir`);
  return e;
}

function verificarBanhos(resultado, contexto) {
  return [
    ...verificarBanho(resultado.limpeza, 'Banho de limpeza', contexto),
    ...verificarBanho(resultado.prosperidade, 'Banho de prosperidade', contexto),
    ...(resultado.limpeza.receita.id === resultado.prosperidade.receita.id ? ['os dois banhos não podem usar a mesma receita'] : []),
  ];
}

module.exports = { verificarBanhos, verificarBanho, PROMESSAS };
