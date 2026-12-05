'use strict';
/**
 * ASTROGILDA 2.0 — Liga/desliga modalidades na interface SEM apagar dados.
 *
 * Saju e I Ching ficam desativados para NOVAS consultas. Históricos, PDFs já emitidos,
 * painéis administrativos e arquivos de dados continuam intactos.
 *
 * Para reativar uma modalidade no futuro: troque false por true (ou use a variável de
 * ambiente, ex.: ASTROGILDA_ATIVAR_SAJU=1 no Railway) — nenhum código precisa ser restaurado.
 */

function flag(nomeEnv, padrao) {
  const v = process.env[nomeEnv];
  if (v === undefined || v === '') return padrao;
  return ['1', 'true', 'sim', 'on'].includes(String(v).toLowerCase());
}

const MODALIDADES_ATIVAS = Object.freeze({
  tarot: true,
  numerologia: true, // camada complementar do tarô (não é vendida separadamente)
  sinastria: flag('ASTROGILDA_ATIVAR_SINASTRIA', true), // confirmar se continua no novo posicionamento
  mapaAstral: flag('ASTROGILDA_ATIVAR_MAPA_ASTRAL', true), // confirmar se continua no novo posicionamento
  iching: flag('ASTROGILDA_ATIVAR_ICHING', false),
  saju: flag('ASTROGILDA_ATIVAR_SAJU', false),
});

/**
 * Prefixos de rota de cada modalidade. AJUSTE aos caminhos reais do server.js.
 * Rotas de administração/histórico não devem constar aqui (continuam acessíveis).
 */
const PREFIXOS_ROTAS = Object.freeze({
  iching: ['/iching', '/i-ching', '/api/iching', '/api/i-ching'],
  saju: ['/saju', '/api/saju'],
  sinastria: ['/sinastria', '/api/sinastria'],
  mapaAstral: ['/mapa-astral', '/api/mapa-astral'],
});

/** Rotas que nunca são bloqueadas (histórico, admin, PDFs já gerados). */
const EXCECOES = [/^\/admin/i, /^\/api\/admin/i, /\/historico/i, /\.pdf$/i];

function modalidadeAtiva(id) {
  return MODALIDADES_ATIVAS[id] !== false;
}

/**
 * Middleware Express: bloqueia NOVAS consultas de modalidades desativadas.
 * Páginas HTML recebem redirecionamento para "/"; chamadas de API recebem 410 em JSON.
 */
function bloquearModalidadesInativas(req, res, next) {
  const caminho = req.path || req.url || '';
  if (EXCECOES.some((re) => re.test(caminho))) return next();
  const inativa = Object.entries(PREFIXOS_ROTAS).find(([id, prefixos]) => !modalidadeAtiva(id)
    && prefixos.some((p) => caminho === p || caminho.startsWith(`${p}/`) || caminho.startsWith(`${p}.`) || caminho.startsWith(`${p}?`)));
  if (!inativa) return next();
  if (caminho.startsWith('/api/')) {
    return res.status(410).json({ ok: false, erro: 'Esta modalidade não está mais disponível. A Astrogilda agora é especializada em tarô.' });
  }
  return res.redirect(302, '/');
}

/** Lista pública para o front-end esconder cartões de menu. */
function listarModalidades() {
  return Object.entries(MODALIDADES_ATIVAS).map(([id, ativa]) => ({ id, ativa }));
}

module.exports = {
  MODALIDADES_ATIVAS,
  PREFIXOS_ROTAS,
  modalidadeAtiva,
  bloquearModalidadesInativas,
  listarModalidades,
};
