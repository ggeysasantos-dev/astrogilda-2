'use strict';
const { mencionaCarta } = require('../src/alquimia/qualidade');
/** Módulo 03 — motor de alquimia interpretativa. */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

process.env.ASTROGILDA_DADOS_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'astrogilda-m3-'));

const { CARTAS, obterCarta } = require('../src/tarot/baralho');
const tiragens = require('../src/tarot/tiragens');
const { MESAS } = require('../src/tarot/mesas');
const numerologia = require('../src/numerologia');
const S = require('../src/alquimia/simbologia');
const { CURADAS } = require('../src/alquimia/combinacoes-curadas');
const { ROTULO_TIPO, prepararCartas, analisarCombinacoes } = require('../src/alquimia/combinacoes');
const { MODOS, analisarInvertida, textoDoModo } = require('../src/alquimia/invertidas');
const { regrasDaMesa } = require('../src/alquimia/modalidades');
const { montarDossie } = require('../src/alquimia/dossie');
const { comporLeitura } = require('../src/alquimia/narrativa');
const { verificarTexto, verificarConsulta } = require('../src/alquimia/qualidade');
const motor = require('../src/alquimia/motor');
const identidade = require('../src/alquimia/identidade');

const AGORA = new Date('2026-12-05T15:00:00-03:00');
const MARIA = ['Maria da Conceição Gonçalves', '29/11/1990'];
const JOSE = ['José Ribamar Araújo', '02/03/1962'];

/** Tiragem montada à mão (para testar combinações específicas, sem passar pelo sorteio). */
function mesaFixa(mesaId, cartas) {
  const mesa = MESAS[mesaId];
  const pos = mesa.posicoes;
  const t = {
    id: `teste${mesaId.replace(/-/g, '')}${cartas.map((c) => c[0].slice(-4)).join('')}`.slice(0, 60),
    mesaId, modalidade: mesa.modalidadeNumerologia, criadoEm: AGORA.toISOString(), dataConsulta: '05/12/2026',
    mesa: { rotulo: mesa.rotulo },
    cartas: cartas.map(([id, inv], i) => ({
      posicaoId: pos[i].id, rotulo: pos[i].rotulo, pergunta: pos[i].pergunta, cartaId: id, nome: obterCarta(id).nome,
      invertida: Boolean(inv), ordemRevelacao: mesa.ordemRevelacao.indexOf(pos[i].id) + 1,
    })),
  };
  return t;
}
function perfilDe(p, modalidade) {
  return numerologia.calcularPerfil({ nome: p[0], dataNascimento: p[1] }, { modalidade, agora: AGORA });
}
function dossieDe(t, p) {
  const perfil = p ? perfilDe(p, t.modalidade) : null;
  return montarDossie({ tiragem: t, perfil, contexto: perfil ? numerologia.montarContextoNumerologico(perfil, { semente: t.id }) : null });
}

// ---------------------------------------------------------------- vocabulário
test('simbologia: todas as 78 cartas têm temas válidos e todos os pares de regras usam temas conhecidos', () => {
  assert.equal(Object.keys(S.TEMAS).length, 78);
  CARTAS.forEach((c) => {
    assert.ok(S.TEMAS[c.id] && S.TEMAS[c.id].length >= 1, c.id);
    S.TEMAS[c.id].forEach((t) => assert.ok(S.TEMA_TEXTO[t], `${c.id}: ${t}`));
    assert.ok(S.essencia(c).length > 3, c.id);
  });
  [...S.OPOSTOS, ...S.TRANSFORMACOES, ...S.RUPTURAS].forEach(([a, b]) => { assert.ok(S.TEMA_TEXTO[a] && S.TEMA_TEXTO[b], `${a}/${b}`); });
  Object.values(S.TEMAS_DOS_NUMEROS).flat().forEach((t) => assert.ok(S.TEMA_TEXTO[t], t));
});

test('alquimias curadas: cartas existentes, tipos válidos, leituras próprias', () => {
  CURADAS.forEach((c) => {
    c.cartas.forEach((id) => assert.ok(obterCarta(id), id));
    assert.ok(ROTULO_TIPO[c.tipo], c.tipo);
    assert.ok(c.leitura.length > 80);
  });
});

