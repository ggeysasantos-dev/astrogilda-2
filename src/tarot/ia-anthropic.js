'use strict';
/**
 * Conector opcional com a API da Anthropic (tool_use obrigatório).
 * Usa fetch nativo do Node 18+; nenhuma dependência nova.
 *
 *   const { criarInterpretadorAnthropic } = require('./src/tarot/ia-anthropic');
 *   const interpretarComIA = criarInterpretadorAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
 *
 * Se o app já tem um cliente da Anthropic configurado, você pode usar o seu: basta uma função
 * que receba { system, ferramenta, mensagemUsuario } e devolva o input da ferramenta.
 */

function criarInterpretadorAnthropic({
  apiKey = process.env.ANTHROPIC_API_KEY,
  modelo = process.env.ASTROGILDA_MODELO_IA || 'claude-sonnet-5-5',
  maxTokens = 12000,
  timeoutMs = 120000,
} = {}) {
  if (!apiKey) return null;
  return async function interpretarComIA({ system, ferramenta, mensagemUsuario }) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        signal: ctrl.signal,
        headers: {
          'content-type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: modelo,
          max_tokens: maxTokens,
          system,
          tools: [ferramenta],
          tool_choice: { type: 'tool', name: ferramenta.name },
          messages: [{ role: 'user', content: mensagemUsuario }],
        }),
      });
      if (!resp.ok) throw new Error(`API respondeu ${resp.status}`);
      const dados = await resp.json();
      const bloco = (dados.content || []).find((b) => b.type === 'tool_use' && b.name === ferramenta.name);
      if (!bloco) throw new Error('A resposta não trouxe a ferramenta esperada.');
      return bloco.input;
    } finally {
      clearTimeout(timer);
    }
  };
}

module.exports = { criarInterpretadorAnthropic };
