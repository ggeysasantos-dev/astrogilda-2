'use strict';
/**
 * Integração com o motor interpretativo do tarô.
 *
 * Fluxo recomendado:
 *   1. perfil   = calcularPerfil({ nome, dataNascimento }, { modalidade })
 *   2. contexto = montarContextoNumerologico(perfil, { semente: idDaConsulta })
 *   3. sorteio das cartas — SEM usar nada do perfil (ver regra abaixo)
 *   4. prompt da IA recebe INSTRUCOES_IA + paraPrompt(contexto) + cartas sorteadas
 *   5. auditarTextoIA(textoGerado, contexto) — se houver divergência, regenerar
 *
 * REGRA: a semente de variação de texto é o ID da consulta, nunca nome ou data de nascimento.
 * O perfil numerológico não é passado ao sorteio das cartas em nenhuma hipótese.
 */

const crypto = require('crypto');
const { consultarSignificado, CAMPOS } = require('./banco');
const { obterModalidade, MODALIDADE_PADRAO } = require('./modalidades');
const { congelarProfundo } = require('./motor');
const { NOMES_ARCANOS } = require('./arcanos');

/**
 * Hash FNV-1a 32 bits + mistura final (fmix32 do MurmurHash3).
 * A mistura final é necessária: sem ela, os bits baixos do FNV variam pouco e a escolha
 * entre 2 variantes ficaria quase sempre igual para sementes parecidas.
 */
function hash32(texto) {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i += 1) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

/** Escolhe uma variante de forma determinística a partir da semente (id da consulta). */
function escolherVariante(variantes, semente, chave) {
  if (!Array.isArray(variantes) || variantes.length === 0) return null;
  if (variantes.length === 1) return variantes[0];
  return variantes[hash32(`${semente}|${chave}`) % variantes.length];
}

function resumoArcano(a) {
  return a ? { numero: a.numero, nome: a.nome } : null;
}

/** Extrai só os dados numéricos oficiais de um indicador (o que a IA pode citar). */
function dadosOficiais(chave, ind) {
  switch (chave) {
    case 'licoesCarmicas':
      return { valores: [...ind.valores] };
    case 'paixoesOcultas':
      return { valores: [...ind.valores], ocorrencias: ind.ocorrencias };
    case 'pinaculos':
      return {
        atual: { ordem: ind.atual.ordem, valor: ind.atual.valor, idadeInicio: ind.atual.idadeInicio, idadeFim: ind.atual.idadeFim },
        todos: ind.lista.map((p) => ({ ordem: p.ordem, valor: p.valor, idadeInicio: p.idadeInicio, idadeFim: p.idadeFim })),
        arcano: resumoArcano(ind.atual.arcano),
      };
    case 'desafios':
      return {
        atual: { ordem: ind.atual.ordem, valor: ind.atual.valor },
        principal: { valor: ind.principal.valor },
        todos: ind.lista.map((d) => ({ ordem: d.ordem, valor: d.valor })),
      };
    case 'arcanoNascimento':
    case 'arcanoAnual':
      return { arcano: { numero: ind.numero, nome: ind.nome }, ...(ind.ano ? { ano: ind.ano } : {}) };
    default: {
      const out = { valor: ind.valor };
      if (ind.mestre) out.numeroMestre = true;
      if (ind.vibracaoMestre) out.vibracaoMestre = ind.vibracaoMestre;
      if (ind.ano) out.ano = ind.ano;
      if (ind.mes) out.mes = ind.mes;
      if (ind.arcano) out.arcano = resumoArcano(ind.arcano);
      return out;
    }
  }
}

/**
 * Monta o contexto numerológico pertinente à modalidade, pronto para o motor interpretativo.
 * @param {object} perfil  saída de calcularPerfil()
 * @param {{ semente?: string, modalidade?: string, campos?: string[], indicadores?: string[] }} [opcoes]
 */
