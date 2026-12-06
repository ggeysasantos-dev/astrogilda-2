'use strict';
/**
 * Módulo 05 — Relatório personalizado em PDF. Itens das seções 4 a 16 da especificação.
 */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const DADOS = fs.mkdtempSync(path.join(os.tmpdir(), 'astro-m05-'));
process.env.ASTROGILDA_DADOS_DIR = DADOS;

let temPdfkit = true;
try { require.resolve('pdfkit'); } catch (e) { temPdfkit = false; }
let temPdftotext = true;
try { execFileSync('pdftotext', ['-v'], { stdio: 'ignore' }); } catch (e) { temPdftotext = false; }

const tiragens = require('../src/tarot/tiragens');
const registro = require('../src/tarot/registro');
const motor = require('../src/alquimia/motor');
const complementos = require('../src/relatorios/complementos');
const fx = require('./fixtures/complementos-exemplo');

const PESSOA = { nome: 'Maria da Conceição Gonçalves', dataNascimento: '29/11/1990' };
const PERGUNTAS = [
  'Qual lição eu deveria levar junto comigo para o próximo ano?',
  'Pelo que eu deveria ser mais grato no ano passado?',
  'Do que eu deveria abrir mão para ter um bom novo começo no próximo ano?',
  'Quais são as novas oportunidades que me aguardam no próximo ano?',
  'Em que eu deveria focar no próximo ano?',
  'Conselho para o próximo ano.',
];

async function consultaPronta(monte = 1) {
  const p = tiragens.prepararTiragem({ mesaId: 'portal-ano-novo' });
  const t = tiragens.concluirTiragem({ tiragemId: p.tiragemId, monte, agora: new Date('2026-12-05T15:00:00-03:00') });
  const { interpretacao } = await motor.interpretarConsulta({ tiragem: t, ...PESSOA });
  registro.salvarInterpretacao(t.id, interpretacao);
  return { tiragem: registro.carregarTiragem(t.id), interpretacao };
}
const texto = (pdf) => {
  const arq = path.join(DADOS, `t-${Date.now()}-${Math.random()}.pdf`);
  fs.writeFileSync(arq, pdf);
  return execFileSync('pdftotext', [arq, '-']).toString().replace(/\s+/g, ' ');
};

test('motor: afirmação em 1ª pessoa; conselho final diz o que as cartas disseram, sem citar o nome delas', async () => {
  const { tiragem, interpretacao: it } = await consultaPronta();
  assert.match(it.afirmacao, /^Eu /);
  assert.ok(!/garant|com certeza/i.test(it.afirmacao));
  tiragem.cartas.forEach((c) => assert.ok(!it.conselhoFinal.includes(c.nome), `o conselho cita ${c.nome}`));
  assert.ok(/ano pessoal \d+/.test(it.conselhoFinal), 'o conselho traz o ano pessoal');
  // o conselho final é uma conversa nova: não repete as frases das respostas
  it.leituras.forEach((l) => l.texto.split(/(?<=\.)\s+/).filter((f) => f.length > 60).forEach((f) => assert.ok(!it.conselhoFinal.includes(f), `o conselho repete: ${f}`)));
  assert.ok(/ano pessoal/.test(it.conselhoFinal));
  assert.ok(!/com carinho/i.test(it.conselhoFinal), 'a assinatura é do relatório');
  assert.deepStrictEqual(it.avisos, []);
});

test('contratos dos Módulos 06 e 07: exemplo válido passa; incompleto é barrado; cor fora da paleta é barrada', () => {
  assert.deepStrictEqual(complementos.validarBanhos(fx.banhos), []);
  assert.deepStrictEqual(complementos.validarCores(fx.cores), []);
  const semQtd = JSON.parse(JSON.stringify(fx.banhos));
  delete semQtd.limpeza.ingredientes[0].quantidade;
  assert.ok(complementos.validarBanhos(semQtd).some((e) => /quantidade/.test(e)));
  const corEstranha = JSON.parse(JSON.stringify(fx.cores));
  corEstranha.combinacoes[0].cores.push('#123456');
  assert.ok(complementos.validarCores(corEstranha).some((e) => /não pertence à paleta/.test(e)));
});

test('relatório completo: ordem, identificação, perguntas, cartas, banhos, cores, palavra, afirmação, conselho e assinatura', { skip: !temPdfkit || !temPdftotext }, async () => {
  complementos.limpar();
  complementos.registrar('banhos', async () => fx.banhos);
  complementos.registrar('cores', async () => fx.cores);
  const servico = require('../src/relatorios/servico');
  const { tiragem, interpretacao: it } = await consultaPronta(2);
  const r = await servico.obterRelatorio({ tiragemId: tiragem.id, ...PESSOA });
  assert.strictEqual(r.original, true);
  const t = texto(r.pdf);
  const ordem = [
    'ASTROGILDA', 'Meu Portal 2027', 'O que fica, o que vai e o que vem.', PESSOA.nome, '29/11/1990', tiragem.dataConsulta, 'Portal de Ano Novo', '2026 → 2027',
    'Sua mesa de tarô', 'O ciclo que se encerra', ...PERGUNTAS.slice(0, 3), 'O ciclo que se inicia', ...PERGUNTAS.slice(3),
    'Banho de limpeza e renovação', 'INGREDIENTES', 'MODO DE PREPARO', 'Banho de prosperidade e abertura de caminhos',
    'Suas cores de sorte para o novo ano', 'Sua paleta pessoal anual', 'Cores recomendadas por finalidade',
    'Sua palavra para 2027', it.palavraDoAno.palavra, 'Sua afirmação', 'Conselho final da Astrogilda', 'Com carinho, Astrogilda.',
  ];
  let pos = -1;
  ordem.forEach((s) => {
    const i = t.indexOf(s, pos + 1);
    assert.ok(i > pos, `fora de ordem ou ausente: "${s}"`);
    pos = i;
  });
  tiragem.cartas.forEach((c) => assert.ok(t.includes(c.nome), `carta ausente: ${c.nome}`));
  fx.banhos.limpeza.ingredientes.forEach((i) => assert.ok(t.includes(i.nome) && t.includes(i.quantidade)));
  fx.cores.paleta.forEach((c) => assert.ok(t.includes(c.hex.toUpperCase())));
  assert.ok(/práticas simbólicas de reflexão e autoconhecimento/.test(t));
  assert.ok(/Página 2 de \d+/.test(t), 'numeração de páginas');
  assert.ok(!t.includes('Seção em preparação'));
});

