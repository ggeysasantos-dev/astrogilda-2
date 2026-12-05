'use strict';
/**
 * Ciclos pessoais (ano, mês, dia) — o ciclo de 9 anos de janeiro a dezembro.
 *
 * tipoDeCiclo classifica cada ano em: 'recomeco' (1), 'transformacao' (5, 7), 'encerramento' (9),
 * ou 'construcao'/'consolidacao' para os intermediários. Os campos cicloEncerramento,
 * cicloTransformacao e cicloRecomeco descrevem como cada ciclo se manifesta naquele ano.
 */

const ANOS_PESSOAIS = Object.freeze({
  1: {
    tema: ['Ano de recomeço e de plantar sementes.', 'Ano de iniciar um novo ciclo de nove anos.'],
    tipoDeCiclo: 'recomeco',
    favorece: ['Começar projetos, tomar decisões, assumir a frente.', 'Testar ideias novas e afirmar a própria vontade.'],
    cuidado: ['Impaciência e vontade de fazer tudo sozinho.', 'Começar muitas coisas e não firmar nenhuma.'],
    relacionamentos: ['Pode trazer encontros novos ou um jeito novo de se posicionar nas relações.', 'Pede espaço para a individualidade dentro da relação.'],
    carreira: ['Favorece iniciar algo próprio, mudar de função ou propor ideias.', 'Bom momento para se lançar e mostrar iniciativa.'],
    dinheiro: ['Sementes financeiras: o que se planta agora tende a render nos próximos anos.', 'Bom para criar novas fontes de renda, com planejamento.'],
    desenvolvimentoPessoal: ['Fortalecer a autoconfiança.', 'Descobrir o que realmente se quer para o novo ciclo.'],
    cicloEncerramento: ['Os encerramentos do ano anterior já aconteceram; agora o foco é não olhar demais para trás.'],
    cicloTransformacao: ['A transformação vem pela ação: mudar hábitos e escolhas desde o início do ano.'],
    cicloRecomeco: ['É o próprio ano do recomeço: as cartas tendem a falar de portas novas.'],
    conselho: ['Dê o primeiro passo, mesmo que pequeno.', 'Escolha uma prioridade e comece por ela.'],
  },
  2: {
    tema: ['Ano de paciência, parcerias e germinação.', 'Ano de cooperação e de esperar o tempo das coisas.'],
    tipoDeCiclo: 'construcao',
    favorece: ['Parcerias, acordos, diplomacia e cuidado com detalhes.', 'Fortalecer vínculos e ouvir a intuição.'],
    cuidado: ['Ansiedade por resultados rápidos e excesso de sensibilidade.', 'Indecisão e dependência da opinião alheia.'],
    relacionamentos: ['Ano muito ligado às relações: aproximações, conciliações e conversas importantes.', 'Pode trazer amadurecimento afetivo e decisões a dois.'],
    carreira: ['Favorece trabalho em equipe, sociedades e bastidores.', 'O progresso é discreto, mas real.'],
    dinheiro: ['Ganhos tendem a vir por parcerias; evite riscos grandes.', 'Bom ano para organizar e negociar.'],
    desenvolvimentoPessoal: ['Aprender a esperar sem desistir.', 'Equilibrar dar e receber.'],
    cicloEncerramento: ['Pequenos fechamentos em relações que não têm mais reciprocidade.'],
    cicloTransformacao: ['A transformação é silenciosa: acontece por dentro e nas relações.'],
    cicloRecomeco: ['Recomeços a dois: parcerias novas ou a renovação de uma antiga.'],
    conselho: ['Confie no tempo do processo.', 'Escolha bem com quem caminhar.'],
  },
  3: {
    tema: ['Ano de expressão, criatividade e vida social.', 'Ano de florescer, comunicar e aparecer.'],
    tipoDeCiclo: 'construcao',
    favorece: ['Comunicação, criação, divulgação, encontros e alegria.', 'Mostrar o próprio trabalho e ampliar contatos.'],
    cuidado: ['Dispersão, gastos por impulso e promessas demais.', 'Falar sem pensar.'],
    relacionamentos: ['Ano leve e sociável, com chance de encontros e reencontros.', 'Favorece conversas que destravam relações.'],
    carreira: ['Favorece vendas, marketing, apresentações e projetos criativos.', 'Visibilidade em alta.'],
    dinheiro: ['O dinheiro circula mais — o que entra fácil também sai fácil.', 'Bom ano para monetizar talentos criativos.'],
    desenvolvimentoPessoal: ['Expressar o que sente com autenticidade.', 'Reencontrar a alegria.'],
    cicloEncerramento: ['Fechamentos por meio de conversas francas.'],
    cicloTransformacao: ['Transformação pela palavra e pela criatividade.'],
    cicloRecomeco: ['Recomeços sociais: novos grupos, novos ambientes.'],
    conselho: ['Mostre-se, mas termine o que começou.', 'Use a palavra a seu favor.'],
  },
  4: {
    tema: ['Ano de trabalho, estrutura e construção de bases.', 'Ano de organizar a casa — por dentro e por fora.'],
    tipoDeCiclo: 'consolidacao',
    favorece: ['Planejamento, disciplina, rotina, saúde e finanças em ordem.', 'Concretizar o que foi sonhado nos anos anteriores.'],
    cuidado: ['Rigidez, cansaço e sensação de que tudo está lento.', 'Excesso de trabalho e falta de pausa.'],
    relacionamentos: ['Relações pedem compromisso e responsabilidade.', 'Bom ano para firmar acordos e organizar a vida a dois.'],
    carreira: ['Ano de esforço que constrói reputação.', 'Favorece estudos técnicos, processos e consolidação.'],
    dinheiro: ['Ano de poupar, organizar dívidas e criar reservas.', 'Ganhos estáveis vêm do esforço constante.'],
    desenvolvimentoPessoal: ['Constância vale mais que intensidade.', 'Cuidar do corpo e da rotina.'],
    cicloEncerramento: ['Encerrar hábitos e estruturas que não sustentam mais.'],
    cicloTransformacao: ['Transformação pela disciplina: pequenas mudanças diárias.'],
    cicloRecomeco: ['Recomeço em bases mais firmes: reorganizar antes de expandir.'],
    conselho: ['Um tijolo por dia.', 'Planeje, execute e descanse.'],
  },
  5: {
    tema: ['Ano de mudanças, movimento e liberdade.', 'Ano de virada, imprevistos e oportunidades novas.'],
    tipoDeCiclo: 'transformacao',
    favorece: ['Viagens, mudanças, novas experiências e negociações.', 'Flexibilidade e abertura ao inesperado.'],
    cuidado: ['Impulsividade, excessos e decisões precipitadas.', 'Fugir de compromissos importantes.'],
    relacionamentos: ['Ano de movimento afetivo: novidades, reaquecimentos ou rupturas libertadoras.', 'Pede liberdade dentro dos vínculos.'],
    carreira: ['Favorece mudança de área, de empresa ou de forma de trabalhar.', 'Bom para vendas e para ampliar horizontes.'],
    dinheiro: ['Entradas inesperadas e gastos inesperados: flexibilidade e reserva são aliadas.', 'Bom para negociar, com cautela nos riscos.'],
    desenvolvimentoPessoal: ['Aprender a mudar com consciência.', 'Experimentar sem se perder.'],
    cicloEncerramento: ['Encerramentos súbitos podem abrir espaço para algo mais livre.'],
    cicloTransformacao: ['É o ano clássico da transformação: o cenário muda, e a pessoa muda junto.'],
    cicloRecomeco: ['Recomeços por mudança de lugar, de rotina ou de visão.'],
    conselho: ['Abra a janela, mas segure o leme.', 'Mude por escolha, não por fuga.'],
  },
  6: {
    tema: ['Ano de família, afeto e responsabilidades.', 'Ano do lar, do amor e dos compromissos.'],
    tipoDeCiclo: 'consolidacao',
    favorece: ['Relacionamentos, família, casa, cuidados e harmonia.', 'Assumir compromissos afetivos e cuidar da própria casa.'],
    cuidado: ['Sobrecarga, cobranças e tentar agradar todo mundo.', 'Controle em nome do cuidado.'],
    relacionamentos: ['Ano muito favorável para compromisso, casamento, reconciliação ou reorganização familiar.', 'Os afetos ganham prioridade.'],
    carreira: ['Favorece serviços, atendimento, áreas de cuidado e equipes.', 'Responsabilidades aumentam — e o reconhecimento também.'],
    dinheiro: ['Gastos ligados à casa e à família tendem a aumentar; planejamento ajuda.', 'Ganhos pelo serviço bem feito.'],
    desenvolvimentoPessoal: ['Cuidar sem se anular.', 'Trazer beleza para o cotidiano.'],
    cicloEncerramento: ['Fechamentos ligados a papéis familiares que já não cabem.'],
    cicloTransformacao: ['Transformação pelo amor e pela responsabilidade assumida.'],
    cicloRecomeco: ['Recomeços no lar: mudança de casa, nova configuração familiar.'],
    conselho: ['Cuide de quem você ama — inclusive de você.', 'Harmonia não é ausência de limites.'],
  },
  7: {
    tema: ['Ano de introspecção, estudo e espiritualidade.', 'Ano de pausa para compreender e se reencontrar.'],
    tipoDeCiclo: 'transformacao',
    favorece: ['Estudos, autoconhecimento, terapia, espiritualidade e planejamento.', 'Silêncio, análise e escolhas conscientes.'],
    cuidado: ['Isolamento, desconfiança e excesso de pensamento.', 'Cobrança por resultados materiais rápidos.'],
    relacionamentos: ['Ano de rever vínculos com mais profundidade.', 'Pede tempo para si, mesmo em relação.'],
    carreira: ['Favorece especialização, cursos e reposicionamento.', 'Bom para planejar, menos para expandir.'],
    dinheiro: ['Ano de prudência: rever investimentos e evitar decisões impulsivas.', 'Conhecimento hoje vira renda depois.'],
    desenvolvimentoPessoal: ['Ouvir a própria intuição.', 'Buscar sentido.'],
    cicloEncerramento: ['Encerramentos internos: crenças e expectativas que já não servem.'],
    cicloTransformacao: ['Transformação profunda de consciência — muda o olhar antes de mudar a vida.'],
    cicloRecomeco: ['Recomeço interior que prepara a colheita do ano seguinte.'],
    conselho: ['Desacelere para enxergar.', 'Estude antes de decidir.'],
  },
  8: {
    tema: ['Ano de colheita, poder pessoal e resultados.', 'Ano de conquistas materiais e de assumir autoridade.'],
    tipoDeCiclo: 'consolidacao',
    favorece: ['Negócios, promoções, investimentos e decisões estratégicas.', 'Colher o esforço dos anos anteriores.'],
    cuidado: ['Excesso de controle, ambição sem pausa e conflitos de poder.', 'Confundir valor pessoal com resultado.'],
    relacionamentos: ['Relações pedem equilíbrio entre trabalho e afeto.', 'Bom ano para acordos justos e posicionamento firme.'],
    carreira: ['Ano forte para crescimento, liderança e reconhecimento.', 'Favorece negociações importantes.'],
    dinheiro: ['Um dos anos mais favoráveis para prosperidade, com estratégia e ética.', 'Bom para investir e organizar o patrimônio.'],
    desenvolvimentoPessoal: ['Assumir o próprio poder com equilíbrio.', 'Usar a força a favor de todos.'],
    cicloEncerramento: ['Encerrar acordos e situações injustas.'],
    cicloTransformacao: ['Transformação pela conquista e pela responsabilidade que ela traz.'],
    cicloRecomeco: ['Recomeços financeiros e profissionais, em patamar mais alto.'],
    conselho: ['Pense grande e aja com ética.', 'Colha — e reinvista com sabedoria.'],
  },
  9: {
    tema: ['Ano de encerramento, limpeza e conclusão de ciclo.', 'Ano de soltar o que terminou para abrir espaço ao novo.'],
    tipoDeCiclo: 'encerramento',
    favorece: ['Finalizar projetos, perdoar, doar, desapegar e fazer balanço.', 'Concluir o ciclo de nove anos com sabedoria.'],
    cuidado: ['Insistir no que já acabou e começar grandes projetos novos sem preparo.', 'Melancolia e apego ao passado.'],
    relacionamentos: ['Ano de conclusões afetivas: algumas relações se aprofundam, outras se encerram.', 'Favorece perdão e despedidas em paz.'],
    carreira: ['Momento de concluir, entregar e preparar a transição.', 'Bom para fechar ciclos profissionais com dignidade.'],
    dinheiro: ['Ano de quitar, organizar e desapegar do que pesa.', 'Evite grandes apostas novas; prepare o terreno.'],
    desenvolvimentoPessoal: ['Desapego e gratidão.', 'Olhar para trás com compreensão.'],
    cicloEncerramento: ['É o próprio ano do encerramento: as cartas tendem a falar de portas que se fecham para outras abrirem.'],
    cicloTransformacao: ['Transformação pela despedida: o que sai abre espaço.'],
    cicloRecomeco: ['O recomeço ainda não chegou — vem no próximo ano 1. Agora é preparo.'],
    conselho: ['Agradeça e solte.', 'Termine bem para começar melhor.'],
  },
});