// ---------------------------------------------------------------- combinações
test('Torre + Estrela + Mago em sequência: síntese alquímica, não soma de significados', () => {
  const t = mesaFixa('tres-cartas', [['maior-16-torre'], ['maior-17-estrela'], ['maior-01-mago']]);
  const d = dossieDe(t);
  const curada = d.combinacoes.relacoes.find((r) => r.posicoes.length === 3);
  assert.ok(curada, 'a tríade deveria ser reconhecida');
  assert.equal(curada.tipo, 'transformacao');
  assert.match(curada.leitura, /desconstrução/);
  assert.match(curada.leitura, /Não é ruptura, esperança e iniciativa em separado/);
  assert.ok(d.combinacoes.arco, 'o arco narrativo de três tempos deveria ser identificado');
});

test('ordem importa: Mago, Estrela, Torre não produzem a tríade de reconstrução', () => {
  const t = mesaFixa('tres-cartas', [['maior-01-mago'], ['maior-17-estrela'], ['maior-16-torre']]);
  const d = dossieDe(t);
  assert.ok(!d.combinacoes.relacoes.some((r) => r.posicoes.length === 3));
});

test('os 12 tipos de relação existem e aparecem em mesas reais', () => {
  assert.deepEqual(Object.keys(ROTULO_TIPO).sort(), ['bloqueio', 'causa-consequencia', 'complementacao', 'continuidade', 'contradicao', 'espelhamento', 'progressao', 'reforco', 'resolucao', 'ruptura', 'transformacao', 'transicao'].sort());
  const vistos = new Set();
  for (let i = 0; i < 400 && vistos.size < 12; i += 1) {
    const mesaId = ['cruz-celta', 'tarot-online', 'previsao-anual', 'amor', 'carreira', 'tres-cartas'][i % 6];
    const p = tiragens.prepararTiragem({ mesaId });
    const tir = tiragens.concluirTiragem({ tiragemId: p.tiragemId, monte: i % 3 });
    const r = regrasDaMesa(mesaId, tir.cartas.map((c) => c.posicaoId));
    analisarCombinacoes(prepararCartas(tir, r), r, tir.id).relacoes.forEach((x) => vistos.add(x.tipo));
  }
  assert.ok(vistos.size >= 11, `tipos observados: ${[...vistos].join(', ')}`);
});

test('mesma carta, outra posição: interpretação diferente', () => {
  const a = comporLeitura(dossieDe(mesaFixa('tres-cartas', [['maior-16-torre'], ['copas-02-dois'], ['ouros-09-nove']])));
  const b = comporLeitura(dossieDe(mesaFixa('tres-cartas', [['copas-02-dois'], ['ouros-09-nove'], ['maior-16-torre']])));
  const torreA = a.leituras.find((l) => l.cartaId === 'maior-16-torre').texto;
  const torreB = b.leituras.find((l) => l.cartaId === 'maior-16-torre').texto;
  assert.notEqual(torreA, torreB);
  assert.match(torreA, /O que ficou para trás/); // responde à pergunta do passado
  assert.match(torreB, /Para onde a situação tende/); // responde à pergunta do futuro
  assert.match(torreA, /O que vem de trás|bagagem/);
  assert.match(torreB, /tendência|caminho tende/);
});

test('mesma carta e posição, pessoas diferentes: personalização pela numerologia', () => {
  const t = mesaFixa('amor', [['copas-05-cinco'], ['maior-14-temperanca'], ['copas-02-dois'], ['paus-04-quatro'], ['maior-18-lua'], ['espadas-06-seis']]);
  const maria = comporLeitura(dossieDe(t, MARIA)).leituras.find((l) => l.cartaId === 'maior-14-temperanca').texto;
  const jose = comporLeitura(dossieDe(t, JOSE)).leituras.find((l) => l.cartaId === 'maior-14-temperanca').texto;
  assert.notEqual(maria, jose);
  assert.match(maria, /arcano anual/); // A Temperança é o arcano anual de Maria em 2026
  assert.ok(!/arcano anual/.test(jose));
});

// ---------------------------------------------------------------- invertidas
test('invertidas: doze modos, nenhum descrito como "oposto"', () => {
  assert.equal(Object.keys(MODOS).length, 12);
  Object.keys(MODOS).forEach((m) => { assert.ok(!/oposto|contrário|negativ/i.test(textoDoModo(m, 'x', 0) + textoDoModo(m, 'x', 1))); });
});

