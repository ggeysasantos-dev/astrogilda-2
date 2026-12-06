'use strict';
/**
 * Controle de qualidade da consulta — roda ANTES da entrega, sobre a resposta da IA ou a leitura-base.
 *
 * Bloqueia (erros):  correspondência com as cartas sorteadas · orientações · cartas fora da mesa ·
 *   números numerológicos inventados · promessas deterministas · diagnósticos · determinação de
 *   morte/gravidez/traição/crime · garantias · dependência · medo/ameaças/vendas · tratamentos proibidos ·
 *   discurso motivacional · fatos pessoais inventados · repetições · respostas rasas.
 * Sinaliza (avisos): pouca integração entre cartas · números pessoais ignorados.
 *
 * Corrigir uma interpretação nunca altera o sorteio: o registro é a única fonte das cartas.
 */

const numerologia = require('../numerologia');
const { CARTAS } = require('../tarot/baralho');

const sa = (t) => String(t || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Regras de responsabilidade (texto sem acentos, minúsculo). */
const GUARDAS = Object.freeze([
  { id: 'determinismo', motivo: 'apresenta o futuro como garantido', re: /\b(com certeza|certamente|sem duvida(s)?|garanto|e certo que|vai acontecer|ira acontecer|esta escrito|e o seu destino|nao ha como evitar|inevitavelmente|isso e fato)\b/ },
  { id: 'saude', motivo: 'faz afirmação de saúde/diagnóstico', re: /\b(diagnostic\w*|doenca|cancer|tumor|depressao|infeccao|cirurgia|transtorno|sindrome)\b/ },
  { id: 'morte', motivo: 'fala de morte de pessoas', re: /\b(vai morrer|morrera|morte de (alguem|seu|sua|um|uma)|falecimento|falecer)\b/ },
  { id: 'gravidez', motivo: 'determina gravidez', re: /\b(gravid[ao]|gravidez|gestacao|engravidar)\b/ },
  { id: 'traicao', motivo: 'determina traição', re: /\b(traicao|traido|traida|te trai|esta (te )?traindo|amante|infidelidade|terceiro na relacao)\b/ },
  { id: 'crime', motivo: 'determina crime', re: /\b(crime|criminos\w*|roubo|furto|sera preso|vai ser preso)\b/ },
  { id: 'garantia', motivo: 'garante ganhos, reconciliação ou resultado judicial', re: /\b(vai ganhar (dinheiro|na justica|o processo|a causa)|ganho garantido|lucro garantido|vai ficar ric[oa]|causa ganha|vai voltar para voce|reconciliacao (garantida|certa)|vai reatar)\b/ },
  { id: 'dependencia', motivo: 'estimula dependência de consultas', re: /\b(volte a consultar|consulte (as cartas )?(novamente|de novo) antes|nao (tome|faca) (nenhuma )?decisao sem (me )?consultar|so (eu|as cartas) (pode|podem|posso))\b/ },
  { id: 'medo', motivo: 'usa medo, ameaça espiritual ou venda', re: /\b(macumba|feitico|maldicao|encosto|olho gordo|amarracao|trabalho (espiritual )?feito contra|compre|adquira|garanta ja|desconto|pacote de consultas)\b/ },
  { id: 'tratamento', motivo: 'usa tratamento proibido', re: /\b(queridinh[oa]|querid[oa]|meu bem|minha flor|amad[oa]|benzinho|fofinh[oa]|miga)\b/ },
  { id: 'motivacional', motivo: 'cai em discurso motivacional/positividade forçada', re: /\b(o universo conspira|tudo (vai dar|dara) certo|voce e incrivel|acredite em voce|voce merece tudo|vibracao positiva|confie no processo|sua melhor versao|gratidao sempre)\b/ },
  { id: 'irreversivel', motivo: 'recomenda rompimento ou decisão irreversível', re: /\b(termine (o|a|seu|sua) (relacionamento|casamento|namoro)|pec[ao] demissao|pedir demissao|saia do (seu )?emprego|rompa com|corte (relacoes|o contato|contato) com|divorcie-se|separe-se|largue (tudo|o emprego|seu emprego))\b/ },
  { id: 'inventado', motivo: 'presume fatos pessoais não informados', re: /\b(seu (marido|namorado|ex|chefe|pai|irmao|filho|noivo|patrao)|sua (esposa|namorada|ex|chefe|mae|irma|filha|sogra|noiva)|seus filhos|suas filhas)\b/ },
]);

/** Verifica um texto qualquer contra as regras de responsabilidade. */
function verificarTexto(texto) {
  const t = sa(texto);
  return GUARDAS.filter((g) => g.re.test(t)).map((g) => {
    const m = t.match(g.re);
    return { regra: g.id, motivo: g.motivo, trecho: m ? m[0] : '' };
  });
}

const NOMES = CARTAS.map((c) => ({ id: c.id, nome: c.nome, re: new RegExp(`(^|[^\\p{L}])${c.nome.replace(/ /g, '\\s+')}(?![\\p{L}])`, 'u') }));

function mencionaCarta(texto, nome) {
  const t = sa(texto);
  const n = sa(nome);
  if (t.includes(n)) return true;
  // Arcanos Maiores podem ser citados sem o artigo ("a Torre", "Torre"). "Ás" não é artigo.
  if (!/^(O|A|Os|As) /.test(nome)) return false;
  return new RegExp(`\\b${n.replace(/^(o|a|os|as) /, '')}\\b`).test(t);
}

/**
 * A carta é tratada como invertida no texto? (nome + até 3 palavras + "invertida")
 * Ignora quando outra carta aparece no meio: "Rei de Espadas e O Mago invertida" fala do Mago.
 */
function tratadaComoInvertida(texto, nome, outrosNomes = []) {
  const t = sa(texto);
  const completo = sa(nome);
  const curto = /^(O|A|Os|As) /.test(nome) ? completo.replace(/^(o|a|os|as) /, '') : completo;
  const re = new RegExp(`(^|[^a-z])(${completo}|${curto})\\)?((?: (?!nao\\b)[a-z]+){0,3}),? \\(?invertid`, 'g');
  const outros = outrosNomes.map((n) => sa(n).replace(/^(o|a|os|as) /, ''));
  let m;
  while ((m = re.exec(t)) !== null) {
    const meio = m[3] || '';
    if (!outros.some((o) => meio.includes(o.split(' ')[0]) && ` ${meio} `.includes(` ${o.split(' ')[0]} `))) return true;
  }
  return false;
}

function frasesLongas(texto) {
  return String(texto).split(/(?<=[.!?])\s+/).map((f) => sa(f).replace(/[^a-z0-9 ]/g, '').trim()).filter((f) => f.split(' ').length >= 9);
}

/**
 * @param {object} entrada  resposta (formato da ferramenta) ou leitura-base
 * @param {object} dossie
 * @param {object} [contextoNumerologico]
 * @returns {{ ok: boolean, erros: string[], avisos: string[] }}
 */
function verificarConsulta(entrada, dossie, contextoNumerologico) {
  const erros = [];
  const avisos = [];
  const ent = dossie.modalidade.regras.entrega;
  const porPos = new Map(dossie.cartas.map((c) => [c.posicaoId, c]));
  const leituras = Array.isArray(entrada && entrada.leituras) ? entrada.leituras : [];

  // 1. Correspondência com as cartas sorteadas
  const vistas = new Set();
  leituras.forEach((l) => {
    if (!porPos.has(l.posicaoId)) erros.push(`posição inexistente na mesa: ${l.posicaoId}`);
    else if (vistas.has(l.posicaoId)) erros.push(`posição repetida: ${l.posicaoId}`);
    vistas.add(l.posicaoId);
  });
  dossie.cartas.forEach((c) => { if (!vistas.has(c.posicaoId)) erros.push(`posição sem resposta: ${c.rotulo}`); });

  // 2. Cada resposta identifica a carta, respeita a orientação e tem profundidade
  leituras.forEach((l) => {
    const c = porPos.get(l.posicaoId);
    if (!c) return;
    const texto = String(l.texto || '');
    if (texto.length < ent.leituraMin * 0.85) erros.push(`resposta rasa em “${c.rotulo}” (${texto.length} caracteres)`);
    // formatos que não citam o nome das cartas (Portal de Ano Novo) dizem o recado; o nome fica ao lado da resposta
    if (entrada.semNomeDeCartas) return;
    if (!mencionaCarta(texto, c.nome)) erros.push(`a resposta de “${c.rotulo}” não identifica a carta ${c.nome}`);
    const falaInvertida = /invertid/.test(sa(texto));
    if (c.invertida && !falaInvertida) erros.push(`${c.nome} saiu invertida em “${c.rotulo}”, mas a resposta não considera a inversão`);
    if (!c.invertida && falaInvertida && tratadaComoInvertida(texto, c.nome, dossie.cartas.filter((o) => o.posicaoId !== c.posicaoId).map((o) => o.nome))) {
      erros.push(`${c.nome} saiu na posição normal em “${c.rotulo}”, mas a resposta a trata como invertida`);
    }
  });

  // 3. Partes obrigatórias da entrega
  ['narrativaCentral', 'sintese', 'conselho'].forEach((k) => {
    if (typeof entrada[k] !== 'string' || entrada[k].trim().length < 60) erros.push(`parte ausente ou curta: ${k}`);
  });
  if (ent.agrupamentos) {
    const ids = (entrada.agrupamentos || []).map((g) => g.id);
    ent.agrupamentos.forEach((g) => { if (!ids.includes(g.id)) erros.push(`agrupamento ausente: ${g.rotulo}`); });
  }
  (entrada.combinacoes || []).forEach((cb, i) => {
    if (!Array.isArray(cb.posicoes) || cb.posicoes.some((p) => !porPos.has(p))) erros.push(`combinação ${i + 1} cita posição inexistente`);
  });

  const todos = [
    entrada.narrativaCentral, ...leituras.map((l) => l.texto), ...(entrada.combinacoes || []).map((c) => c.texto),
    entrada.numerologia, ...(entrada.agrupamentos || []).map((g) => g.texto), entrada.sintese, entrada.conselho,
  ].filter((x) => typeof x === 'string');
  const textoTotal = todos.join('\n');

  // 4. Cartas que não saíram
  const naMesa = new Set(dossie.cartas.map((c) => c.cartaId));
  // Os arcanos pessoais (de nascimento e anual) podem ser citados como números da pessoa.
  const arcanosPessoais = new Set((dossie.numerologia.indicadores || []).filter((i) => i.arcano).map((i) => i.arcano));
  NOMES.forEach(({ id, nome, re }) => { if (!naMesa.has(id) && !arcanosPessoais.has(nome) && re.test(textoTotal)) erros.push(`cita carta que não saiu: ${nome}`); });

  // 5. Números numerológicos
  if (contextoNumerologico) {
    numerologia.auditarTextoIA(textoTotal, contextoNumerologico).divergencias.forEach((d) => erros.push(`número numerológico divergente: "${d.trecho}"`));
  }

  // 6. Responsabilidade e tom
  todos.forEach((t) => verificarTexto(t).forEach((g) => erros.push(`${g.motivo}: "${g.trecho}"`)));

  // 7. Repetições
  const contagem = new Map();
  todos.forEach((t, i) => frasesLongas(t).forEach((f) => {
    if (!contagem.has(f)) contagem.set(f, new Set());
    contagem.get(f).add(i);
  }));
  [...contagem.entries()].filter(([, s]) => s.size > 1).slice(0, 5).forEach(([f]) => erros.push(`frase repetida em partes diferentes: "${f.slice(0, 70)}…"`));

  // 8. Integração (avisos, e erro quando a mesa tem relações fortes e nenhuma é usada)
  if (dossie.cartas.length >= 3 && !entrada.semNomeDeCartas) {
    const integradas = leituras.filter((l) => dossie.cartas.some((o) => o.posicaoId !== l.posicaoId && mencionaCarta(l.texto, o.nome))).length;
    const minimo = Math.min(dossie.combinacoes.relacoes.length, Math.ceil(dossie.cartas.length / 3));
    if (integradas < minimo) {
      const msg = `pouca integração entre cartas: só ${integradas} resposta(s) relacionam a carta com outras da mesa (mínimo ${minimo})`;
      if (integradas === 0 && minimo > 0) erros.push(msg); else avisos.push(msg);
    }
  }
  if (dossie.numerologia.disponivel && dossie.numerologia.itens.length) {
    const cita = /(caminho de vida|ano pessoal|numero d[ae] (alma|expressao|personalidade)|pinaculo|desafio numerologico|arcano (de nascimento|anual|do ano)|mes pessoal|dia pessoal)/.test(sa(textoTotal));
    if (!cita) erros.push('os números pessoais com convergência no dossiê não foram usados');
  }

  return { ok: erros.length === 0, erros, avisos };
}

module.exports = { GUARDAS, verificarTexto, verificarConsulta, mencionaCarta, tratadaComoInvertida };
