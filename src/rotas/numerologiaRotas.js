'use strict';
/**
 * Rotas HTTP do módulo numerológico.
 *
 * No server.js:
 *   const criarRotasNumerologia = require('./src/rotas/numerologiaRotas');
 *   app.use(criarRotasNumerologia({ exigirAdmin, verificarTitular }));
 *
 * Rotas:
 *   GET  /api/modalidades                 → quais modalidades estão ativas (para o menu)
 *   POST /api/numerologia/validar         → valida nome + data antes de iniciar a consulta
 *   POST /api/numerologia/perfil          → perfil completo (SÓ com exigirAdmin; diagnóstico)
 *   POST /api/privacidade/excluir-dados   → exclusão LGPD (SÓ com verificarTitular)
 */

const express = require('express');
const numerologia = require('../numerologia');
const { listarModalidades } = require('../config/modalidadesAtivas');

/**
 * @param {{
 *   exigirAdmin?: import('express').RequestHandler,
 *   verificarTitular?: (req) => Promise<{email?:string, token?:string, idConsulta?:string}|null>
 * }} [opcoes]
 */
function criarRotasNumerologia(opcoes = {}) {
  const router = express.Router();
  // Parser aplicado só nas rotas deste módulo (não interfere em webhooks e outras rotas do app).
  const json = express.json({ limit: '10kb' });

  router.get('/api/modalidades', (req, res) => {
    res.json({ ok: true, modalidades: listarModalidades() });
  });

  router.post('/api/numerologia/validar', json, (req, res) => {
    const { nome, dataNascimento } = req.body || {};
    const r = numerologia.validarConsulente({ nome, dataNascimento });
    // Não devolve dados calculados: só se está válido e as mensagens de erro.
    res.status(r.ok ? 200 : 422).json({ ok: r.ok, erros: r.erros });
  });

  if (typeof opcoes.exigirAdmin === 'function') {
    router.post('/api/numerologia/perfil', json, opcoes.exigirAdmin, (req, res) => {
      const { nome, dataNascimento, modalidade } = req.body || {};
      try {
        const perfil = numerologia.calcularPerfil({ nome, dataNascimento }, { modalidade });
        res.json({ ok: true, perfil });
      } catch (e) {
        if (e instanceof numerologia.ErroValidacao) return res.status(422).json({ ok: false, erros: e.erros });
        return res.status(500).json({ ok: false, erro: 'Falha ao calcular o perfil numerológico.' });
      }
    });
  }

  if (typeof opcoes.verificarTitular === 'function') {
    router.post('/api/privacidade/excluir-dados', json, async (req, res) => {
      try {
        const criterio = await opcoes.verificarTitular(req);
        if (!criterio) return res.status(403).json({ ok: false, erro: 'Não foi possível confirmar a titularidade dos dados.' });
        const relatorio = await numerologia.privacidade.apagarDadosDoTitular(criterio);
        return res.status(relatorio.ok ? 200 : 207).json({ ok: relatorio.ok, total: relatorio.total, executadoEm: relatorio.executadoEm });
      } catch (e) {
        return res.status(400).json({ ok: false, erro: e.message });
      }
    });
  }

  return router;
}

module.exports = criarRotasNumerologia;