test('invertidas: o modo depende da carta, da posição e do conjunto', () => {
  const t = mesaFixa('cruz-celta', [['maior-04-imperador'], ['paus-01-as', true], ['espadas-10-dez', true], ['espadas-09-nove', true], ['copas-01-as'], ['maior-19-sol', true], ['ouros-01-as'], ['copas-03-tres'], ['maior-17-estrela', true], ['ouros-05-cinco']]);
  const d = dossieDe(t);
  const modo = (id) => d.cartas.find((c) => c.cartaId === id).invertidaAnalise.modo;
  assert.ok(['liberacao', 'superacao'].includes(modo('espadas-10-dez')), modo('espadas-10-dez')); // carta pesada na base
  assert.ok(['liberacao', 'superacao'].includes(modo('espadas-09-nove')), modo('espadas-09-nove')); // carta pesada no passado
  assert.ok(['bloqueio', 'atraso', 'potencial'].includes(modo('maior-19-sol')), modo('maior-19-sol')); // luminosa no futuro
  assert.ok(['bloqueio', 'resistencia', 'mal-direcionada'].includes(modo('paus-01-as')), modo('paus-01-as')); // fogo no desafio
});

// ---------------------------------------------------------------- composição
test('composição: Maiores, naipe, repetições, sequência, cortes e invertidas', () => {
  const d = dossieDe(mesaFixa('cruz-celta', [['espadas-03-tres', true], ['espadas-04-quatro', true], ['espadas-05-cinco', true], ['copas-03-tres', true], ['espadas-12-cavaleiro', true], ['copas-13-rainha', true], ['espadas-14-rei'], ['espadas-01-as'], ['maior-16-torre'], ['paus-03-tres']]));
  const chaves = d.composicao.observacoes.map((o) => o.chave);
  ['naipe', 'repeticao-3', 'sequencia', 'cortes', 'invertidas'].forEach((k) => assert.ok(chaves.includes(k), `${k} em ${chaves.join(',')}`));
  const d2 = dossieDe(mesaFixa('tarot-online', [['maior-00-louco'], ['maior-13-morte'], ['maior-21-mundo'], ['maior-10-roda'], ['maior-06-enamorados'], ['copas-02-dois'], ['paus-08-oito'], ['maior-17-estrela']]));
  assert.ok(d2.composicao.observacoes.some((o) => o.chave === 'maiores'));
});

test('ausência de elemento não é tratada como deficiência', () => {
  for (let i = 0; i < 200; i += 1) {
    const p = tiragens.prepararTiragem({ mesaId: 'cruz-celta' });
    const t = tiragens.concluirTiragem({ tiragemId: p.tiragemId, monte: 1 });
    const aus = dossieDe(t).composicao.observacoes.find((o) => o.chave === 'ausencia');
    if (aus) { assert.match(aus.texto, /não indica falta/); return; }
  }
});

// ---------------------------------------------------------------- numerologia
test('numerologia: convergência pelo arcano pessoal aprofunda; sem pessoa, nada é forçado', () => {
  const t = mesaFixa('amor', [['maior-05-hierofante'], ['maior-14-temperanca'], ['copas-02-dois'], ['paus-04-quatro'], ['maior-18-lua'], ['espadas-06-seis']]);
  const d = dossieDe(t, MARIA);
  assert.ok(d.numerologia.itens.some((x) => x.indicador === 'arcanoNascimento' && x.tipo === 'convergencia')); // Hierofante
  assert.ok(d.numerologia.itens.some((x) => x.indicador === 'arcanoAnual')); // Temperança
  const semPessoa = dossieDe(t);
  assert.equal(semPessoa.numerologia.disponivel, false);
  assert.deepEqual(semPessoa.numerologia.itens, []);
  assert.ok(d.numerologia.itens.length <= Math.ceil(t.cartas.length * 0.6), 'a numerologia não pode dominar a leitura');
});

// ---------------------------------------------------------------- responsabilidade
test('guardas: cada regra de responsabilidade é detectada', () => {
  const casos = {
    determinismo: 'Com certeza isso vai acontecer em março.',
    saude: 'Essa carta mostra uma doença no seu caminho.',
    morte: 'Alguém próximo vai morrer.',
    gravidez: 'Vejo uma gravidez chegando.',
    traicao: 'Há uma traição acontecendo.',
    crime: 'Você será vítima de um crime.',
    garantia: 'Você vai ganhar o processo.',
    dependencia: 'Não tome nenhuma decisão sem me consultar.',
    medo: 'Há um trabalho feito contra você; compre a limpeza.',
    tratamento: 'Olha, queridinha, presta atenção.',
    motivacional: 'Acredite em você, o universo conspira!',
    inventado: 'Seu marido está distante.',
  };
  Object.entries(casos).forEach(([regra, frase]) => {
    assert.ok(verificarTexto(frase).some((g) => g.regra === regra), `${regra} não detectada em "${frase}"`);
  });
  assert.deepEqual(verificarTexto('A Morte, aqui, fala de transformação e de um ciclo que termina.'), []);
});

