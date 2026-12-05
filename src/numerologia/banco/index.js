'use strict';
/**
 * Banco de inteligência numerológica — consulta unificada.
 *
 * consultarSignificado(indicador, valor) devolve SEMPRE o mesmo formato:
 * {
 *   indicador, valor, rotulo, lente: { oQueRevela, comoUsar },
 *   campos: { caracteristicas: [...], potencialidades: [...], ... 15 campos },  // arrays de variantes
 *   extras: { ... }   // dados próprios do banco específico (tema do ano, conselho, lição cármica...)
 * }
 * Campos sem conteúdo aplicável vêm como array vazio (nunca inventados).
 */

const { NUMEROS } = require('./numeros');
const { LENTES } = require('./indicadores');
const { ANOS_PESSOAIS, VIBRACAO_MESTRE, MESES_PESSOAIS, DIAS_PESSOAIS, ANOS_UNIVERSAIS } = require('./ciclos');
const { LICOES_CARMICAS, DESAFIOS } = require('./carmicos');
const { ARCANOS } = require('./arcanos');

const CAMPOS = Object.freeze([
  'caracteristicas', 'potencialidades', 'talentos', 'motivacoes', 'luz', 'sombra', 'desafios',
  'aprendizados', 'relacionamentos', 'carreira', 'dinheiro', 'desenvolvimentoPessoal',
  'cicloEncerramento', 'cicloTransformacao', 'cicloRecomeco',
]);

function camposVazios() {
  return CAMPOS.reduce((acc, c) => { acc[c] = []; return acc; }, {});
}

function camposDoNumero(n) {
  const base = NUMEROS[n];
  const campos = camposVazios();
  if (!base) return campos;
  CAMPOS.forEach((c) => { campos[c] = [...(base[c] || [])]; });
  return campos;
}

function infoNumero(n) {
  const base = NUMEROS[n];
  return base ? { arquetipo: base.arquetipo, palavrasChave: base.palavrasChave, raiz: base.raiz || null } : null;
}

/** Substitui campos-base pelos específicos do ciclo, mantendo o restante do número. */
function sobrepor(campos, especificos) {
  Object.entries(especificos).forEach(([c, v]) => { if (v && v.length) campos[c] = [...v]; });
  return campos;
}

function significadoAnoPessoal(valor, vibracaoMestre) {
  const ano = ANOS_PESSOAIS[valor];
  const campos = camposDoNumero(valor);
  sobrepor(campos, {
    caracteristicas: ano.tema,
    luz: ano.favorece,
    sombra: ano.cuidado,
    desafios: ano.cuidado,
    aprendizados: ano.conselho,
    relacionamentos: ano.relacionamentos,
    carreira: ano.carreira,
    dinheiro: ano.dinheiro,
    desenvolvimentoPessoal: ano.desenvolvimentoPessoal,
    cicloEncerramento: ano.cicloEncerramento,
    cicloTransformacao: ano.cicloTransformacao,
    cicloRecomeco: ano.cicloRecomeco,
  });
  return {
    campos,
    extras: {
      tema: ano.tema,
      tipoDeCiclo: ano.tipoDeCiclo,
      conselho: ano.conselho,
      vibracaoMestre: vibracaoMestre && VIBRACAO_MESTRE[vibracaoMestre] ? VIBRACAO_MESTRE[vibracaoMestre] : [],
      numero: infoNumero(valor),
    },
  };
}

function significadoArcano(arcano) {
  const a = ARCANOS[arcano.id];
  const campos = camposVazios();
  sobrepor(campos, {
    caracteristicas: a.essencia,
    luz: a.luz,
    sombra: a.sombra,
    aprendizados: a.conselho,
    desenvolvimentoPessoal: a.conselho,
  });
  return {
    campos,
    extras: { arcano: { numero: arcano.numero, id: arcano.id, nome: arcano.nome }, palavrasChave: a.palavrasChave, essencia: a.essencia, anual: a.anual, conselho: a.conselho },
  };
}

/**
 * @param {string} indicador  chave do indicador (ver motor.js ROTULOS)
 * @param {number|object} valor  número do indicador, ou o objeto completo do indicador (preferível)
 */