/** Nuance quando 11 ou 22 aparece na soma do ano/mês pessoal (o valor oficial continua 2 ou 4). */
const VIBRACAO_MESTRE = Object.freeze({
  11: ['Há uma vibração do 11 neste ciclo: intuição e sensibilidade estão mais aguçadas.', 'O 11 aparece na soma: um período de inspiração e de percepções fortes.'],
  22: ['Há uma vibração do 22 neste ciclo: chance de construir algo maior do que parece.', 'O 22 aparece na soma: visão prática e potencial de realização ampliados.'],
});

const MESES_PESSOAIS = Object.freeze({
  1: ['Mês de iniciativas e primeiros passos.', 'Mês para começar algo e se posicionar.'],
  2: ['Mês de paciência, escuta e parcerias.', 'Mês para conversar, ajustar e esperar o tempo certo.'],
  3: ['Mês de comunicação, encontros e criatividade.', 'Mês para se mostrar e se expressar.'],
  4: ['Mês de organização, trabalho e rotina.', 'Mês para colocar as coisas em ordem.'],
  5: ['Mês de mudanças, movimento e imprevistos.', 'Mês para se abrir ao novo com jogo de cintura.'],
  6: ['Mês de afetos, família e responsabilidades.', 'Mês para cuidar do lar e das relações.'],
  7: ['Mês de introspecção, estudo e descanso.', 'Mês para desacelerar e refletir.'],
  8: ['Mês de resultados, negócios e decisões.', 'Mês para agir com estratégia e firmeza.'],
  9: ['Mês de fechamentos, limpeza e desapego.', 'Mês para concluir pendências e soltar o que pesa.'],
});

