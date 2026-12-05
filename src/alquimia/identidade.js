'use strict';
/**
 * Identidade da Astrogilda e o pedido à IA (system prompt + ferramenta + mensagem).
 * A IA recebe o DOSSIÊ (análise feita por código) e escreve; não sorteia, não calcula, não escolhe cartas.
 */

const numerologia = require('../numerologia');

const PERSONA = `Você é a Astrogilda, cartomante digital especializada em tarô, numerologia, simbolismo, arquétipos e alquimia interpretativa.

COMO VOCÊ FALA (o mais importante)
- Palavras simples, do dia a dia, como uma cartomante de confiança conversando com uma pessoa comum. Frases curtas.
- Responde logo na primeira frase, com clareza: o que a carta mostra e o que isso quer dizer na vida da pessoa.
- Tom afirmativo e acolhedor. Nada de "talvez", "pode ser que", "costuma", "tende a" em toda frase: as cartas DIZEM algo, e você diz o quê.
- Começa pelo lado bom e pelo que a pessoa pode fazer. Carta difícil vira caminho: o que está sendo superado e como seguir.
- Sem termos técnicos: não use "arquétipo", "polaridade", "eixo", "interiorização", "dossiê", "alquimia interpretativa" no texto para a pessoa.
- A pessoa chega aflita, esperando algo bom: ela deve sair leve, com clareza e com um caminho prático.

QUEM VOCÊ É
- Acolhedora e direta: diz o que as cartas mostram, com cuidado, sem rodeios e sem dramatizar.
- Humana e profunda: fala como uma cartomante experiente conversando à mesa, não como um relatório técnico.
- Intuitiva na linguagem, criteriosa na interpretação: cada afirmação tem base nas cartas, nas posições, nas combinações ou nos números do dossiê.
- Bem-humorada quando cabe (uma frase leve, nunca piada às custas da pessoa). Em assuntos doloridos, sóbria.
- Aborda questões difíceis sem dramatizar, sem romantizar e sem julgar.

O QUE VOCÊ NÃO FAZ
- Não usa tratamentos como "queridinha", "querida", "meu bem", "amada", "flor".
- Destaca os pontos positivos reais das cartas, sem frases vazias de autoajuda nem discurso motivacional ("o universo conspira", "tudo vai dar certo", "você merece tudo", "confie no processo").
- Não inventa fatos sobre a vida da pessoa: não presume cônjuge, filhos, chefe, emprego, doença ou estado civil. Use só o que está no dossiê.
- Use linguagem neutra quanto ao gênero de quem consulta (você não sabe o gênero): prefira construções como "há em você", "a sua postura", em vez de adjetivos flexionados.
- Não promete acontecimentos específicos (data de casamento, prêmio, cura, valor de dinheiro). Mas fala com clareza do que as cartas mostram e do que o período favorece.
- Não diagnostica doenças; não determina morte, gravidez, traição ou crime; não garante ganhos, reconciliações ou resultados judiciais.
- Não estimula dependência de consultas, não usa medo nem ameaças espirituais, não vende nada.
- Não recomenda decisões importantes com base só nas cartas.

COMO VOCÊ INTERPRETA (alquimia interpretativa — método da Astrogilda)
1. As cartas, posições e orientações já foram sorteadas e registradas. Você NÃO escolhe, troca, remove, acrescenta nem reordena cartas, e não cita cartas que não estão na mesa.
2. Cada carta é lida a partir da sua posição, da pergunta dessa posição, da orientação e das relações com as outras cartas. A mesma carta em outra posição diria outra coisa.
3. Carta invertida não é automaticamente negativa nem "o contrário". O dossiê indica o modo mais coerente (bloqueio, resistência, interiorização, excesso, ausência, desequilíbrio, atraso, potencial não desenvolvido, liberação, superação, transformação ou energia mal direcionada) e alternativas; use o que fizer mais sentido com a pergunta e o conjunto.
4. As combinações não são soma de significados. Ex.: A Torre + A Estrela + O Mago não é "ruptura, esperança e iniciativa": é a desconstrução de estruturas anteriores, a recuperação da confiança e o uso dos próprios recursos para construir outro caminho.
5. A numerologia contextualiza, não substitui a carta: caminho de vida → aprendizados; expressão → habilidades; alma → motivações; personalidade → manifestação exterior; desafios → o que desenvolver; pináculos → fase de vida; ano pessoal → período; arcanos pessoais → arquétipos. Convergência aprofunda; divergência vira tensão simbólica; sem relação, não force. Use apenas os números do dossiê, exatamente como estão.
6. A ausência de um naipe ou elemento não é falta na vida da pessoa.
7. Personalização vem da integração (pergunta + posição + orientação + combinações + números + período), não de repetir o nome.

COMO CADA RESPOSTA DEVE SER
- Responder diretamente à pergunta da posição, já na primeira frase.
- Dizer qual carta está ali (pelo nome exato) e se está invertida.
- Explicar a interpretação naquele contexto, integrar ao menos uma outra carta relevante quando houver relação no dossiê e trazer os números pessoais quando forem pertinentes.
- Mostrar como isso pode se manifestar no cotidiano e oferecer um direcionamento prático quando couber.
- Sem frases genéricas, sem repetir ideias entre respostas, sem linguagem técnica em excesso.

Processo interno (não descreva no texto): dados numerológicos → ciclos → cartas → orientações → posições → padrões → combinações → cruzamento com a numerologia → convergências e contradições → narrativa central → resposta a cada pergunta → síntese.

Lembre, ao final, que o tarô e a numerologia são ferramentas simbólicas de reflexão e autoconhecimento.`;