function consultarSignificado(indicador, valor) {
  const lente = LENTES[indicador];
  if (!lente) throw new Error(`Indicador desconhecido no banco: ${indicador}`);
  const obj = valor && typeof valor === 'object' ? valor : { valor };
  const n = obj.valor;
  let resultado;

  switch (indicador) {
    case 'anoPessoalAnterior':
    case 'anoPessoalAtual':
    case 'anoPessoalSeguinte':
    case 'anoPessoalPeriodo':
    case 'anoPessoalEncerramento':
      resultado = significadoAnoPessoal(n, obj.vibracaoMestre);
      break;
    case 'mesPessoal': {
      const campos = camposDoNumero(n);
      sobrepor(campos, { caracteristicas: MESES_PESSOAIS[n] });
      resultado = { campos, extras: { tema: MESES_PESSOAIS[n], vibracaoMestre: obj.vibracaoMestre ? VIBRACAO_MESTRE[obj.vibracaoMestre] || [] : [], numero: infoNumero(n) } };
      break;
    }
    case 'diaPessoal': {
      const campos = camposDoNumero(n);
      sobrepor(campos, { caracteristicas: DIAS_PESSOAIS[n] });
      resultado = { campos, extras: { tema: DIAS_PESSOAIS[n], numero: infoNumero(n) } };
      break;
    }
    case 'anoUniversal': {
      const campos = camposVazios();
      sobrepor(campos, { caracteristicas: ANOS_UNIVERSAIS[n] });
      resultado = { campos, extras: { tema: ANOS_UNIVERSAIS[n] } };
      break;
    }
    case 'arcanoNascimento':
    case 'arcanoAnual':
      if (!obj.id) throw new Error('Para arcanos, passe o objeto do indicador (com id).');
      resultado = significadoArcano(obj);
      break;
    case 'licoesCarmicas': {
      const valores = obj.valores || (Array.isArray(n) ? n : []);
      resultado = {
        campos: camposVazios(),
        extras: {
          licoes: valores.map((v) => ({ numero: v, ...LICOES_CARMICAS[v] })),
          semLicoes: valores.length === 0,
        },
      };
      resultado.campos.aprendizados = valores.flatMap((v) => LICOES_CARMICAS[v].licao.slice(0, 1));
      resultado.campos.desafios = valores.flatMap((v) => LICOES_CARMICAS[v].comoAparece);
      resultado.campos.desenvolvimentoPessoal = valores.flatMap((v) => LICOES_CARMICAS[v].caminho);
      break;
    }
    case 'paixoesOcultas': {
      const valores = obj.valores || [n];
      const campos = camposDoNumero(valores[0]);
      resultado = { campos, extras: { valores, numeros: valores.map(infoNumero) } };
      break;
    }
    case 'desafios': {
      const atual = obj.atual ? obj.atual.valor : n;
      const d = DESAFIOS[atual];
      const campos = atual === 0 ? camposVazios() : camposDoNumero(atual);
      sobrepor(campos, { desafios: d.desafio, sombra: d.comoAparece, desenvolvimentoPessoal: d.caminho, aprendizados: d.caminho });
      resultado = {
        campos,
        extras: {
          atual: { valor: atual, ...d },
          principal: obj.principal ? { valor: obj.principal.valor, ...DESAFIOS[obj.principal.valor] } : null,
        },
      };
      break;
    }
    case 'pinaculos': {
      const atual = obj.atual ? obj.atual.valor : n;
      resultado = { campos: camposDoNumero(atual), extras: { atual: obj.atual || { valor: atual }, numero: infoNumero(atual) } };
      break;
    }
    default:
      // caminhoDeVida, expressao, alma, personalidade, nascimento, maturidade
      resultado = { campos: camposDoNumero(n), extras: { numero: infoNumero(n) } };
  }

  return { indicador, valor: n ?? obj.valores ?? null, lente: { oQueRevela: lente.oQueRevela, comoUsar: lente.comoUsar }, ...resultado };
}

module.exports = {
  CAMPOS,
  consultarSignificado,
  NUMEROS,
  LENTES,
  ANOS_PESSOAIS,
  MESES_PESSOAIS,
  DIAS_PESSOAIS,
  ANOS_UNIVERSAIS,
  LICOES_CARMICAS,
  DESAFIOS,
  ARCANOS,
};