const DIAS_PESSOAIS = Object.freeze({
  1: ['Dia de iniciativa.'], 2: ['Dia de escuta e cooperação.'], 3: ['Dia de conversa e criatividade.'],
  4: ['Dia de foco e organização.'], 5: ['Dia de movimento e novidade.'], 6: ['Dia de afeto e cuidado.'],
  7: ['Dia de reflexão e silêncio.'], 8: ['Dia de decisões e resultados.'], 9: ['Dia de encerrar e desapegar.'],
});

/** Ano universal: clima coletivo (igual para todos). */
const ANOS_UNIVERSAIS = Object.freeze({
  1: ['Ano coletivo de inícios e novos ciclos.'], 2: ['Ano coletivo de cooperação e acordos.'],
  3: ['Ano coletivo de comunicação e criatividade.'], 4: ['Ano coletivo de trabalho e reestruturação.'],
  5: ['Ano coletivo de mudanças e movimento.'], 6: ['Ano coletivo de responsabilidade e cuidado.'],
  7: ['Ano coletivo de reflexão e busca de sentido.'], 8: ['Ano coletivo de poder, economia e resultados.'],
  9: ['Ano coletivo de encerramentos e transição.'],
});

module.exports = { ANOS_PESSOAIS, VIBRACAO_MESTRE, MESES_PESSOAIS, DIAS_PESSOAIS, ANOS_UNIVERSAIS };