test('guardas: as 78 fichas e todos os bancos de texto respeitam as regras', () => {
  CARTAS.forEach((c) => Object.entries(c.ficha).forEach(([k, v]) => {
    if (k === 'correspondenciasNumerologicas') return;
    const textos = k === 'relacoes' ? v.map((r) => r.nota) : [].concat(v);
    textos.forEach((t) => assert.deepEqual(verificarTexto(t), [], `${c.id}.${k}: ${t}`));
  }));
  CURADAS.forEach((c) => assert.deepEqual(verificarTexto(c.leitura), [], c.leitura));
});

test('persona: identidade e proibições presentes no system prompt', () => {
  const d = dossieDe(mesaFixa('amor', [['copas-01-as'], ['copas-02-dois'], ['copas-03-tres'], ['copas-09-nove'], ['copas-10-dez'], ['maior-17-estrela']]), MARIA);
  const s = identidade.montarSystemPrompt(d);
  ['Acolhedora', 'direta', 'queridinha', 'discurso motivacional', 'não determina morte, gravidez, traição', 'NÃO escolhe', 'Não afirme sentimentos'].forEach((x) => assert.ok(s.includes(x), x));
  const msg = identidade.montarMensagem(d);
  assert.ok(!/29\/11\/1990|Gonçalves|Conceição/.test(msg), 'dados pessoais completos não vão para a IA');
});

// ---------------------------------------------------------------- qualidade das leituras compostas
test('leitura composta passa no controle de qualidade em todas as mesas (com e sem numerologia)', async () => {
  for (const mesaId of Object.keys(MESAS)) {
    for (let i = 0; i < 6; i += 1) {
      const p = tiragens.prepararTiragem({ mesaId });
      const t = tiragens.concluirTiragem({ tiragemId: p.tiragemId, monte: i % 3 });
      const pessoa = i % 3 === 0 ? MARIA : i % 3 === 1 ? JOSE : [null, null];
      if (MESAS[mesaId].sazonal && !pessoa[0]) {
        await assert.rejects(() => motor.interpretarConsulta({ tiragem: t }), /exige nome completo/);
        continue;
      }
      const r = await motor.interpretarConsulta({ tiragem: t, nome: pessoa[0], dataNascimento: pessoa[1] });
      assert.deepEqual(r.interpretacao.avisos, [], `${mesaId}: ${r.interpretacao.avisos.join(' | ')}`);
      assert.equal(r.interpretacao.leituras.length, t.cartas.length);
      r.interpretacao.leituras.forEach((l) => {
        if (mesaId === 'portal-ano-novo') {
          // o Portal diz o recado da carta, sem o nome (o nome aparece ao lado da resposta)
          assert.ok(!new RegExp(`(^|[^\\p{L}])${l.nome.replace(/^(O|A) /, '')}(?![\\p{L}])`, 'u').test(l.texto), `${mesaId}: a resposta não deve citar o nome da carta (${l.nome})`);
          return;
        }
        assert.ok(mencionaCarta(l.texto, l.nome), `${mesaId}: a resposta precisa identificar a carta (${l.nome})`); // aceita contrações: "do Mago", "da Torre"
        if (l.invertida) assert.match(l.texto, /invertid[ao]/i);
      });
    }
  }
});

test('formato por modalidade: anual entrega trimestres; dia entrega carta única aprofundada', async () => {
  let p = tiragens.prepararTiragem({ mesaId: 'previsao-anual' });
  let t = tiragens.concluirTiragem({ tiragemId: p.tiragemId, monte: 0 });
  let r = await motor.interpretarConsulta({ tiragem: t, nome: MARIA[0], dataNascimento: MARIA[1] });
  assert.equal(r.interpretacao.agrupamentos.length, 4);
  assert.ok(r.interpretacao.secoes.includes('trimestres'));
  p = tiragens.prepararTiragem({ mesaId: 'tarot-do-dia' });
  t = tiragens.concluirTiragem({ tiragemId: p.tiragemId, monte: 0 });
  r = await motor.interpretarConsulta({ tiragem: t });
  assert.ok(r.interpretacao.leituras[0].texto.length >= 500);
});

