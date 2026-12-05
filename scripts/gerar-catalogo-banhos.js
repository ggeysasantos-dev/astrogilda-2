'use strict';
/**
 * Gera docs/CATALOGO-BANHOS.md: as 24 receitas completas para revisão e aprovação,
 * com a linha de aprovação pronta para copiar para src/banhos/aprovacoes.json.
 *   node scripts/gerar-catalogo-banhos.js
 */
const fs = require('fs');
const path = require('path');
const { RECEITAS, CATEGORIAS } = require('../src/banhos/receitas');
const { INGREDIENTES, REFERENCIAS, FAMILIAS } = require('../src/banhos/ingredientes');
const catalogo = require('../src/banhos/catalogo');

const L = [];
L.push('# Catálogo de banhos — Módulo 06 (para revisão e aprovação)', '');
L.push('> Gerado automaticamente por `node scripts/gerar-catalogo-banhos.js`. Não edite à mão: mudanças nas receitas são feitas em `src/banhos/receitas.js` e `src/banhos/ingredientes.js`.', '');
L.push('## Como aprovar', '');
L.push('1. Leia a receita inteira (ingredientes, quantidades, preparo, uso e cuidados). O ideal é que a revisão seja feita por um profissional habilitado (farmacêutico, fitoterapeuta ou dermatologista).');
L.push('2. Copie a linha "Aprovação" da receita para a lista `aprovacoes` de `src/banhos/aprovacoes.json`, preenchendo `aprovadoPor` e `data`.');
L.push('3. Se qualquer texto ou quantidade da receita mudar depois, a assinatura muda e a receita volta para "aguardando revisão" sozinha.', '');
L.push('Enquanto uma receita não estiver aprovada, ela **não é entregue** ao consulente: em produção, ele recebe a versão do ritual sem contato com a pele. Em modo de teste, as receitas aparecem marcadas como provisórias.', '');

const sit = catalogo.situacaoDoCatalogo();
L.push('## Situação', '', '| Receita | Categoria | Versão | Status |', '|---|---|---|---|');
sit.forEach((s) => L.push(`| ${s.id} — ${s.nome} | ${CATEGORIAS[s.categoria]} | ${s.versao} | ${s.status} |`));
L.push('');

L.push('## Ingredientes', '');
Object.values(INGREDIENTES).forEach((i) => {
  L.push(`### ${i.nome} — *${i.nomeBotanico}*`, '');
  L.push(`- **Família:** ${FAMILIAS[i.familia]}`);
  L.push(`- **Parte usada:** ${i.parte} · **Método:** ${i.metodo} · **Risco de irritação:** ${i.riscoIrritacao}`);
  L.push(`- **Correspondências simbólicas:** ${i.correspondencias.join(', ')}`);
  L.push(`- **Quantidade permitida por litro:** de ${i.quantidades.min} a ${i.quantidades.max} (${i.quantidades.unidade})`);
  L.push(`- **Contraindicações:** ${i.contraindicacoes.join(' ')}`);
  if (i.restricoes.length) L.push(`- **Restrições:** ${i.restricoes.join(' ')}`);
  L.push(`- **Alternativas:** ${i.alternativas.map((a) => INGREDIENTES[a].nome).join(', ') || '—'}`);
  L.push(`- **Referências:** ${i.referencias.map((r) => REFERENCIAS[r]).join(' · ')}`, '');
});

L.push('## Receitas', '');
Object.values(RECEITAS).forEach((r) => {
  const s = sit.find((x) => x.id === r.id);
  L.push(`### ${r.id} — ${r.nome}`, '');
  L.push(`**Categoria:** ${CATEGORIAS[r.categoria]} · **Versão:** ${r.versao} · **Status:** ${s.status} · **Risco de irritação da receita:** ${r.riscoIrritacao}`, '');
  L.push(`**Finalidade simbólica:** ${r.finalidadeSimbolica}`, '');
  L.push('**Ingredientes** (para ' + r.agua.texto + '):', '');
  r.ingredientes.forEach((i) => L.push(`- ${INGREDIENTES[i.id].nome}: ${i.quantidade}`));
  L.push('', `**Tempo de infusão:** ${r.tempoInfusao} minutos · **Temperatura de uso:** ${r.temperatura} · **Enxágue:** ${r.enxague}`, '');
  L.push('**Modo de preparo:**', '');
  r.preparo.forEach((p, k) => L.push(`${k + 1}. ${p}`));
  L.push('', '**Modo de utilização:**', '');
  r.uso.forEach((p, k) => L.push(`${k + 1}. ${p}`));
  L.push('', '**Cuidados e contraindicações:**', '');
  r.cuidados.forEach((c) => L.push(`- ${c}`));
  if (r.alternativas.length) L.push('', `**Alternativas:** ${r.alternativas.map((a) => `${INGREDIENTES[a.ingrediente].nome} → ${a.substitutos.map((x) => INGREDIENTES[x].nome).join(' ou ')}`).join('; ')}`);
  L.push('', '**Aprovação** (copiar para `src/banhos/aprovacoes.json`):', '', '```json');
  L.push(JSON.stringify({ receita: r.id, versao: r.versao, assinatura: s.assinatura, aprovadoPor: 'NOME E REGISTRO PROFISSIONAL', data: 'AAAA-MM-DD', observacoes: '' }));
  L.push('```', '');
});
L.push('## Referências gerais', '');
Object.entries(REFERENCIAS).forEach(([k, v]) => L.push(`- **${k}** — ${v}`));
L.push('', 'As referências indicam as fontes usadas na triagem dos ingredientes. A conferência da monografia de cada planta faz parte da revisão profissional.');
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'CATALOGO-BANHOS.md'), `${L.join('\n')}\n`);
console.log('docs/CATALOGO-BANHOS.md gerado com', Object.keys(RECEITAS).length, 'receitas.');