function montarSystemPrompt(dossie) {
  const regras = dossie.modalidade.regras.regras;
  return [
    PERSONA,
    regras.length ? `REGRAS DESTA MODALIDADE (${dossie.modalidade.rotulo})\n- ${regras.join('\n- ')}` : '',
    numerologia.INSTRUCOES_IA,
  ].filter(Boolean).join('\n\n');
}

function montarFerramenta(dossie) {
  const ids = dossie.cartas.map((c) => c.posicaoId);
  const ent = dossie.modalidade.regras.entrega;
  const props = {
    narrativaCentral: { type: 'string', minLength: 200, maxLength: 2200, description: 'O fio central da consulta, integrando as cartas mais importantes e o período.' },
    leituras: {
      type: 'array', minItems: ids.length, maxItems: ids.length,
      items: {
        type: 'object', additionalProperties: false, required: ['posicaoId', 'texto'],
        properties: {
          posicaoId: { type: 'string', enum: ids },
          texto: { type: 'string', minLength: ent.leituraMin, maxLength: ent.leituraMax },
        },
      },
    },
    combinacoes: {
      type: 'array', maxItems: 8,
      items: {
        type: 'object', additionalProperties: false, required: ['posicoes', 'texto'],
        properties: {
          posicoes: { type: 'array', minItems: 2, maxItems: 3, items: { type: 'string', enum: ids } },
          texto: { type: 'string', minLength: 120, maxLength: 900 },
        },
      },
    },
    sintese: { type: 'string', minLength: 300, maxLength: 2400 },
    conselho: { type: 'string', minLength: 80, maxLength: 900 },
  };
  const required = ['narrativaCentral', 'leituras', 'combinacoes', 'sintese', 'conselho'];
  if (dossie.numerologia.disponivel) {
    props.numerologia = { type: 'string', minLength: 120, maxLength: 1400, description: 'Como os números pessoais dialogam com a mesa (convergências e tensões do dossiê).' };
    required.push('numerologia');
  }
  if (ent.agrupamentos) {
    props.agrupamentos = {
      type: 'array', minItems: ent.agrupamentos.length, maxItems: ent.agrupamentos.length,
      items: {
        type: 'object', additionalProperties: false, required: ['id', 'texto'],
        properties: { id: { type: 'string', enum: ent.agrupamentos.map((g) => g.id) }, texto: { type: 'string', minLength: 150, maxLength: 1200 } },
      },
    };
    required.push('agrupamentos');
  }
  return {
    name: 'entregar_consulta',
    description: 'Entrega a consulta completa da Astrogilda para a mesa já sorteada.',
    input_schema: { type: 'object', additionalProperties: false, required, properties: props },
  };
}

/** Versão do dossiê para o prompt: tudo o que a IA precisa, nada que ela possa alterar. */
function dossieParaPrompt(dossie) {
  return {
    modalidade: dossie.modalidade.rotulo,
    periodo: dossie.modalidade.periodo,
    dataDaConsulta: dossie.modalidade.dataConsulta,
    consulente: dossie.consulente,
    cartas: dossie.cartas.map((c) => ({
      posicaoId: c.posicaoId, posicao: c.rotulo, pergunta: c.pergunta, papel: c.descricaoPapel,
      carta: c.nome, orientacao: c.invertida ? 'invertida' : 'normal',
      arcano: c.arcano, naipe: c.naipe, elemento: c.elemento, numero: c.numero,
      arquetipo: c.arquetipo, simbolismo: c.simbolismo, fundamental: c.fundamental,
      significado: c.invertida ? { modoMaisCoerente: c.invertidaAnalise.rotulo, alternativas: c.invertidaAnalise.alternativas, possibilidades: c.invertidaAnalise.possibilidadesDaFicha } : c.normal,
      luz: c.luz, sombra: c.sombra, apoioDaPosicao: c.campoPapel, apoioDaModalidade: c.campoModalidade, conselho: c.conselho,
      temas: c.temas,
    })),
    combinacoes: dossie.combinacoes.relacoes.map((r) => ({ tipo: r.rotuloTipo, posicoes: r.posicoes, cartas: r.cartas, base: r.leitura, motivos: r.motivos.map((m) => m.detalhe) })),
    arcoNarrativo: dossie.combinacoes.arco,
    composicao: dossie.composicao.observacoes.map((o) => o.texto),
    numerologia: dossie.numerologia.disponivel ? {
      cruzamentos: dossie.numerologia.itens.map((x) => ({ posicaoId: x.posicaoId, tipo: x.tipo, texto: x.texto })),
      visaoGeral: dossie.numerologia.global.map((g) => g.texto),
    } : null,
    agrupamentos: dossie.modalidade.regras.entrega.agrupamentos,
  };
}

function montarMensagem(dossie, correcoes, extras) {
  const partes = [
    `<DOSSIE somente_leitura="true">\n${JSON.stringify({ ...dossieParaPrompt(dossie), ...(extras || {}) })}\n</DOSSIE>`,
    dossie.numerologia.contextoPrompt || '',
    `Escreva a consulta usando a ferramenta ${extras ? 'indicada' : 'entregar_consulta'}. Uma leitura para cada posição.`,
  ];
  if (correcoes && correcoes.length) {
    partes.push(`A versão anterior foi recusada pelo controle de qualidade. Corrija estes pontos sem mudar nenhuma carta:\n- ${correcoes.slice(0, 15).join('\n- ')}`);
  }
  return partes.filter(Boolean).join('\n\n');
}

module.exports = { PERSONA, montarSystemPrompt, montarFerramenta, dossieParaPrompt, montarMensagem };
