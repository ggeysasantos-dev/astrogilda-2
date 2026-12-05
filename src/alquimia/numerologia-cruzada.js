'use strict';
/**
 * Alquimia entre tarô e numerologia.
 *
 * Função de cada indicador (Módulo 01) na leitura:
 *   caminho de vida → aprendizados · expressão → habilidades · alma → motivações
 *   personalidade → manifestação exterior · desafios → o que desenvolver · pináculos → fase de vida
 *   ano/mês/dia pessoal → período · arcanos pessoais → arquétipos
 *
 * Convergência (mesmo número, mesmo arcano ou temas em comum) aprofunda a leitura.
 * Divergência (temas opostos) vira tensão simbólica a explorar.
 * Sem relação relevante, nada é forçado: a lista fica vazia.
 * A numerologia nunca substitui o significado da carta.
 */

const S = require('./simbologia');
const { NUMEROS } = require('../numerologia/banco/numeros');
const { ANOS_PESSOAIS } = require('../numerologia/banco/ciclos');
const { raiz } = require('../numerologia/reducao');

const FUNCAO = Object.freeze({
  caminhoDeVida: 'os aprendizados da sua trajetória', expressao: 'as suas habilidades', alma: 'as suas motivações íntimas',
  personalidade: 'a forma como você se mostra', desafios: 'o que pede desenvolvimento nesta fase', pinaculos: 'a fase de vida que você atravessa',
  anoPessoalPeriodo: 'o clima do período consultado', anoPessoalAtual: 'o clima deste ano', anoPessoalAnterior: 'o ano que passou',
  anoPessoalSeguinte: 'o ano que vem', mesPessoal: 'o clima do mês', diaPessoal: 'o clima do dia',
  arcanoNascimento: 'o seu arquétipo pessoal', arcanoAnual: 'o arquétipo do seu ano', nascimento: 'um talento de nascença', maturidade: 'o que amadurece com o tempo',
});

const ROTULO_CURTO = Object.freeze({
  caminhoDeVida: 'caminho de vida', expressao: 'número de expressão', alma: 'número da alma', personalidade: 'número de personalidade',
  desafios: 'desafio numerológico atual', pinaculos: 'pináculo atual', anoPessoalPeriodo: 'ano pessoal', anoPessoalAtual: 'ano pessoal atual',
  anoPessoalAnterior: 'ano pessoal anterior', anoPessoalSeguinte: 'ano pessoal seguinte', mesPessoal: 'mês pessoal', diaPessoal: 'dia pessoal',
  arcanoNascimento: 'arcano de nascimento', arcanoAnual: 'arcano anual', nascimento: 'número de nascimento', maturidade: 'número de maturidade',
});

const SEMPRE = ['anoPessoalPeriodo', 'arcanoNascimento', 'arcanoAnual'];

function valorDoIndicador(chave, ind) {
  if (!ind) return null;
  if (chave === 'desafios' || chave === 'pinaculos') return ind.atual.valor;
  if (chave === 'arcanoNascimento' || chave === 'arcanoAnual') return ind.numero;
  return ind.valor;
}

function arquetipoDoNumero(v) {
  const n = NUMEROS[v] || NUMEROS[raiz(v)];
  return n ? n.arquetipo.replace(/ \(número mestre\)/, '') : null;
}

/**
 * @param {Array} cartasPrep
 * @param {object|null} perfil  saída de calcularPerfil (Módulo 01)
 * @param {string[]} indicadoresFoco
 */