function montarContextoNumerologico(perfil, opcoes = {}) {
  const modalidadeId = opcoes.modalidade || perfil.consulta.modalidade || MODALIDADE_PADRAO;
  const mod = obterModalidade(modalidadeId) || obterModalidade(MODALIDADE_PADRAO);
  const semente = String(opcoes.semente || crypto.randomUUID());
  const chaves = opcoes.indicadores || mod.indicadores;
  const campos = (opcoes.campos || mod.campos).filter((c) => CAMPOS.includes(c));

  const indicadores = chaves.map((chave) => {
    const ind = perfil.indicadores[chave];
    if (!ind) throw new Error(`Indicador não calculado: ${chave}`);
    const sig = consultarSignificado(chave, ind);
    const significado = {};
    campos.forEach((c) => {
      const texto = escolherVariante(sig.campos[c], semente, `${chave}.${c}`);
      if (texto) significado[c] = texto;
    });
    const extras = {};
    if (sig.extras.tema) extras.tema = escolherVariante(sig.extras.tema, semente, `${chave}.tema`);
    if (sig.extras.conselho) extras.conselho = escolherVariante(sig.extras.conselho, semente, `${chave}.conselho`);
    if (sig.extras.tipoDeCiclo) extras.tipoDeCiclo = sig.extras.tipoDeCiclo;
    if (sig.extras.vibracaoMestre && sig.extras.vibracaoMestre.length) extras.vibracaoMestre = escolherVariante(sig.extras.vibracaoMestre, semente, `${chave}.mestre`);
    if (sig.extras.numero) extras.arquetipo = sig.extras.numero.arquetipo;
    if (sig.extras.anual && chave === 'arcanoAnual') extras.temaDoAno = escolherVariante(sig.extras.anual, semente, `${chave}.anual`);
    if (sig.extras.essencia && chave === 'arcanoNascimento') extras.essencia = escolherVariante(sig.extras.essencia, semente, `${chave}.essencia`);
    if (sig.extras.palavrasChave) extras.palavrasChave = [...sig.extras.palavrasChave];
    if (sig.extras.licoes) extras.licoes = sig.extras.licoes.map((l) => ({ numero: l.numero, licao: escolherVariante(l.licao, semente, `licao.${l.numero}`) }));
    if (sig.extras.atual && chave === 'desafios') extras.desafioAtual = escolherVariante(sig.extras.atual.desafio, semente, 'desafio.atual');

    return {
      chave,
      rotulo: perfil.rotulos[chave],
      dados: dadosOficiais(chave, ind),
      lente: sig.lente,
      significado,
      extras,
    };
  });

  return congelarProfundo({
    versaoMetodologia: perfil.meta.versaoMetodologia,
    modalidade: { id: modalidadeId, rotulo: mod.rotulo },
    periodo: { ...perfil.consulta.periodo },
    dataConsulta: perfil.consulta.data,
    primeiroNome: perfil.consulente.nomeApresentacao.split(' ')[0],
    semente,
    indicadores,
  });
}

/** Texto fixo para o system prompt do motor interpretativo. */
const INSTRUCOES_IA = [
  'CAMADA NUMEROLÓGICA (somente leitura):',
  '- Os números e arcanos do bloco NUMEROLOGIA foram calculados por código e são oficiais. Nunca recalcule, estime, arredonde ou invente outros números numerológicos.',
  '- Cite apenas números presentes no bloco. Se um indicador não estiver no bloco, não o mencione.',
  '- A numerologia é uma camada de contexto que enriquece a leitura das cartas sorteadas; as cartas continuam sendo o centro da consulta.',
  '- Não é necessário citar todos os números. Use os que dialogam com as cartas e com a pergunta.',
  '- Fale em linguagem simbólica e de tendência ("pode", "tende a", "convida a"). Nunca apresente a numerologia como fato comprovado sobre a personalidade, a saúde, o futuro ou a vida da pessoa.',
  '- Os textos de "significado" são material de apoio: reescreva com suas palavras, com o tom de uma amiga experiente e acolhedora, sem copiar frases inteiras.',
  '- Não peça nem deduza profissão, estado civil, renda ou acontecimentos pessoais.',
].join('\n');

/** Serializa o contexto para o prompt (JSON compacto, rotulado como somente leitura). */
function paraPrompt(contexto) {
  const { semente, ...semSemente } = contexto;
  return `<NUMEROLOGIA somente_leitura="true">\n${JSON.stringify(semSemente)}\n</NUMEROLOGIA>`;
}

// ---------------------------------------------------------------------------
// Auditoria da saída da IA
// ---------------------------------------------------------------------------

const NUMEROS_POR_EXTENSO = {
  dois: 2, duas: 2, 'três': 3, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9,
  zero: 0, onze: 11, 'vinte e dois': 22, 'trinta e três': 33, 'trinta e tres': 33,
};
// "um"/"uma" ficam de fora de propósito: "ano pessoal é um momento..." não é um número.

const PADROES = [
  { indicadores: ['caminhoDeVida'], regex: 'caminho de vida' },
  { indicadores: ['expressao'], regex: 'n[úu]mero de express[ãa]o|n[úu]mero do destino' },
  { indicadores: ['alma'], regex: 'n[úu]mero da alma|n[úu]mero da motiva[çc][ãa]o' },
  { indicadores: ['personalidade'], regex: 'n[úu]mero (?:da|de) personalidade' },
  { indicadores: ['nascimento'], regex: 'n[úu]mero de nascimento' },
  { indicadores: ['maturidade'], regex: 'n[úu]mero de maturidade' },
  { indicadores: ['anoPessoalAnterior', 'anoPessoalAtual', 'anoPessoalSeguinte', 'anoPessoalPeriodo', 'anoPessoalEncerramento'], regex: 'ano pessoal' },
  { indicadores: ['mesPessoal'], regex: 'm[êe]s pessoal' },
  { indicadores: ['diaPessoal'], regex: 'dia pessoal' },
  { indicadores: ['anoUniversal'], regex: 'ano universal' },
  { indicadores: ['pinaculos'], regex: 'pin[áa]culo' },
  { indicadores: ['desafios'], regex: 'desafio (?:numerol[óo]gico|principal|atual)' },
];

