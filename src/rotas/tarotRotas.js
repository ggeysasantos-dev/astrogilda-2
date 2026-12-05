'use strict';
/**
 * Rotas do Módulo 02 — mesa de tarô.
 *
 * No server.js:
 *   const criarRotasTarot = require('./src/rotas/tarotRotas');
 *   const { criarInterpretadorAnthropic } = require('./src/tarot/ia-anthropic');
 *   app.use(criarRotasTarot({ interpretarComIA: criarInterpretadorAnthropic() }));
 *
 * Página: /mesa/  (parâmetros opcionais: ?mesa=amor&consulta=<id>  ou  ?tiragem=<id> para reabrir)
 */

const path = require('path');
const express = require('express');
const tiragens = require('../tarot/tiragens');
const registro = require('../tarot/registro');
const { obterMesa, listarMesas } = require('../tarot/mesas');
const { obterCarta, verificarImagens } = require('../tarot/baralho');
const { interpretarTiragem } = require('../tarot/interpretacao');
const numerologia = require('../numerologia');
const portal = require('../sazonal/portal-ano-novo');
const { gerarRelatorioPortal } = require('../relatorios/portal-ano-novo-pdf');
const relatorios = require('../relatorios/servico');
const arquivoRelatorios = require('../relatorios/arquivo');
const complementos = require('../relatorios/complementos');
const banhos = require('../banhos/servico');
const catalogoBanhos = require('../banhos/catalogo');
const cores = require('../cores/servico');

/** Rotas internas: só respondem com o cabeçalho X-Astrogilda-Admin igual a ASTROGILDA_ADMIN_TOKEN. */
function somenteAdmin(req, res, next) {
  const token = process.env.ASTROGILDA_ADMIN_TOKEN;
  if (!token || req.get('X-Astrogilda-Admin') !== token) return res.status(404).json({ ok: false, erro: 'Não encontrado.' });
  return next();
}

/**
 * Entrega de PDF por link temporário: o PDF fica na memória por 15 minutos e é baixado por um GET comum.
 * Isso funciona em qualquer navegador de celular e tablet (o download por "blob" falha em vários).
 * O link é aleatório e expira; o conteúdo não é gravado em disco por aqui.
 */
const PDFS_TEMPORARIOS = new Map();
function guardarPdfTemporario(pdf, nomeArquivo) {
  const agora = Date.now();
  for (const [k, v] of PDFS_TEMPORARIOS) if (v.expira < agora) PDFS_TEMPORARIOS.delete(k);
  while (PDFS_TEMPORARIOS.size > 60) PDFS_TEMPORARIOS.delete(PDFS_TEMPORARIOS.keys().next().value);
  const token = require('crypto').randomBytes(24).toString('hex');
  PDFS_TEMPORARIOS.set(token, { pdf, nomeArquivo, expira: agora + 15 * 60 * 1000 });
  return token;
}