test('integridade: o novo download devolve o mesmo arquivo; outra pessoa não abre; histórico lista; nada em claro no disco', { skip: !temPdfkit }, async () => {
  complementos.limpar();
  complementos.registrar('banhos', async () => fx.banhos);
  complementos.registrar('cores', async () => fx.cores);
  const servico = require('../src/relatorios/servico');
  const { tiragem } = await consultaPronta(0);
  const a = await servico.obterRelatorio({ tiragemId: tiragem.id, ...PESSOA });
  const b = await servico.obterRelatorio({ tiragemId: tiragem.id, nome: ' maria da  conceição gonçalves ', dataNascimento: '29/11/1990' });
  assert.strictEqual(b.novo, false);
  assert.ok(a.pdf.equals(b.pdf), 'o original precisa ser idêntico');
  await assert.rejects(() => servico.obterRelatorio({ tiragemId: tiragem.id, nome: 'Joana Maria Silva', dataNascimento: '29/11/1990' }), (e) => e.status === 403);
  assert.ok(servico.historico(PESSOA.nome, PESSOA.dataNascimento).some((h) => h.tiragemId === tiragem.id));
  assert.deepStrictEqual(servico.historico('Joana Maria Silva', '01/01/1990'), []);
  const varrer = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? varrer(path.join(d, e.name)) : [path.join(d, e.name)]));
  varrer(DADOS).filter((f) => !f.endsWith('.pdf')).forEach((f) => {
    const c = fs.readFileSync(f);
    assert.ok(!c.includes('Gonçalves') && !c.includes('29/11/1990'), `dado pessoal em claro: ${f}`);
  });
  // exclusão LGPD
  const arquivo = require('../src/relatorios/arquivo');
  assert.ok(arquivo.apagar(tiragem.id) >= 2);
  assert.strictEqual(arquivo.existeOriginal(tiragem.id), false);
});

test('controle de qualidade: dados de outra pessoa, consulta sem banhos/cores e PDF sem defeitos', { skip: !temPdfkit }, async () => {
  const servico = require('../src/relatorios/servico');
  const { verificarPDF } = require('../src/relatorios/qualidade-relatorio');
  const { gerarRelatorioCompleto } = require('../src/relatorios/relatorio-pdf');
  complementos.limpar();
  const { tiragem, interpretacao } = await consultaPronta(1);
  const salvo = process.env.ASTROGILDA_PORTAL_TESTE;
  delete process.env.ASTROGILDA_PORTAL_TESTE;
  await assert.rejects(() => servico.obterRelatorio({ tiragemId: tiragem.id, ...PESSOA }), (e) => e.status === 409 && e.detalhes.some((d) => /Módulo 06/.test(d)));
  await assert.rejects(() => servico.obterRelatorio({ tiragemId: tiragem.id, nome: 'José Ribamar Araújo', dataNascimento: '02/03/1962' }), (e) => e.status === 422);
  process.env.ASTROGILDA_PORTAL_TESTE = '1';
  const prov = await servico.obterRelatorio({ tiragemId: tiragem.id, ...PESSOA });
  assert.strictEqual(prov.meta.provisorio, true);
  assert.strictEqual(prov.original, false, 'provisório não vira original');
  if (salvo === undefined) delete process.env.ASTROGILDA_PORTAL_TESTE; else process.env.ASTROGILDA_PORTAL_TESTE = salvo;

  const r = await gerarRelatorioCompleto({
    tiragem, interpretacao, consulente: PESSOA, dataConsulta: tiragem.dataConsulta, criadoEm: new Date('2026-12-05T12:00:00Z'),
    titulo: { principal: 'Meu Portal 2027', subtitulo: 'O que fica, o que vai e o que vem.' }, complementos: fx,
  });
  assert.deepStrictEqual(verificarPDF(r.pdf, r.diagnostico), []);
  assert.ok(r.diagnostico.menorFonte >= 8);
  // arquivo truncado é detectado
  assert.ok(verificarPDF(r.pdf.subarray(0, r.pdf.length - 200), r.diagnostico).some((e) => /truncado/.test(e)));
  // sobreposição é detectada
  const diag = { ...r.diagnostico, caixas: [...r.diagnostico.caixas, { ...r.diagnostico.caixas.find((c) => c.pagina > 0 && c.tipo === 'titulo'), tipo: 'intruso' }] };
  assert.ok(verificarPDF(r.pdf, diag).some((e) => /sobreposição/.test(e)));
});

test('título do relatório acompanha o ano automaticamente', () => {
  const { tituloDoRelatorio } = require('../src/relatorios/servico');
  assert.deepStrictEqual(tituloDoRelatorio({ formato: 'portal-ano-novo', transicao: { anoNovo: 2028 } }), { principal: 'Meu Portal 2028', subtitulo: 'O que fica, o que vai e o que vem.' });
});