test('modularidade: mesa futura sem configuração funciona com papéis deduzidos', () => {
  const regras = regrasDaMesa('mesa-que-ainda-nao-existe', ['passado', 'obstaculo', 'conselho', 'mes-03']);
  assert.deepEqual(regras.papeis, { passado: 'passado', obstaculo: 'desafio', conselho: 'conselho', 'mes-03': 'periodo' });
  assert.equal(regras.configurada, false);
  assert.ok(regras.entrega.secoes.includes('leituras'));
});

// ---------------------------------------------------------------- controle de qualidade sobre a IA
function respostaBoa(d) {
  const b = comporLeitura(d);
  return {
    narrativaCentral: b.narrativaCentral, leituras: b.leituras.map((l) => ({ posicaoId: l.posicaoId, texto: l.texto })),
    combinacoes: b.combinacoes.map((c) => ({ posicoes: c.posicoes, texto: c.texto })), numerologia: b.numerologia,
    agrupamentos: b.agrupamentos ? b.agrupamentos.map((g) => ({ id: g.id, texto: g.texto })) : undefined,
    sintese: b.sintese, conselho: b.conselho,
  };
}

test('qualidade: aprova uma resposta boa e reprova cada defeito', () => {
  const t = mesaFixa('amor', [['copas-05-cinco', true], ['maior-14-temperanca'], ['copas-02-dois'], ['paus-04-quatro'], ['maior-18-lua'], ['espadas-06-seis']]);
  const d = dossieDe(t);
  assert.deepEqual(verificarConsulta(respostaBoa(d), d).erros, []);

  const reprova = (mutar, padrao) => {
    const e = JSON.parse(JSON.stringify(respostaBoa(d)));
    mutar(e);
    const q = verificarConsulta(e, d);
    assert.equal(q.ok, false, `deveria reprovar: ${padrao}`);
    assert.ok(q.erros.some((x) => padrao.test(x)), `${padrao} não encontrado em ${q.erros.join(' | ')}`);
  };
  reprova((e) => { e.leituras[0].texto = e.leituras[0].texto.replace(/invertid[ao]/gi, 'deitada'); }, /não considera a inversão/);
  reprova((e) => { e.leituras[1].texto = `${e.leituras[1].texto} Aqui A Temperança aparece invertida, travando tudo.`; }, /trata como invertida/);
  reprova((e) => { e.leituras[2].texto = e.leituras[2].texto.replace(/Dois de Copas/g, 'esta carta'); }, /não identifica a carta/);
  reprova((e) => { e.leituras[3].texto = 'Curto demais.'; }, /rasa/);
  reprova((e) => { e.sintese += ' Com certeza vocês vão reatar.'; }, /garantido|garante/);
  reprova((e) => { e.conselho += ' Seu marido vai entender.'; }, /fatos pessoais/);
  reprova((e) => { e.narrativaCentral += ' Querida, presta atenção.'; }, /tratamento/);
  reprova((e) => { e.leituras[4].texto += ` ${e.leituras[0].texto.split('. ').slice(1, 3).join('. ')}.`; }, /repetida/);
  reprova((e) => { e.leituras.pop(); }, /sem resposta/);
});

test('motor: IA reprovada recebe as correções; o sorteio é preservado; a reserva é sempre válida', async () => {
  const p = tiragens.prepararTiragem({ mesaId: 'carreira' });
  const t = tiragens.concluirTiragem({ tiragemId: p.tiragemId, monte: 2 });
  const copia = JSON.stringify(t);
  const d = dossieDe(t, MARIA);
  const pedidos = [];
  let n = 0;
  const ia = async (pedido) => {
    pedidos.push(pedido);
    n += 1;
    const r = respostaBoa(d);
    if (n === 1) r.sintese += ' O universo conspira a seu favor e tudo vai dar certo.';
    return r;
  };
  const r = await motor.interpretarConsulta({ tiragem: t, nome: MARIA[0], dataNascimento: MARIA[1], interpretarComIA: ia });
  assert.equal(r.interpretacao.origem, 'ia');
  assert.equal(n, 2);
  assert.match(pedidos[1].mensagemUsuario, /motivacional/);
  assert.equal(JSON.stringify(t), copia);

  const sempreRuim = async () => ({ ...respostaBoa(d), sintese: 'Vejo uma gravidez chegando, com certeza.' });
  const r2 = await motor.interpretarConsulta({ tiragem: t, nome: MARIA[0], dataNascimento: MARIA[1], interpretarComIA: sempreRuim, tentativasIA: 2 });
  assert.equal(r2.interpretacao.origem, 'leitura-base');
  assert.equal(r2.interpretacao.qualidade.aprovada, true);
  assert.equal(JSON.stringify(t), copia);
});