function cruzarComNumerologia(cartasPrep, perfil, indicadoresFoco = []) {
  if (!perfil) return { disponivel: false, itens: [], porPosicao: {}, global: [], indicadores: [] };
  const I = perfil.indicadores;
  const chaves = [...new Set([...indicadoresFoco, ...SEMPRE])].filter((k) => I[k]);

  const indicadores = chaves.map((k) => {
    const v = valorDoIndicador(k, I[k]);
    const nome = (k === 'arcanoNascimento' || k === 'arcanoAnual') ? I[k].nome : null;
    return { chave: k, rotulo: ROTULO_CURTO[k], funcao: FUNCAO[k], valor: v, arcano: nome, arquetipo: nome ? null : arquetipoDoNumero(v), temas: nome ? [] : (S.TEMAS_DOS_NUMEROS[v] || []) };
  });

  const itens = [];
  const usoIndicador = {};
  const fecho = (chave, opcoes) => { const n = usoIndicador[chave] || 0; usoIndicador[chave] = n + 1; return n < opcoes.length ? opcoes[n] : ''; };
  cartasPrep.forEach((c) => {
    const candidatos = [];
    indicadores.forEach((ind) => {
      if (ind.arcano) {
        if (c.carta.arcanoId && c.carta.arcanoId === I[ind.chave].id) {
          candidatos.push({ tipo: 'convergencia', forca: 3, base: 'arcano', ind,
            texto: `${c.nome} é também o seu ${ind.rotulo}${ind.chave === 'arcanoAnual' ? ` de ${I.arcanoAnual.ano}` : ''}. Quando o arquétipo pessoal aparece na mesa, a mensagem de “${c.rotulo}” tende a ser central na consulta.` });
        }
        return;
      }
      if (!ind.valor) return;
      const n = c.numero;
      const mesmoNumero = n && (n === ind.valor || (raiz(n) === raiz(ind.valor) && (n > 9 || ind.valor > 9)));
      const comuns = c.temas.filter((t) => ind.temas.includes(t));
      const opostos = S.temasOpostos(c.temas, ind.temas);
      let forca = (mesmoNumero ? 2 : 0) + Math.min(2, comuns.length);
      if (forca >= 2) {
        const sobre = comuns.length ? comuns.map((t) => S.TEMA_TEXTO[t]).join(' e ') : null;
        candidatos.push({ tipo: 'convergencia', forca, base: mesmoNumero ? 'numero' : 'tema', ind,
          texto: mesmoNumero
            ? `${c.nome} vibra no ${n}, o mesmo número do seu ${ind.rotulo} (${ind.arquetipo}).${fecho(`n.${ind.chave}`, [` A carta e ${ind.funcao} falam a mesma língua, o que reforça o que ela diz em “${c.rotulo}”.`, ` Em “${c.rotulo}”, isso dá à carta um peso pessoal.`])}`
            : `${c.nome} toca em ${sobre}, que também é o tom do seu ${ind.rotulo} ${ind.valor} (${ind.arquetipo}).${fecho(`t.${ind.chave}`, [` A carta ganha peso porque conversa com ${ind.funcao}.`, ` De novo, a mesa encosta em ${ind.funcao}.`])}` });
      } else if (opostos.length && !comuns.length) {
        forca = 1.5;
        const [tc, tn] = opostos[0];
        candidatos.push({ tipo: 'divergencia', forca, base: 'tema', ind,
          texto: `Há uma tensão simbólica entre ${c.nome}, que fala de ${S.TEMA_TEXTO[tc]}, e o seu ${ind.rotulo} ${ind.valor}, mais ligado a ${S.TEMA_TEXTO[tn]}.${fecho(`d.${ind.chave}`, [` Não é contradição a resolver escolhendo um lado: é um convite a perceber onde cada um tem razão em “${c.rotulo}”.`, ` Em “${c.rotulo}”, vale segurar as duas verdades ao mesmo tempo.`])}` });
      }
    });
    candidatos.sort((a, b) => b.forca - a.forca).slice(0, 2).forEach((x) => itens.push({
      posicaoId: c.posicaoId, carta: c.nome, tipo: x.tipo, forca: x.forca, base: x.base,
      indicador: x.ind.chave, rotuloIndicador: x.ind.rotulo, valor: x.ind.arcano || x.ind.valor, texto: x.texto,
    }));
  });

  // Limite: não deixar a numerologia tomar a leitura.
  const limite = Math.max(2, Math.ceil(cartasPrep.length * 0.6));
  const selecionados = itens.sort((a, b) => b.forca - a.forca).slice(0, limite);

  // Visão global: ano pessoal × temas da mesa.
  const global = [];
  const ap = I.anoPessoalPeriodo;
  if (ap) {
    const ano = ANOS_PESSOAIS[ap.valor];
    const temasAno = S.TEMAS_DOS_NUMEROS[ap.valor] || [];
    const contagem = {};
    cartasPrep.forEach((c) => c.temas.forEach((t) => { contagem[t] = (contagem[t] || 0) + 1; }));
    const afins = temasAno.filter((t) => contagem[t]);
    const tensos = S.OPOSTOS.filter(([x, y]) => (temasAno.includes(x) && contagem[y]) || (temasAno.includes(y) && contagem[x]));
    const totalAfins = afins.reduce((s, t) => s + contagem[t], 0);
    if (totalAfins >= Math.max(2, cartasPrep.length * 0.3)) {
      global.push({ tipo: 'convergencia', texto: `A mesa conversa com o seu ano pessoal ${ap.valor} (${ap.ano}): ${ano.tema[0].charAt(0).toLowerCase()}${ano.tema[0].slice(1, -1)}. Temas como ${afins.map((t) => S.TEMA_TEXTO[t]).join(', ')} aparecem nas cartas e confirmam o clima do período.` });
    } else if (tensos.length >= 1 && totalAfins === 0) {
      const [x, y] = tensos[0];
      const doAno = temasAno.includes(x) ? x : y;
      const daMesa = doAno === x ? y : x;
      global.push({ tipo: 'divergencia', texto: `O seu ano pessoal ${ap.valor} pede ${S.TEMA_TEXTO[doAno]}, mas a mesa traz bastante ${S.TEMA_TEXTO[daMesa]}. Essa tensão é útil: mostra que o momento das cartas e o ritmo do seu ano não estão no mesmo compasso, e pede atenção ao tempo de cada coisa.` });
    }
    const inicios = cartasPrep.filter((c) => c.temas.includes('inicio')).length;
    const fins = cartasPrep.filter((c) => c.temas.includes('encerramento')).length;
    if (ano.tipoDeCiclo === 'encerramento' && inicios >= 2) global.push({ tipo: 'divergencia', texto: `Você está num ano pessoal 9, de fechamento, e a mesa mostra vários começos. Os começos indicados tendem a ser preparação: o terreno está sendo limpo para eles.` });
    if (ano.tipoDeCiclo === 'recomeco' && fins >= 2) global.push({ tipo: 'divergencia', texto: `Você está num ano pessoal 1, de recomeço, e a mesa ainda traz encerramentos. Parte do que começa agora depende de terminar bem o que ficou pendente.` });
  }

  const porPosicao = {};
  selecionados.forEach((x) => { (porPosicao[x.posicaoId] = porPosicao[x.posicaoId] || []).push(x); });
  return { disponivel: true, itens: selecionados, porPosicao, global, indicadores };
}

module.exports = { FUNCAO, ROTULO_CURTO, cruzarComNumerologia };
