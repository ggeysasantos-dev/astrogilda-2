'use strict';
/**
 * ASTROGILDA 2.0 — servidor (Railway).
 *
 * Variáveis no Railway (Settings → Variables):
 *   ANTHROPIC_API_KEY              chave da IA (sem ela, a leitura é composta pelo próprio sistema)
 *   ASTROGILDA_DADOS_DIR=/data     pasta do Volume (consultas, relatórios, banhos, cores)
 *   ASTROGILDA_SEGREDO_RELATORIOS  texto longo e aleatório (não trocar depois)
 *   ASTROGILDA_PSEUDONIMO_SEGREDO  texto longo e aleatório
 *   ASTROGILDA_ADMIN_TOKEN         texto longo e aleatório (rotas internas)
 *   ASTROGILDA_PORTAL_TESTE=1      só no serviço de testes
 */
const path = require('path');
const express = require('express');
const criarRotasNumerologia = require('./src/rotas/numerologiaRotas');
const criarRotasTarot = require('./src/rotas/tarotRotas');
const { criarInterpretadorAnthropic } = require('./src/tarot/ia-anthropic');

const app = express();
app.set('trust proxy', 1); // Railway: o IP real do visitante vem no cabeçalho do proxy

app.use('/js', express.static(path.join(__dirname, 'public', 'js'), { maxAge: '1d' }));
app.use(criarRotasNumerologia());
app.use(criarRotasTarot({ interpretarComIA: criarInterpretadorAnthropic() }));

app.get('/', (req, res) => res.redirect('/mesa/'));
// /saude mostra se a IA está ligada (sem revelar a chave) — útil para conferir o Railway
app.get('/saude', (req, res) => {
  let pdf = true;
  try { require('pdfkit'); } catch (e) { pdf = `não carrega: ${e.message}`.slice(0, 300); }
  res.json({ ok: true, node: process.version, pdf, ia: Boolean(process.env.ANTHROPIC_API_KEY), modelo: process.env.ASTROGILDA_MODELO_IA || 'claude-sonnet-5-5' });
});

const porta = process.env.PORT || 3000;
app.listen(porta, () => console.log(`Astrogilda no ar na porta ${porta} — abra /mesa/`));