/** Limite simples por IP para rotas que recebem nome e data (evita tentativas em massa). */
function limitador(maximo, janelaMs) {
  const contagem = new Map();
  return (req, res, next) => {
    const agora = Date.now();
    const ip = req.ip || (req.socket && req.socket.remoteAddress) || 'desconhecido';
    const r = contagem.get(ip) || { n: 0, inicio: agora };
    if (agora - r.inicio > janelaMs) { r.n = 0; r.inicio = agora; }
    r.n += 1;
    contagem.set(ip, r);
    if (contagem.size > 5000) contagem.clear();
    if (r.n > maximo) return res.status(429).json({ ok: false, erro: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.' });
    return next();
  };
}

/** Consultas sazonais: devolve { ok, motivo } conforme a época e as chaves de liberação. */
const SAZONAIS = { 'portal-ano-novo': portal };
function disponibilidadeDaMesa(mesa, agora = new Date()) {
  const s = mesa && mesa.sazonal && SAZONAIS[mesa.sazonal];
  return s ? s.disponibilidade(agora) : { disponivel: true };
}

const PASTA_PUBLICA = path.join(__dirname, '..', '..', 'public', 'mesa');

/**
 * @param {{
 *   interpretarComIA?: Function,
 *   exigirAcesso?: import('express').RequestHandler   // ex.: validação do token de compra
 * }} [opcoes]
 */
function criarRotasTarot(opcoes = {}) {
  const router = express.Router();
  const json = express.json({ limit: '20kb' });
  const jsonImagem = express.json({ limit: '9mb' });
  const acesso = typeof opcoes.exigirAcesso === 'function' ? opcoes.exigirAcesso : (req, res, next) => next();

  const imagens = verificarImagens({ conferirHash: false });
  if (!imagens.ok) console.warn('[tarot] Imagens de cartas ausentes:', imagens.problemas.slice(0, 5));

  // Exclusão LGPD: os registros de tiragem entram no mesmo mecanismo do Módulo 01.
  numerologia.privacidade.registrarApagador('tiragens', ({ idConsulta }) => {
    if (!idConsulta) return 0;
    const tiragemId = registro.tiragemDaConsulta(idConsulta);
    const rel = tiragemId ? arquivoRelatorios.apagar(tiragemId) + banhos.apagar(tiragemId) + cores.apagar(tiragemId) : 0; // relatório, histórico, banhos e cores
    return rel + registro.apagarConsulta(idConsulta);
  });
  const limiteDados = limitador(30, 10 * 60 * 1000);
  // Módulo 06 → Módulo 05: o relatório lê os banhos guardados (e nunca os altera)
  complementos.registrar('banhos', ({ tiragem }) => banhos.paraCliente(banhos.carregar(tiragem.id)));
  // Módulo 07 → Módulo 05: o relatório lê as cores guardadas (e nunca as altera)
  complementos.registrar('cores', ({ tiragem }) => cores.paraCliente(cores.carregar(tiragem.id)));

  // Páginas, estilos, scripts e cenários: o navegador sempre confere se há versão nova
  // (assim uma atualização aparece na hora). As imagens das cartas não mudam: ficam guardadas por 7 dias.
  router.use('/mesa', express.static(PASTA_PUBLICA, {
    index: 'index.html',
    setHeaders(res, arquivo) {
      if (/[\\/]baralho[\\/]/.test(arquivo)) res.setHeader('Cache-Control', 'public, max-age=604800');
      else res.setHeader('Cache-Control', 'no-cache');
    },
  }));

  const responderErro = (res, e, status = 400) => res.status(status).json({ ok: false, erro: e.message || String(e) });

  router.get('/api/tarot/mesas', (req, res) => {
    const agora = new Date();
    const mesas = listarMesas().map((m) => {
      const completa = obterMesa(m.id);
      return completa && completa.sazonal ? { ...m, sazonal: completa.sazonal, disponivel: disponibilidadeDaMesa(completa, agora).disponivel } : m;
    });
    return res.json({ ok: true, mesas });
  });

  router.get('/api/tarot/mesas/:id', (req, res) => {
    const mesa = obterMesa(req.params.id);
    if (!mesa) return res.status(404).json({ ok: false, erro: 'Mesa não encontrada.' });
    return res.json({ ok: true, mesa, disponibilidade: disponibilidadeDaMesa(mesa) });
  });

  router.get('/api/tarot/cartas/:id', (req, res) => {
    const carta = obterCarta(req.params.id);
    if (!carta) return res.status(404).json({ ok: false, erro: 'Carta não encontrada.' });
    return res.json({ ok: true, carta });
  });

  router.post('/api/tarot/preparar', json, acesso, (req, res) => {
    try {
      const { mesaId, idConsulta } = req.body || {};
      const disp = disponibilidadeDaMesa(obterMesa(mesaId));
      if (!disp.disponivel) return res.status(403).json({ ok: false, erro: disp.motivo || 'Consulta indisponível no momento.' });
      return res.json({ ok: true, ...tiragens.prepararTiragem({ mesaId, idConsulta }) });
    } catch (e) { return responderErro(res, e); }
  });

  router.post('/api/tarot/cortar', json, acesso, (req, res) => {
    try {
      const { tiragemId, monte } = req.body || {};
      const tiragem = tiragens.concluirTiragem({ tiragemId, monte: Number(monte) });
      return res.json({ ok: true, tiragem });
    } catch (e) { return responderErro(res, e); }
  });

  router.get('/api/tarot/tiragens/:id', (req, res) => {
    try {
      const tiragem = registro.carregarTiragem(req.params.id);
      if (!tiragem) return res.status(404).json({ ok: false, erro: 'Tiragem não encontrada.' });
      return res.json({ ok: true, tiragem, interpretacao: registro.carregarInterpretacao(req.params.id) });
    } catch (e) { return responderErro(res, e, 409); }
  });

  router.post('/api/tarot/interpretar', json, acesso, async (req, res) => {
    try {
      const { tiragemId, nome, dataNascimento } = req.body || {};
      const tiragem = registro.carregarTiragem(tiragemId);
      if (!tiragem) return res.status(404).json({ ok: false, erro: 'Tiragem não encontrada.' });
      const conferencia = tiragens.verificarTiragem(tiragem);
      if (!conferencia.ok) return res.status(409).json({ ok: false, erro: 'Registro inconsistente.', detalhes: conferencia.erros });

      if (nome || dataNascimento) {
        const v = numerologia.validarConsulente({ nome, dataNascimento });
        if (!v.ok) return res.status(422).json({ ok: false, erros: v.erros });
      }
      const existente = registro.carregarInterpretacao(tiragemId);
      const r = await interpretarTiragem({
        tiragem, nome, dataNascimento,
        interpretarComIA: existente ? null : opcoes.interpretarComIA,
      });
      const interpretacao = existente || r.interpretacao;
      if (!existente) registro.salvarInterpretacao(tiragemId, interpretacao);
      return res.json({ ok: true, interpretacao, identificacao: r.identificacao });
    } catch (e) {
      if (e instanceof numerologia.ErroValidacao) return res.status(422).json({ ok: false, erros: e.erros });
      return responderErro(res, e, e.status || 500);
    }
  });

  /**
   * Relatório em PDF.
   *   formato "termico" → recibo de 80 mm (Módulo 04, impressora da feira)
   *   formato "a4" (padrão) → relatório personalizado completo (Módulo 05), guardado como original
   * O nome completo e a data não ficam gravados (LGPD): o app envia de novo a cada pedido.
   * Corpo: { nome, dataNascimento, formato?, baixar? }
   */
  router.post('/api/tarot/tiragens/:id/relatorio', json, limiteDados, acesso, async (req, res) => {
    try {
      const { nome, dataNascimento, formato, baixar } = req.body || {};
      const v = numerologia.validarConsulente({ nome, dataNascimento });
      if (!v.ok) return res.status(422).json({ ok: false, erros: v.erros });
      let pdf;
      let nomeArquivo;
      if (formato === 'termico') {
        const tiragem = registro.carregarTiragem(req.params.id);
        if (!tiragem) return res.status(404).json({ ok: false, erro: 'Tiragem não encontrada.' });
        const interpretacao = registro.carregarInterpretacao(req.params.id);
        if (!interpretacao) return res.status(409).json({ ok: false, erro: 'A leitura ainda não foi feita.' });
        if (interpretacao.formato !== 'portal-ano-novo') return res.status(400).json({ ok: false, erro: 'Relatório disponível apenas para o Portal de Ano Novo.' });
        pdf = await gerarRelatorioPortal({ tiragem, interpretacao, nomeCompleto: String(nome).trim().replace(/\s+/g, ' '), dataNascimento, formato: 'termico' });
        nomeArquivo = `astrogilda-portal-${tiragem.id.slice(0, 8)}-80mm.pdf`;
        res.setHeader('X-Astrogilda-Relatorio', 'termico');
      } else {
        const r = await relatorios.obterRelatorio({ tiragemId: req.params.id, nome, dataNascimento });
        pdf = r.pdf;
        nomeArquivo = `${(r.meta.titulo || 'Astrogilda').split(' — ')[0].replace(/[^A-Za-z0-9 ]/g, '').trim().replace(/ /g, '-')}-Astrogilda.pdf`;
        res.setHeader('X-Astrogilda-Relatorio', r.meta.provisorio ? 'provisorio' : 'original');
        if (r.meta.provisorio) res.setHeader('X-Astrogilda-Pendencias', encodeURIComponent(r.meta.pendentes.slice(0, 3).join(' | ')));
      }
      if ((req.body || {}).link) {
        const token = guardarPdfTemporario(pdf, nomeArquivo);
        return res.json({ ok: true, url: `/api/relatorios/arquivo/${token}`, nomeArquivo, tipo: res.getHeader('X-Astrogilda-Relatorio') || null });
      }
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Cache-Control', 'private, no-store');
      res.setHeader('Content-Disposition', `${baixar ? 'attachment' : 'inline'}; filename="${nomeArquivo}"`);
      return res.send(pdf);
    } catch (e) {
      if (e instanceof numerologia.ErroValidacao) return res.status(422).json({ ok: false, erros: e.erros });
      return res.status(e.status || 500).json({ ok: false, erro: e.message || String(e), detalhes: e.detalhes });
    }
  });

  /**
   * Módulo 06 — Banhos personalizados.
   * POST prepara (uma vez por consulta) com { nome, dataNascimento, restricoes? }.
   * restricoes = { alergiaFamilias: ['asteraceae'|'lamiaceae'|'rosaceae'|'lauraceae'|'poaceae'|'malvaceae'],
   *                alergiaIngredientes: [ids], peleSensivel, gestacaoOuAmamentacao, peleLesionadaOuDermatite, semContatoComPele }
   * As restrições não são gravadas.
   */
  router.post('/api/tarot/tiragens/:id/banhos', json, limiteDados, acesso, (req, res) => {
    try {
      const { nome, dataNascimento, restricoes } = req.body || {};
      const r = banhos.preparar({ tiragemId: req.params.id, nome, dataNascimento, restricoes });
      return res.json({ ok: true, novo: r.novo, banhos: banhos.paraCliente(r.banhos) });
    } catch (e) { return res.status(e.status || 500).json({ ok: false, erro: e.message, detalhes: e.detalhes }); }
  });
  router.get('/api/tarot/tiragens/:id/banhos', (req, res) => {
    try {
      const b = banhos.carregar(req.params.id);
      if (!b) return res.status(404).json({ ok: false, erro: 'Os banhos desta consulta ainda não foram preparados.' });
      return res.json({ ok: true, banhos: banhos.paraCliente(b) });
    } catch (e) { return responderErro(res, e, e.status || 500); }
  });
  /**
   * Módulo 07 — Cores da sorte. POST { nome, dataNascimento, horaNascimento?, cidadeNascimento? }.
   * Horário e cidade são aceitos, mas não usados nem gravados (a metodologia não calcula os pilares de BaZi).
   */
  router.post('/api/tarot/tiragens/:id/cores', json, limiteDados, acesso, (req, res) => {
    try {
      const { nome, dataNascimento, horaNascimento, cidadeNascimento } = req.body || {};
      const r = cores.preparar({ tiragemId: req.params.id, nome, dataNascimento, horaNascimento, cidadeNascimento });
      return res.json({ ok: true, novo: r.novo, cores: cores.paraCliente(r.cores) });
    } catch (e) { return res.status(e.status || 500).json({ ok: false, erro: e.message, detalhes: e.detalhes }); }
  });
  router.get('/api/tarot/tiragens/:id/cores', (req, res) => {
    try {
      const c = cores.carregar(req.params.id);
      if (!c) return res.status(404).json({ ok: false, erro: 'As cores desta consulta ainda não foram preparadas.' });
      return res.json({ ok: true, cores: cores.paraCliente(c) });
    } catch (e) { return responderErro(res, e, e.status || 500); }
  });
  router.get('/api/admin/cores/:id/rastreabilidade', somenteAdmin, (req, res) => {
    const x = cores.explicar(req.params.id);
    return x ? res.json({ ok: true, ...x }) : res.status(404).json({ ok: false, erro: 'Sem cores para esta consulta.' });
  });
  router.get('/api/admin/banhos/catalogo', somenteAdmin, (req, res) => res.json({ ok: true, receitas: catalogoBanhos.situacaoDoCatalogo() }));
  router.get('/api/admin/banhos/:id/motivos', somenteAdmin, (req, res) => {
    const x = banhos.explicar(req.params.id);
    return x ? res.json({ ok: true, ...x }) : res.status(404).json({ ok: false, erro: 'Sem banhos para esta consulta.' });
  });

  /** Download do PDF preparado (link temporário). ?baixar=1 força o download; sem ele, abre no navegador. */
  router.get('/api/relatorios/arquivo/:token', (req, res) => {
    const item = PDFS_TEMPORARIOS.get(String(req.params.token || ''));
    if (!item || item.expira < Date.now()) {
      return res.status(410).type('html').send('<p style="font-family:sans-serif;padding:24px">Este link expirou. Volte à consulta e peça o relatório de novo.</p>');
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Content-Length', item.pdf.length);
    res.setHeader('Content-Disposition', `${req.query.baixar ? 'attachment' : 'inline'}; filename="${item.nomeArquivo}"`);
    return res.end(item.pdf);
  });

  /** Histórico de relatórios do consulente (identificado por nome completo + data de nascimento). */
  router.post('/api/relatorios/historico', json, limiteDados, acesso, (req, res) => {
    try {
      const { nome, dataNascimento } = req.body || {};
      const v = numerologia.validarConsulente({ nome, dataNascimento });
      if (!v.ok) return res.status(422).json({ ok: false, erros: v.erros });
      return res.json({ ok: true, consultas: relatorios.historico(nome, dataNascimento) });
    } catch (e) { return responderErro(res, e, 500); }
  });

  router.post('/api/tarot/tiragens/:id/imagem', jsonImagem, (req, res) => {
    try {
      if (!registro.carregarTiragem(req.params.id)) return res.status(404).json({ ok: false, erro: 'Tiragem não encontrada.' });
      const m = String((req.body || {}).png || '').match(/^data:image\/png;base64,([A-Za-z0-9+/=]+)$/);
      if (!m) return res.status(400).json({ ok: false, erro: 'Envie a imagem em PNG (data URL).' });
      registro.salvarImagem(req.params.id, Buffer.from(m[1], 'base64'));
      return res.json({ ok: true, url: `/api/tarot/tiragens/${req.params.id}/imagem` });
    } catch (e) { return responderErro(res, e); }
  });

  router.get('/api/tarot/tiragens/:id/imagem', (req, res) => {
    try {
      const arq = registro.caminhoImagem(req.params.id);
      if (!arq) return res.status(404).json({ ok: false, erro: 'Imagem ainda não gerada.' });
      return res.sendFile(arq);
    } catch (e) { return responderErro(res, e); }
  });

  return router;
}

module.exports = criarRotasTarot;