function valoresPermitidos(contexto, chaves) {
  const permitidos = new Set();
  let algumPresente = false;
  contexto.indicadores.forEach((ind) => {
    if (!chaves.includes(ind.chave)) return;
    algumPresente = true;
    const d = ind.dados;
    if (typeof d.valor === 'number') permitidos.add(d.valor);
    if (d.vibracaoMestre) permitidos.add(d.vibracaoMestre);
    if (d.atual) permitidos.add(d.atual.valor);
    if (d.principal) permitidos.add(d.principal.valor);
    if (d.todos) d.todos.forEach((x) => permitidos.add(x.valor));
  });
  return { permitidos, algumPresente };
}

const TOKEN_NUMERO = `(\\d{1,2}|${Object.keys(NUMEROS_POR_EXTENSO).sort((a, b) => b.length - a.length).join('|')})`;

/**
 * Procura números numerológicos citados no texto da IA e compara com os oficiais.
 * @returns {{ ok: boolean, divergencias: Array<{ trecho, indicadores, citado, permitidos, motivo }> }}
 */
function auditarTextoIA(texto, contexto) {
  const divergencias = [];
  const fonte = String(texto || '');
  PADROES.forEach((p) => {
    const re = new RegExp(`(?:${p.regex})(?:s)?[^.\\d\\n]{0,25}?\\b${TOKEN_NUMERO}\\b`, 'giu');
    let m;
    while ((m = re.exec(fonte)) !== null) {
      const token = m[1].toLowerCase();
      const citado = /^\d+$/.test(token) ? Number(token) : NUMEROS_POR_EXTENSO[token];
      const { permitidos, algumPresente } = valoresPermitidos(contexto, p.indicadores);
      if (!algumPresente) {
        divergencias.push({ trecho: m[0], indicadores: p.indicadores, citado, permitidos: [], motivo: 'indicador_nao_fornecido' });
      } else if (!permitidos.has(citado)) {
        divergencias.push({ trecho: m[0], indicadores: p.indicadores, citado, permitidos: [...permitidos], motivo: 'valor_divergente' });
      }
    }
  });

  // Arcanos: na janela logo após "arcano de nascimento"/"arcano anual", o nome oficial deve aparecer;
  // se aparecer OUTRO arcano e não o oficial, é divergência.
  const semAcento = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const nomesArcanos = Object.values(NOMES_ARCANOS).map((n) => ({ nome: n, re: new RegExp(`(?:^|[^a-z])${semAcento(n)}(?![a-z])`) }));
  [['arcanoNascimento', 'arcano (?:de|do) nascimento'], ['arcanoAnual', 'arcano (?:anual|do ano)']].forEach(([chave, rx]) => {
    const re = new RegExp(`(?:${rx})[^.\\n]{0,60}`, 'giu');
    const ind = contexto.indicadores.find((i) => i.chave === chave);
    let m;
    while ((m = re.exec(fonte)) !== null) {
      const janela = semAcento(m[0]);
      const citados = nomesArcanos.filter((a) => a.re.test(janela)).map((a) => a.nome);
      if (!citados.length) continue;
      if (!ind) {
        divergencias.push({ trecho: m[0], indicadores: [chave], citado: citados[0], permitidos: [], motivo: 'indicador_nao_fornecido' });
      } else if (!citados.includes(ind.dados.arcano.nome)) {
        divergencias.push({ trecho: m[0], indicadores: [chave], citado: citados[0], permitidos: [ind.dados.arcano.nome], motivo: 'valor_divergente' });
      }
    }
  });

  return { ok: divergencias.length === 0, divergencias };
}

/**
 * Último recurso (depois de tentar regenerar): remove as frases que contêm números divergentes.
 * Garante que nenhum número inventado chegue ao consulente.
 */
function removerFrasesDivergentes(texto, contexto) {
  const auditoria = auditarTextoIA(texto, contexto);
  if (auditoria.ok) return { texto, removidas: [] };
  const frases = String(texto).match(/[^.!?\n]+[.!?]*\s*|\n+/g) || [];
  const removidas = [];
  const limpo = frases.filter((f) => {
    const ruim = auditoria.divergencias.some((d) => f.includes(d.trecho));
    if (ruim) removidas.push(f.trim());
    return !ruim;
  }).join('');
  return { texto: limpo.replace(/[ \t]{2,}/g, ' ').trim(), removidas };
}

module.exports = {
  hash32,
  removerFrasesDivergentes,
  escolherVariante,
  montarContextoNumerologico,
  INSTRUCOES_IA,
  paraPrompt,
  auditarTextoIA,
};
