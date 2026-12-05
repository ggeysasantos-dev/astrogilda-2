'use strict';
/**
 * Módulo 06 — Motor de personalização dos banhos ritualísticos.
 *
 * O motor NÃO cria receitas: ele lê a consulta já entregue (cartas, orientação, posições,
 * combinações, alquimia, respostas) e os números calculados no Módulo 01, identifica a finalidade
 * simbólica predominante de cada banho e SELECIONA a receita validada de maior aderência.
 * Só os textos de apresentação (nome personalizado, justificativa, mentalização e momento) são
 * compostos aqui, a partir dos dados da própria consulta.
 */

const crypto = require('crypto');
const S = require('../alquimia/simbologia');
const { NUMEROS } = require('../numerologia/banco/numeros');
const { INGREDIENTES } = require('./ingredientes');
const { RECEITAS } = require('./receitas');
const catalogo = require('./catalogo');
const { obterCarta } = require('../tarot/baralho');

const VERSAO_MOTOR = '1.0.0';
const sa = (t) => String(t || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

// ------------------------------------------------------------------------------ vocabulário
const FINALIDADES = Object.freeze({
  encerramento: 'o encerramento de ciclos', desapego: 'o desapego emocional', renovacao: 'a renovação',
  serenidade: 'a serenidade', clareza: 'a clareza', 'amor-proprio': 'o amor-próprio',
  organizacao: 'a reorganização de prioridades', superacao: 'a superação simbólica de padrões limitantes',
  confianca: 'a recuperação da confiança',
});
const DIMENSOES = Object.freeze({
  financeira: 'a prosperidade financeira', profissional: 'o crescimento profissional', empreendedorismo: 'o empreendedorismo',
  reconhecimento: 'o reconhecimento', criatividade: 'a criatividade', amor: 'o amor e os relacionamentos',
  confianca: 'a confiança', autonomia: 'a autonomia', organizacao: 'a organização', estabilidade: 'a estabilidade',
  oportunidades: 'as novas oportunidades',
});

// tema da carta → finalidade de limpeza
const TEMA_LIMPEZA = {
  encerramento: { encerramento: 2 }, perda: { encerramento: 1, 'amor-proprio': 1 }, ruptura: { encerramento: 1, superacao: 1 },
  separacao: { encerramento: 1, 'amor-proprio': 1 }, transformacao: { encerramento: 1, renovacao: 1 },
  apego: { desapego: 2 }, sobrecarga: { desapego: 1, serenidade: 1, organizacao: 1 }, escassez: { desapego: 1, confianca: 1 },
  medo: { confianca: 1.5, serenidade: 0.5 }, conflito: { serenidade: 1.5, superacao: 0.5 }, ilusao: { clareza: 2 },
  inicio: { renovacao: 1.5 }, movimento: { renovacao: 1 }, esperanca: { renovacao: 1 }, cura: { renovacao: 1, 'amor-proprio': 1 },
  espera: { serenidade: 1 }, escolha: { clareza: 1.5 }, clareza: { clareza: 1 }, introspeccao: { clareza: 1, serenidade: 0.5 },
  intuicao: { clareza: 1 }, comunicacao: { clareza: 0.5 }, cuidado: { 'amor-proprio': 1.5 }, uniao: { 'amor-proprio': 1 },
  harmonia: { serenidade: 1, 'amor-proprio': 0.5 }, disciplina: { organizacao: 1.5 }, estabilidade: { organizacao: 1 },
  tradicao: { organizacao: 1 }, poder: { confianca: 1 }, acao: { confianca: 1 }, vitoria: { confianca: 1 },
  sorte: { confianca: 0.5, renovacao: 0.5 }, liberdade: { desapego: 1, renovacao: 0.5 }, sabedoria: { clareza: 1 },
  abundancia: { confianca: 0.5 }, celebracao: { renovacao: 0.5 }, expansao: { renovacao: 0.5 },
};
// tema da carta → dimensão de prosperidade
const TEMA_PROSP = {
  abundancia: { financeira: 2, estabilidade: 0.5 }, escassez: { financeira: 1.5, organizacao: 1 }, disciplina: { profissional: 1.5, organizacao: 1 },
  estabilidade: { estabilidade: 2 }, tradicao: { estabilidade: 1 }, acao: { empreendedorismo: 1.5, autonomia: 0.5 },
  inicio: { empreendedorismo: 1, oportunidades: 1 }, poder: { autonomia: 1, confianca: 1, reconhecimento: 0.5 },
  vitoria: { reconhecimento: 2 }, celebracao: { reconhecimento: 1, amor: 1 }, comunicacao: { criatividade: 1, oportunidades: 0.5 },
  expansao: { oportunidades: 1.5, criatividade: 0.5 }, sorte: { oportunidades: 1.5 }, movimento: { oportunidades: 1, autonomia: 0.5 },
  uniao: { amor: 2 }, harmonia: { amor: 1 }, cuidado: { amor: 1.5 }, escolha: { amor: 0.5, autonomia: 0.5 }, medo: { confianca: 2 },
  liberdade: { autonomia: 2 }, sabedoria: { profissional: 0.5, confianca: 0.5 }, intuicao: { criatividade: 1, confianca: 0.5 },
  introspeccao: { criatividade: 0.5, confianca: 0.5 }, transformacao: { oportunidades: 1 }, esperanca: { oportunidades: 1, confianca: 1 },
  apego: { autonomia: 1 }, sobrecarga: { organizacao: 1.5 }, conflito: { confianca: 1 }, ilusao: { organizacao: 1 },
  perda: { estabilidade: 1 }, ruptura: { oportunidades: 0.5, estabilidade: 0.5 }, separacao: { autonomia: 0.5, amor: 0.5 },
  encerramento: { oportunidades: 0.5 }, cura: { amor: 0.5, confianca: 0.5 }, clareza: { organizacao: 0.5 },
};
const NAIPE_PROSP = { ouros: { financeira: 0.6, profissional: 0.4 }, paus: { empreendedorismo: 0.5, criatividade: 0.5 }, copas: { amor: 0.7 }, espadas: { organizacao: 0.4, confianca: 0.3 } };
// modo da carta invertida (rótulo) → finalidade de limpeza
const MODO_LIMPEZA = [[/bloque|resist|trav/, { superacao: 1.5 }], [/interior/, { clareza: 1 }], [/excess|desequil/, { serenidade: 1, organizacao: 0.5 }], [/ausen|falta/, { confianca: 1, 'amor-proprio': 0.5 }], [/atras|demor/, { organizacao: 1 }], [/libera|alivio/, { desapego: 1 }], [/revis/, { clareza: 0.5, organizacao: 0.5 }]];
// relação do par → finalidade de limpeza
const PAR_LIMPEZA = [[/ruptura/, { encerramento: 1, superacao: 0.5 }], [/transforma|transic/, { encerramento: 0.5, renovacao: 1 }], [/contradi|tensao|conflit/, { serenidade: 1, clareza: 0.5 }], [/bloque/, { superacao: 1 }], [/refor|eco/, {}], [/complement|encaixe/, { 'amor-proprio': 0.3 }]];
// números → finalidade (limpeza) e dimensão (prosperidade)
const NUM_LIMPEZA = { 1: 'confianca', 2: 'serenidade', 3: 'clareza', 4: 'organizacao', 5: 'desapego', 6: 'amor-proprio', 7: 'clareza', 8: 'superacao', 9: 'encerramento', 11: 'clareza', 22: 'organizacao', 33: 'amor-proprio' };
const DESAFIO_LIMPEZA = { 0: 'clareza', 1: 'confianca', 2: 'serenidade', 3: 'clareza', 4: 'organizacao', 5: 'desapego', 6: 'amor-proprio', 7: 'clareza', 8: 'superacao' };
const NUM_PROSP = {
  1: ['empreendedorismo', 'autonomia'], 2: ['amor', 'estabilidade'], 3: ['criatividade', 'reconhecimento'], 4: ['organizacao', 'estabilidade'],
  5: ['oportunidades', 'autonomia'], 6: ['amor', 'estabilidade'], 7: ['confianca', 'criatividade'], 8: ['financeira', 'reconhecimento'],
  9: ['criatividade', 'amor'], 11: ['reconhecimento', 'criatividade'], 22: ['empreendedorismo', 'profissional'], 33: ['amor', 'reconhecimento'],
};
const PESO_LIMPEZA = { licao: 1.2, gratidao: 0.8, desapego: 1.6 };
const PESO_PROSP = { oportunidades: 1.5, foco: 1.6, conselho: 1.3 };

// ------------------------------------------------------------------------------ apresentação
const NOMES_LIMPEZA = {
  encerramento: (r, x) => `Banho ${r.emblema} para Fechar ${x.anoQueEncerra} em Paz`,
  desapego: (r) => `Banho ${r.emblema} para Soltar o que Já Pesou`,
  renovacao: (r, x) => `Banho ${r.emblema} para Renascer em ${x.anoNovo}`,
  serenidade: (r) => `Banho ${r.emblema} para Atravessar a Virada com Calma`,
  clareza: (r) => `Banho ${r.emblema} para Ver o Caminho com Clareza`,
  'amor-proprio': (r) => `Banho ${r.emblema} para Voltar a Si`,
  organizacao: (r) => `Banho ${r.emblema} para Pôr as Prioridades em Ordem`,
  superacao: (r) => `Banho ${r.emblema} para Romper Velhos Padrões`,
  confianca: (r) => `Banho ${r.emblema} para Reencontrar a Confiança`,
};
const NOMES_PROSP = {
  financeira: (r, x) => `Banho ${r.emblema} para Prosperar em ${x.anoNovo}`,
  profissional: (r) => `Banho ${r.emblema} para Crescer no Trabalho`,
  empreendedorismo: (r) => `Banho ${r.emblema} para Tirar Projetos do Papel`,
  reconhecimento: (r) => `Banho ${r.emblema} para Brilhar com o Próprio Valor`,
  criatividade: (r) => `Banho ${r.emblema} para Criar e Florescer`,
  amor: (r) => `Banho ${r.emblema} para Abrir o Coração`,
  confianca: (r) => `Banho ${r.emblema} para Seguir com Confiança`,
  autonomia: (r) => `Banho ${r.emblema} para Caminhar com as Próprias Pernas`,
  organizacao: (r) => `Banho ${r.emblema} para Organizar a Abundância`,
  estabilidade: (r) => `Banho ${r.emblema} para Construir Base Firme`,
  oportunidades: (r, x) => `Banho ${r.emblema} para Abrir os Caminhos de ${x.anoNovo}`,
};
const FECHO_LIMPEZA = {
  encerramento: 'este ciclo se fecha em paz', desapego: 'o que não é meu pode ir', renovacao: 'eu me permito começar de novo',
  serenidade: 'eu escolho a calma', clareza: 'eu enxergo o que importa', 'amor-proprio': 'eu me trato com carinho',
  organizacao: 'eu coloco cada coisa no seu lugar', superacao: 'eu não repito o que já me prendeu', confianca: 'eu volto a confiar em mim',
};
const FECHO_PROSP = {
  financeira: 'eu cuido bem do que chega até mim', profissional: 'o meu trabalho cresce com o meu cuidado', empreendedorismo: 'eu tiro do papel o que é meu',
  reconhecimento: 'eu reconheço o meu valor', criatividade: 'eu deixo as ideias florescerem', amor: 'eu me abro para vínculos verdadeiros',
  confianca: 'eu sigo com confiança', autonomia: 'eu caminho com as minhas escolhas', organizacao: 'eu organizo o que construo',
  estabilidade: 'eu construo com calma e firmeza', oportunidades: 'eu reconheço as portas que se abrem',
};

// ------------------------------------------------------------------------------ utilidades
function somar(alvo, mapa, peso, fonte, motivos, chave) {
  Object.entries(mapa || {}).forEach(([k, v]) => {
    if (!v) return;
    alvo[k] = (alvo[k] || 0) + v * peso;
    motivos.push({ [chave]: k, peso: +(v * peso).toFixed(2), fonte });
  });
}
const nomeO = (c) => (c.invertida ? `${c.nome} invertida` : c.nome);
const pesada = (c) => S.carga(c.cartaId) < 0;
function hash(t) { return crypto.createHash('sha256').update(String(t)).digest().readUInt32BE(0); }
function naipe(cartaId) { const m = /^(ouros|paus|copas|espadas)-/.exec(cartaId); return m ? m[1] : null; }
function contrair(t) { return S.contrair(t); }

function cartaDaPosicao(tiragem, it, id) {
  const c = tiragem.cartas.find((x) => x.posicaoId === id);
  const l = it.leituras.find((x) => x.posicaoId === id) || {};
  return { ...c, essencia: S.essencia(obterCarta(c.cartaId)), temas: S.temasDe(c.cartaId), modo: l.modoInvertida || null };
}

/** Dados numerológicos já calculados (Módulo 01) — nada é recalculado fora dele. */
function numeros(perfil, it) {
  const I = perfil.indicadores;
  const nd = it.numerologiaDados || {};
  return {
    caminho: I.caminhoDeVida.valor, expressao: I.expressao.valor, alma: I.alma.valor, personalidade: I.personalidade.valor,
    apEncerra: nd.anoPessoalQueSeEncerra != null ? nd.anoPessoalQueSeEncerra : (I.anoPessoalEncerramento || I.anoPessoalAtual).valor,
    apNovo: nd.novoAnoPessoal != null ? nd.novoAnoPessoal : (I.anoPessoalPeriodo || I.anoPessoalSeguinte).valor,
    desafio: I.desafios.atual ? I.desafios.atual.valor : null,
    desafioPrincipal: (I.desafios.lista || []).find((d) => d.principal) ? I.desafios.lista.find((d) => d.principal).valor : null,
    arcanoAnual: I.arcanoAnual ? I.arcanoAnual.nome : nd.arcanoAnual,
  };
}

// ------------------------------------------------------------------------------ perfis simbólicos
function perfilLimpeza(tiragem, it, N) {
  const vet = {};
  const motivos = [];
  ['licao', 'gratidao', 'desapego'].forEach((id) => {
    const c = cartaDaPosicao(tiragem, it, id);
    const p = PESO_LIMPEZA[id] * (c.invertida ? 0.85 : 1);
    c.temas.forEach((t) => somar(vet, TEMA_LIMPEZA[t], p, `${nomeO(c)} (${c.rotulo}) — tema ${S.TEMA_TEXTO[t] || t}`, motivos, 'finalidade'));
    if (c.invertida && c.modo) {
      const m = MODO_LIMPEZA.find(([re]) => re.test(sa(c.modo)));
      if (m) somar(vet, m[1], PESO_LIMPEZA[id], `${nomeO(c)} (${c.rotulo}) — inversão como ${c.modo}`, motivos, 'finalidade');
    }
    if (pesada(c) && id !== 'gratidao') somar(vet, { encerramento: 0.6, serenidade: 0.4 }, PESO_LIMPEZA[id], `${nomeO(c)} (${c.rotulo}) — carta de peso`, motivos, 'finalidade');
  });
  somar(vet, { [NUM_LIMPEZA[N.apEncerra]]: 1.3 }, 1, `ano pessoal ${N.apEncerra}, que se encerra`, motivos, 'finalidade');
  if (N.desafio != null && DESAFIO_LIMPEZA[N.desafio]) somar(vet, { [DESAFIO_LIMPEZA[N.desafio]]: 1 }, 1, `desafio numerológico atual ${N.desafio}`, motivos, 'finalidade');
  if (N.desafioPrincipal != null && N.desafioPrincipal !== N.desafio && DESAFIO_LIMPEZA[N.desafioPrincipal]) somar(vet, { [DESAFIO_LIMPEZA[N.desafioPrincipal]]: 0.5 }, 1, `desafio principal ${N.desafioPrincipal}`, motivos, 'finalidade');
  (it.alquimia.pares || []).filter((p) => p.posicoes.some((x) => ['licao', 'gratidao', 'desapego'].includes(x)) && !p.posicoes.some((x) => ['foco', 'conselho'].includes(x))).forEach((p) => {
    const m = PAR_LIMPEZA.find(([re]) => re.test(sa(p.rotuloTipo || p.texto)));
    if (m) somar(vet, m[1], p.posicoes.includes('oportunidades') ? 1 : 0.8, `par ${p.rotulo || p.cartas.join(' + ')} (${p.cartas.join(' + ')})${p.rotuloTipo ? ` — ${p.rotuloTipo.toLowerCase()}` : ''}`, motivos, 'finalidade');
  });
  return { vet, motivos };
}

function perfilProsperidade(tiragem, it, N) {
  const vet = {};
  const motivos = [];
  ['oportunidades', 'foco', 'conselho'].forEach((id) => {
    const c = cartaDaPosicao(tiragem, it, id);
    const p = PESO_PROSP[id] * (c.invertida ? 0.85 : 1);
    c.temas.forEach((t) => somar(vet, TEMA_PROSP[t], p, `${nomeO(c)} (${c.rotulo}) — tema ${S.TEMA_TEXTO[t] || t}`, motivos, 'dimensao'));
    const np = NAIPE_PROSP[naipe(c.cartaId)];
    if (np) somar(vet, np, PESO_PROSP[id], `${nomeO(c)} (${c.rotulo}) — naipe de ${naipe(c.cartaId)}`, motivos, 'dimensao');
    if (c.invertida) somar(vet, { confianca: 0.5 }, PESO_PROSP[id], `${nomeO(c)} (${c.rotulo}) — energia ainda interna`, motivos, 'dimensao');
  });
  const viaNumero = (valor, peso, fonte) => (NUM_PROSP[valor] || []).forEach((d, i) => somar(vet, { [d]: i === 0 ? 1 : 0.6 }, peso, fonte, motivos, 'dimensao'));
  viaNumero(N.apNovo, 1.4, `novo ano pessoal ${N.apNovo}`);
  viaNumero(N.expressao, 0.9, `número de expressão ${N.expressao}`);
  viaNumero(N.alma, 0.6, `número da alma ${N.alma}`);
  viaNumero(N.caminho, 0.8, `caminho de vida ${N.caminho}`);
  viaNumero(N.personalidade, 0.3, `número de personalidade ${N.personalidade}`);
  // alquimia geral: a palavra do ano e o peso da fileira do novo ciclo
  const pal = sa(it.palavraDoAno && it.palavraDoAno.palavra);
  const PALAVRA = { coragem: 'confianca', confianca: 'confianca', acao: 'empreendedorismo', vinculo: 'amor', cuidado: 'amor', constancia: 'estabilidade', foco: 'organizacao', expansao: 'oportunidades', criacao: 'criatividade', prosperidade: 'financeira', liberdade: 'autonomia', colheita: 'financeira', clareza: 'organizacao', recomeco: 'oportunidades' };
  if (PALAVRA[pal]) somar(vet, { [PALAVRA[pal]]: 1 }, 1, `palavra do ano "${it.palavraDoAno.palavra}"`, motivos, 'dimensao');
  return { vet, motivos };
}

// ------------------------------------------------------------------------------ restrições
const FAMILIAS_VALIDAS = ['asteraceae', 'lamiaceae', 'rosaceae', 'lauraceae', 'poaceae', 'malvaceae'];
function normalizarRestricoes(r = {}) {
  return {
    alergiaFamilias: (Array.isArray(r.alergiaFamilias) ? r.alergiaFamilias : []).filter((f) => FAMILIAS_VALIDAS.includes(f)),
    alergiaIngredientes: (Array.isArray(r.alergiaIngredientes) ? r.alergiaIngredientes : []).filter((i) => INGREDIENTES[i]),
    peleSensivel: Boolean(r.peleSensivel),
    gestacaoOuAmamentacao: Boolean(r.gestacaoOuAmamentacao),
    peleLesionadaOuDermatite: Boolean(r.peleLesionadaOuDermatite),
    semContatoComPele: Boolean(r.semContatoComPele),
  };
}
function receitaPermitida(rec, R) {
  return rec.ingredientes.every(({ id }) => {
    const ing = INGREDIENTES[id];
    if (R.alergiaFamilias.includes(ing.familia) || R.alergiaIngredientes.includes(id)) return false;
    if (R.peleSensivel && ing.riscoIrritacao !== 'baixo') return false;
    return true;
  });
}

// ------------------------------------------------------------------------------ seleção
function aderencia(rec, vet, campo) {
  const pesos = rec[campo];
  const norma = Math.sqrt(Object.values(pesos).reduce((a, b) => a + b * b, 0)) || 1;
  return Object.entries(pesos).reduce((s, [k, w]) => s + (vet[k] || 0) * w, 0) / norma;
}

function escolherReceita(vet, campo, candidatas, semente, excluir) {
  const pontuadas = candidatas.filter((r) => Object.keys(r[campo]).length && r.id !== excluir)
    .map((r) => ({ r, nota: aderencia(r, vet, campo) })).sort((a, b) => b.nota - a.nota);
  if (!pontuadas.length) return null;
  const melhor = pontuadas[0].nota;
  // empate técnico (até 8% abaixo da melhor): desempate determinístico pela consulta, para variar entre pessoas
  const empatadas = pontuadas.filter((p) => p.nota >= melhor * 0.92);
  const escolhida = empatadas[hash(semente) % empatadas.length];
  return { escolhida, consideradas: pontuadas.slice(0, 5).map((p) => ({ id: p.r.id, nome: p.r.nome, aderencia: +p.nota.toFixed(2) })), empate: empatadas.length };
}

/** Finalidade/dimensão que a receita escolhida de fato atende (maior sobreposição com a consulta). */
function atendida(vet, pesos, padrao) {
  const m = Object.entries(pesos).map(([k, w]) => [k, (vet[k] || 0) * w]).sort((a, b) => b[1] - a[1])[0];
  return m && m[1] > 0 ? m[0] : padrao;
}

function predominante(vet) {
  return Object.entries(vet).sort((a, b) => b[1] - a[1])[0] || [null, 0];
}

// ------------------------------------------------------------------------------ textos personalizados
function listaNatural(i) { return i.length > 1 ? `${i.slice(0, -1).join(', ')} e ${i[i.length - 1]}` : i[0]; }

function motivosParaTexto(motivos, chave, valor) {
  return motivos.filter((m) => m[chave] === valor).sort((a, b) => b.peso - a.peso);
}

function justificativaLimpeza(ctx, f, rec, principal = f) {
  const { C, N, motivos } = ctx;
  const cartasDoMotivo = ['desapego', 'licao', 'gratidao'].filter((id) => motivos.some((m) => m.finalidade === f && m.fonte.startsWith(nomeO(C[id]))));
  const cartas = (cartasDoMotivo.length ? cartasDoMotivo : ['desapego', 'licao']).map((id) => `${nomeO(C[id])} (${C[id].rotulo.toLowerCase()})`);
  const numeroMotivo = motivosParaTexto(motivos, 'finalidade', f).find((m) => /ano pessoal|desafio/.test(m.fonte));
  const par = motivosParaTexto(motivos, 'finalidade', f).find((m) => m.fonte.startsWith('par '));
  const partes = [
    `Na sua consulta, ${listaNatural(cartas)} ${cartas.length > 1 ? 'apontam' : 'aponta'} para ${FINALIDADES[f]} como o gesto mais importante para fechar ${N.anoQueEncerra}: a carta do desapego, ${nomeO(C.desapego)}, fala de ${C.desapego.essencia}, e a da lição, ${nomeO(C.licao)}, deixa um aprendizado ligado a ${C.licao.essencia}.`,
    numeroMotivo ? `Na numerologia, ${numeroMotivo.fonte.replace(/^ano pessoal (\d+), que se encerra/, 'o seu ano pessoal $1, que se encerra,').replace(/^desafio numerológico atual (\d+)/, 'o seu desafio numerológico atual ($1)')} reforça essa mesma direção.`
      : `Na numerologia, o seu ano pessoal ${N.apEncerra}, que se encerra, e o seu desafio numerológico ${N.desafio} completam o quadro.`,
    par ? `A combinação ${par.fonte.replace(/^par /, '')} também pesou na escolha.` : null,
    `Por isso a escolha foi uma receita feita para ${rec.finalidadeSimbolica.charAt(0).toLowerCase()}${rec.finalidadeSimbolica.slice(1).replace(/\.$/, '')}, com ${listaNatural(rec.ingredientes.map((i) => INGREDIENTES[i.id].nome.toLowerCase()))}.`,
  ];
  if (principal !== f) partes.splice(1, 0, `A sua mesa também pede ${FINALIDADES[principal]}; entre as receitas adequadas ao que você informou, esta é a que melhor une as duas intenções.`);
  return contrair(partes.filter(Boolean).join(' '));
}

function justificativaProsperidade(ctx, d, rec, principal = d) {
  const { C, N, motivos } = ctx;
  const cartas = ['oportunidades', 'foco', 'conselho'].filter((id) => motivos.some((m) => m.dimensao === d && m.fonte.startsWith(nomeO(C[id]))));
  const usadas = (cartas.length ? cartas : ['oportunidades', 'foco']).map((id) => `${nomeO(C[id])} (${C[id].rotulo.toLowerCase()})`);
  const numeroMotivos = motivosParaTexto(motivos, 'dimensao', d).filter((m) => /ano pessoal|expressão|alma|caminho|personalidade/.test(m.fonte)).slice(0, 2).map((m) => `o seu ${m.fonte}`);
  const dom = (NUMEROS[N.expressao] || NUMEROS[1]).talentos[0].replace(/\.$/, '').toLowerCase();
  const partes = [
    `Para ${N.anoNovo}, a dimensão da prosperidade que pede mais atenção na sua mesa é ${DIMENSOES[d]}. Ela aparece sobretudo em ${listaNatural(usadas)}. Na sua mesa, a oportunidade (${nomeO(C.oportunidades)}) fala de ${C.oportunidades.essencia}, o foco (${nomeO(C.foco)}) de ${C.foco.essencia} e o conselho (${nomeO(C.conselho)}) de ${C.conselho.essencia}.`,
    numeroMotivos.length ? `${listaNatural(numeroMotivos).replace(/^o/, 'O')} ${numeroMotivos.length > 1 ? 'reforçam' : 'reforça'} esse caminho.` : `O seu novo ano pessoal ${N.apNovo} acompanha esse movimento.`,
    `Os talentos do seu número de expressão ${N.expressao} (${dom}) são o recurso que você leva para isso.`,
    principal !== d ? `A dimensão de ${DIMENSOES[principal]} também aparece com força; entre as receitas adequadas ao que você informou, esta é a que melhor dialoga com a sua mesa.` : null,
    `Prosperidade, aqui, não é só dinheiro: a receita escolhida foi feita para ${rec.finalidadeSimbolica.charAt(0).toLowerCase()}${rec.finalidadeSimbolica.slice(1).replace(/\.$/, '')}, com ${listaNatural(rec.ingredientes.map((i) => INGREDIENTES[i.id].nome.toLowerCase()))}.`,
  ];
  return contrair(partes.filter(Boolean).join(' '));
}

function mentalizacaoLimpeza(ctx, f) {
  const { C } = ctx;
  const soltar = pesada(C.desapego) ? `o peso de ${C.desapego.essencia}` : C.desapego.invertida ? `o que trava ${C.desapego.essencia} em mim` : `o excesso de ${C.desapego.essencia}`;
  return contrair(`Enquanto a água escorre, eu solto ${soltar} e guardo comigo o que aprendi com ${C.licao.essencia}: ${FECHO_LIMPEZA[f]}.`);
}
function mentalizacaoProsperidade(ctx, d) {
  const { C } = ctx;
  const abrir = pesada(C.oportunidades) ? `o que pode nascer de ${C.oportunidades.essencia}` : `as possibilidades de ${C.oportunidades.essencia}`;
  const foco = pesada(C.foco) ? `cuidar do que ${C.foco.essencia} me pede` : `pôr a minha energia em ${C.foco.essencia}`;
  return contrair(`Com esta água, eu me abro para ${abrir} e escolho ${foco}: ${FECHO_PROSP[d]}.`);
}

function momentos(tiragem, N) {
  const d = new Date(new Date(tiragem.criadoEm).toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  const mes = d.getMonth() + 1;
  const dia = d.getDate();
  const periodo = N.apEncerra % 2 ? 'à noite' : 'no fim da tarde';
  const nota = 'A data e o horário são sugestões simbólicas, não exigências: escolha o momento em que você puder fazer o ritual com calma.';
  if (mes === 1) {
    return {
      limpeza: `Nos próximos dias, ${periodo}, para marcar simbolicamente o fim do ciclo de ${N.anoQueEncerra}. ${nota}`,
      prosperidade: `Um ou dois dias depois do banho de limpeza, pela manhã, como um começo simbólico de ${N.anoNovo}. ${nota}`,
    };
  }
  const diaLimpeza = dia <= 28 ? `Em ${29 + (hash(tiragem.id) % 2)} de dezembro, ${periodo}` : dia <= 30 ? `Hoje ou amanhã, ${periodo}` : 'Hoje, no começo da tarde';
  return {
    limpeza: `${diaLimpeza}, antes da virada. ${nota}`,
    prosperidade: `Em 31 de dezembro, depois do banho de limpeza e perto da celebração, antes de se arrumar para a virada. Se preferir, na manhã de 1º de janeiro de ${N.anoNovo}. ${nota}`,
  };
}

function significadoIngrediente(id) {
  const c = INGREDIENTES[id].correspondencias;
  const t = listaNatural(c);
  return `${t.charAt(0).toUpperCase()}${t.slice(1)}.`;
}

function montarBanho(rec, nome, justificativa, mentalizacao, momento, R) {
  const permitido = (id) => !R || (!R.alergiaFamilias.includes(INGREDIENTES[id].familia) && !R.alergiaIngredientes.includes(id) && (!R.peleSensivel || INGREDIENTES[id].riscoIrritacao === 'baixo'));
  return {
    tipo: 'receita',
    titulo: nome,
    justificativa,
    receita: { id: rec.id, nomeBase: rec.nome, versao: rec.versao, assinatura: catalogo.assinatura(rec), categoria: rec.categoria, status: catalogo.status(rec.id) },
    agua: rec.agua.texto,
    ingredientes: rec.ingredientes.map((i) => ({
      id: i.id, nome: INGREDIENTES[i.id].nome, nomeBotanico: INGREDIENTES[i.id].nomeBotanico, quantidade: i.quantidade, significado: significadoIngrediente(i.id),
      substituicoes: ((rec.alternativas.find((a) => a.ingrediente === i.id) || {}).substitutos || []).filter(permitido).map((s) => INGREDIENTES[s].nome),
      imagem: INGREDIENTES[i.id].imagem, ilustracao: INGREDIENTES[i.id].ilustracao,
    })),
    preparo: [...rec.preparo], uso: [...rec.uso], momento, mentalizacao, cuidados: [...rec.cuidados],
  };
}

// ------------------------------------------------------------------------------ alternativa simbólica (sem contato com a pele)
function alternativaLimpeza(ctx, f, momento, motivo) {
  const { C, N } = ctx;
  return {
    tipo: 'alternativa-simbolica', titulo: `Ritual da Água e do Papel para Fechar ${N.anoQueEncerra}`,
    justificativa: contrair(`${motivo} A intenção é a mesma que a sua mesa indica, ${FINALIDADES[f]}: ${nomeO(C.desapego)} mostra o que pode ficar para trás (${C.desapego.essencia}), e ${nomeO(C.licao)} deixa um aprendizado ligado a ${C.licao.essencia} no seu ano pessoal ${N.apEncerra}.`),
    receita: { id: 'alt-limpeza', nomeBase: 'Ritual da água e do papel (sem contato com a pele)', versao: '1.0.0', categoria: 'alternativa', status: 'sem-aplicacao-na-pele' },
    agua: '1 copo de água filtrada',
    ingredientes: [
      { id: 'agua', nome: 'Água filtrada', quantidade: '1 copo', significado: 'Fluidez: o que passa e não precisa ficar.', substituicoes: [], ilustracao: { forma: 'gota', cor: '#5DA9E9' } },
      { id: 'papel', nome: 'Papel e caneta', quantidade: '1 folha', significado: 'Dar nome ao que você está deixando ir.', substituicoes: [], ilustracao: { forma: 'papel', cor: '#F4EFE6' } },
      { id: 'copo', nome: 'Copo ou tigela transparente', quantidade: '1 unidade', significado: 'Clareza para olhar o ciclo que termina.', substituicoes: [], ilustracao: { forma: 'gota', cor: '#28C7B7' } },
    ],
    preparo: [
      'Escolha um lugar tranquilo da casa, de preferência perto de uma janela.',
      'Encha o copo ou a tigela com a água filtrada.',
      `Escreva no papel, com calma, o que você quer deixar em ${N.anoQueEncerra} — hábitos, medos ou expectativas.`,
      'Dobre o papel e coloque-o ao lado do copo, sem molhar.',
      'Deixe os dois ali durante a noite.',
    ],
    uso: [
      'Na manhã seguinte, despeje a água na pia ou na terra de um vaso, mentalizando o fim do ciclo.',
      'Rasgue o papel em pedaços pequenos e descarte no lixo reciclável.',
      'Lave o copo normalmente. Não é preciso nenhum contato da água com a pele.',
    ],
    momento,
    mentalizacao: mentalizacaoLimpeza(ctx, f),
    cuidados: ['Não use fogo, velas ou incenso neste ritual.', 'Mantenha o copo longe do alcance de crianças e animais.', 'Este é um ritual simbólico de reflexão; não garante resultados.'],
  };
}
function alternativaProsperidade(ctx, d, momento, motivo) {
  const { C, N } = ctx;
  return {
    tipo: 'alternativa-simbolica', titulo: `Ritual da Semente para Cultivar ${N.anoNovo}`,
    justificativa: contrair(`${motivo} A intenção continua sendo ${DIMENSOES[d]}, como a sua mesa indica: ${nomeO(C.oportunidades)} traz ${C.oportunidades.essencia}, e ${nomeO(C.foco)} pede foco em ${C.foco.essencia}, em sintonia com o seu novo ano pessoal ${N.apNovo}.`),
    receita: { id: 'alt-prosperidade', nomeBase: 'Ritual da semente (sem contato com a pele)', versao: '1.0.0', categoria: 'alternativa', status: 'sem-aplicacao-na-pele' },
    agua: '1/2 copo de água para regar',
    ingredientes: [
      { id: 'semente', nome: 'Sementes de girassol ou feijão (para plantio)', quantidade: '3 sementes', significado: 'O que você quer ver crescer no novo ano.', substituicoes: ['Uma muda pequena'], ilustracao: { forma: 'girassol', cor: '#FFC21A' } },
      { id: 'vaso', nome: 'Vaso pequeno com terra', quantidade: '1 vaso', significado: 'A base firme que você vai cuidar.', substituicoes: [], ilustracao: { forma: 'folhas', cor: '#6E8B3D' } },
      { id: 'agua', nome: 'Água', quantidade: '1/2 copo', significado: 'O cuidado de todos os dias.', substituicoes: [], ilustracao: { forma: 'gota', cor: '#5DA9E9' } },
    ],
    preparo: [
      'Coloque a terra no vaso, deixando dois dedos livres na borda.',
      'Faça três pequenos buracos de cerca de 2 cm de profundidade.',
      'Coloque uma semente em cada buraco e cubra com terra.',
      'Regue devagar com a água.',
    ],
    uso: [
      'Deixe o vaso em um lugar com luz natural.',
      'Regue um pouco sempre que a terra estiver seca, lembrando da sua intenção para o ano.',
      'Se tiver pele sensível, use luvas para mexer na terra e lave as mãos depois.',
    ],
    momento,
    mentalizacao: mentalizacaoProsperidade(ctx, d),
    cuidados: ['Use sementes próprias para plantio (não use sementes tratadas com produtos químicos sem luvas).', 'Mantenha longe de crianças pequenas e animais que possam engolir as sementes.', 'Este é um ritual simbólico; não garante resultados financeiros ou de outra natureza.'],
  };
}

// ------------------------------------------------------------------------------ principal
/**
 * @param {{ tiragem, interpretacao, perfil, restricoes?, permitirNaoAprovadas?: boolean, menorDeIdade?: boolean }} p
 */
function selecionarBanhos(p) {
  const { tiragem, interpretacao: it, perfil } = p;
  const N = { ...numeros(perfil, it), anoQueEncerra: it.transicao.anoQueEncerra, anoNovo: it.transicao.anoNovo };
  const R = normalizarRestricoes(p.restricoes);
  const C = Object.fromEntries(['licao', 'gratidao', 'desapego', 'oportunidades', 'foco', 'conselho'].map((id) => [id, cartaDaPosicao(tiragem, it, id)]));

  const L = perfilLimpeza(tiragem, it, N);
  const P = perfilProsperidade(tiragem, it, N);
  const [fLimpeza] = predominante(L.vet);
  const [dProsp] = predominante(P.vet);
  const mom = momentos(tiragem, N);

  const semPele = R.gestacaoOuAmamentacao || R.peleLesionadaOuDermatite || R.semContatoComPele || p.menorDeIdade;
  const todas = Object.values(RECEITAS);
  const aprovadas = todas.filter((r) => catalogo.status(r.id) === 'aprovada');
  const base = p.permitirNaoAprovadas ? todas : aprovadas;
  const permitidas = base.filter((r) => receitaPermitida(r, R));
  const registro = {
    versaoMotor: VERSAO_MOTOR,
    limpeza: { finalidadePredominante: fLimpeza, perfil: Object.fromEntries(Object.entries(L.vet).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, +v.toFixed(2)])), contribuicoes: L.motivos.filter((m) => m.finalidade === fLimpeza) },
    prosperidade: { dimensaoPredominante: dProsp, perfil: Object.fromEntries(Object.entries(P.vet).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, +v.toFixed(2)])), contribuicoes: P.motivos.filter((m) => m.dimensao === dProsp) },
    filtros: { receitasNoCatalogo: todas.length, aprovadas: aprovadas.length, usadasNaoAprovadas: Boolean(p.permitirNaoAprovadas), excluidasPorRestricoes: base.length - permitidas.length, semAplicacaoNaPele: Boolean(semPele) },
  };
  const ctx = { C, N, motivos: [...L.motivos, ...P.motivos] };

  let limpeza;
  let prosperidade;
  let escolhaL = null;
  if (!semPele) escolhaL = escolherReceita(L.vet, 'finalidades', permitidas, `${tiragem.id}:limpeza`);
  if (escolhaL) {
    const r = escolhaL.escolhida.r;
    const f = atendida(L.vet, r.finalidades, fLimpeza);
    limpeza = montarBanho(r, NOMES_LIMPEZA[f](r, N), justificativaLimpeza(ctx, f, r, fLimpeza), mentalizacaoLimpeza(ctx, f), mom.limpeza, R);
    registro.limpeza.selecao = { receita: r.id, finalidadeAtendida: f, aderencia: +escolhaL.escolhida.nota.toFixed(2), consideradas: escolhaL.consideradas, empateTecnico: escolhaL.empate };
  } else {
    const motivo = semPele ? 'Pelas informações que você passou, a Astrogilda preparou uma versão do ritual sem contato com a pele.'
      : 'Nenhuma receita do catálogo atende com segurança a todas as condições desta consulta, por isso a Astrogilda preparou uma versão sem contato com a pele.';
    limpeza = alternativaLimpeza(ctx, fLimpeza, mom.limpeza, motivo);
    registro.limpeza.selecao = { receita: 'alt-limpeza', motivo: semPele ? 'restricoes' : (permitidas.length ? 'sem-aderencia' : 'sem-receita-aprovada-ou-permitida') };
  }
  const escolhaP = semPele ? null : escolherReceita(P.vet, 'dimensoes', permitidas, `${tiragem.id}:prosperidade`, escolhaL && escolhaL.escolhida.r.id);
  if (escolhaP) {
    const r = escolhaP.escolhida.r;
    const d = atendida(P.vet, r.dimensoes, dProsp);
    prosperidade = montarBanho(r, NOMES_PROSP[d](r, N), justificativaProsperidade(ctx, d, r, dProsp), mentalizacaoProsperidade(ctx, d), mom.prosperidade, R);
    registro.prosperidade.selecao = { receita: r.id, dimensaoAtendida: d, aderencia: +escolhaP.escolhida.nota.toFixed(2), consideradas: escolhaP.consideradas, empateTecnico: escolhaP.empate };
  } else {
    const motivo = semPele ? 'Pelas informações que você passou, este ritual também foi preparado sem contato com a pele.'
      : 'Nenhuma receita do catálogo atende com segurança a todas as condições desta consulta, por isso este ritual foi preparado sem contato com a pele.';
    prosperidade = alternativaProsperidade(ctx, dProsp, mom.prosperidade, motivo);
    registro.prosperidade.selecao = { receita: 'alt-prosperidade', motivo: semPele ? 'restricoes' : 'sem-receita-aprovada-ou-permitida' };
  }
  const provisorio = [limpeza, prosperidade].some((b) => b.tipo === 'receita' && b.receita.status !== 'aprovada');
  return {
    versaoMotor: VERSAO_MOTOR,
    limpeza, prosperidade,
    afirmacaoGeral: it.afirmacao || null,
    provisorio,
    motivos: registro,
  };
}

module.exports = { selecionarBanhos, normalizarRestricoes, FINALIDADES, DIMENSOES, VERSAO_MOTOR, FAMILIAS_VALIDAS };
