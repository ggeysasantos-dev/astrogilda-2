'use strict';
/**
 * Alquimias curadas — combinações que, juntas, dizem algo que nenhuma carta diz sozinha.
 * Metodologia proprietária da Astrogilda. Cada entrada:
 *   cartas      ids envolvidos (2 ou 3)
 *   emOrdem     true = a leitura só vale se as cartas aparecerem nesta ordem temporal na mesa
 *   tipo        relação predominante
 *   leitura     a síntese alquímica (não é a soma dos significados)
 *
 * Para acrescentar uma alquimia nova, basta incluir um item aqui; os testes conferem ids e tipos.
 */

const CURADAS = [
  {
    cartas: ['maior-16-torre', 'maior-17-estrela', 'maior-01-mago'], emOrdem: true, tipo: 'transformacao',
    leitura: 'Primeiro algo que parecia sólido se desfaz; depois volta a confiança em si; por fim aparecem as ferramentas para construir de novo. Não é ruptura, esperança e iniciativa em separado: é a desconstrução de uma estrutura antiga abrindo espaço para que os seus próprios recursos desenhem um caminho que antes não cabia.',
  },
  {
    cartas: ['maior-16-torre', 'maior-17-estrela'], emOrdem: true, tipo: 'resolucao',
    leitura: 'O que caiu não deixa só escombros: a queda limpa o céu, e só com ele limpo dá para ver a estrela. O alívio vem justamente de não precisar mais sustentar o que já estava rachado.',
  },
  {
    cartas: ['maior-13-morte', 'maior-00-louco'], emOrdem: true, tipo: 'transicao',
    leitura: 'Um encerramento real, sem volta, seguido de um passo leve no desconhecido. A combinação sugere que o recomeço só fica leve porque o capítulo anterior foi de fato fechado, e não apenas adiado.',
  },
  {
    cartas: ['maior-15-diabo', 'maior-16-torre'], emOrdem: false, tipo: 'ruptura',
    leitura: 'Aquilo que prendia pelo desejo ou pelo hábito tende a ser quebrado por um acontecimento externo, e não por decisão tranquila. A crise funciona como chave da corrente: incomoda, mas solta.',
  },
  {
    cartas: ['maior-18-lua', 'maior-19-sol'], emOrdem: true, tipo: 'resolucao',
    leitura: 'Da noite confusa para a manhã nítida. O que hoje parece nebuloso tende a ganhar contorno, e o medo diminui à medida que a situação é vista com mais luz.',
  },
  {
    cartas: ['maior-19-sol', 'maior-18-lua'], emOrdem: true, tipo: 'ruptura',
    leitura: 'Uma clareza que começa a se turvar. A combinação pede para não tomar a confiança de agora como garantida: vale conferir fatos e intenções antes que a dúvida volte.',
  },
  {
    cartas: ['maior-06-enamorados', 'espadas-02-dois'], emOrdem: false, tipo: 'bloqueio',
    leitura: 'O coração sabe que precisa escolher, mas a mente cobriu os olhos para não sentir o peso da escolha. O impasse não é falta de opção: é medo do que cada opção encerra.',
  },
  {
    cartas: ['maior-03-imperatriz', 'ouros-01-as'], emOrdem: false, tipo: 'reforco',
    leitura: 'Terreno fértil e semente concreta ao mesmo tempo. A combinação favorece projetos que precisam de cuidado contínuo para crescer, como um negócio, uma casa ou um trabalho autoral.',
  },
  {
    cartas: ['espadas-03-tres', 'maior-17-estrela'], emOrdem: true, tipo: 'resolucao',
    leitura: 'A mágoa é real e não precisa ser negada, mas a mesa mostra um caminho de cura possível. A esperança aqui não apaga a ferida: ela nasce de ter atravessado a dor.',
  },
  {
    cartas: ['espadas-10-dez', 'maior-19-sol'], emOrdem: true, tipo: 'transformacao',
    leitura: 'O ponto mais baixo encosta no amanhecer. Quando algo termina de vez, sobra energia para viver o que vem com mais verdade e menos peso.',
  },
  {
    cartas: ['copas-05-cinco', 'copas-06-seis'], emOrdem: false, tipo: 'espelhamento',
    leitura: 'A tristeza pela perda e o conforto das boas lembranças convivem. A combinação alerta para o risco de buscar no passado o colo que o presente ainda não oferece.',
  },
  {
    cartas: ['copas-08-oito', 'maior-09-eremita'], emOrdem: false, tipo: 'reforco',
    leitura: 'Uma partida que não é fuga: é busca. Algo já não basta e a pessoa sente necessidade de se afastar para entender o que realmente quer.',
  },
  {
    cartas: ['ouros-04-quatro', 'maior-15-diabo'], emOrdem: false, tipo: 'reforco',
    leitura: 'O controle virou corrente. Segurar com tanta força o que se tem (dinheiro, posição, alguém) pode estar custando a liberdade que a segurança deveria trazer.',
  },
  {
    cartas: ['ouros-02-dois', 'paus-10-dez'], emOrdem: false, tipo: 'progressao',
    leitura: 'O malabarismo foi crescendo até virar fardo. A combinação sugere rever o que ainda precisa estar nas suas mãos antes que o cansaço decida por você.',
  },
  {
    cartas: ['maior-07-carro', 'paus-06-seis'], emOrdem: true, tipo: 'causa-consequencia',
    leitura: 'Foco e direção que se convertem em reconhecimento. A vitória mostrada não é sorte: é consequência de ter segurado as rédeas.',
  },
  {
    cartas: ['maior-11-justica', 'maior-20-julgamento'], emOrdem: false, tipo: 'reforco',
    leitura: 'Momento de acerto de contas com o próprio passado. Decisões tomadas agora tendem a ter peso duradouro, por isso pedem honestidade completa.',
  },
  {
    cartas: ['maior-12-enforcado', 'espadas-04-quatro'], emOrdem: false, tipo: 'reforco',
    leitura: 'Duas pausas juntas: a mesa pede parada real, não só desaceleração. O risco é a pausa necessária virar estagnação se não tiver prazo nem propósito.',
  },
  {
    cartas: ['copas-01-as', 'copas-02-dois', 'copas-10-dez'], emOrdem: true, tipo: 'progressao',
    leitura: 'Uma história afetiva completa em três tempos: o sentimento nasce, encontra reciprocidade e ganha a forma de lar. A combinação fala de construção, não de encanto passageiro.',
  },
  {
    cartas: ['maior-01-mago', 'paus-01-as'], emOrdem: false, tipo: 'reforco',
    leitura: 'Ideia e habilidade se encontram. É uma das combinações mais favoráveis para começar algo por iniciativa própria, desde que a faísca vire plano.',
  },
  {
    cartas: ['espadas-07-sete', 'maior-18-lua'], emOrdem: false, tipo: 'reforco',
    leitura: 'Informações incompletas somadas a uma percepção nebulosa. Não é hora de conclusões: é hora de documentar, perguntar e confirmar antes de agir.',
  },
  {
    cartas: ['espadas-09-nove', 'espadas-08-oito'], emOrdem: false, tipo: 'reforco',
    leitura: 'A mente fecha o próprio cerco. Grande parte do aperto mostrado vem de pensamentos repetidos, e por isso falar sobre eles com alguém de confiança tende a afrouxar as amarras.',
  },
  {
    cartas: ['maior-14-temperanca', 'copas-02-dois'], emOrdem: false, tipo: 'reforco',
    leitura: 'Vínculo construído com paciência e ajustes finos. A harmonia mostrada não é ausência de diferenças, mas a arte de misturá-las na medida certa.',
  },
  {
    cartas: ['ouros-05-cinco', 'ouros-06-seis'], emOrdem: true, tipo: 'resolucao',
    leitura: 'Do aperto à ajuda. A combinação sugere que o apoio existe e está ao alcance, e que aceitá-lo faz parte da saída.',
  },
  {
    cartas: ['ouros-03-tres', 'ouros-08-oito'], emOrdem: false, tipo: 'reforco',
    leitura: 'Ofício em aperfeiçoamento. O crescimento aqui vem da qualidade do trabalho e de aprender com quem sabe mais.',
  },
  {
    cartas: ['maior-21-mundo', 'maior-00-louco'], emOrdem: true, tipo: 'continuidade',
    leitura: 'Um ciclo grande se completa e o seguinte já pede passagem. A conquista não é ponto final: é a bagagem para a próxima jornada.',
  },
  {
    cartas: ['maior-05-hierofante', 'maior-06-enamorados'], emOrdem: false, tipo: 'complementacao',
    leitura: 'Escolha afetiva que busca forma e compromisso. A combinação fala de oficializar, assumir ou alinhar valores antes de dar o próximo passo.',
  },
  {
    cartas: ['maior-08-forca', 'maior-07-carro'], emOrdem: false, tipo: 'complementacao',
    leitura: 'Domínio interno e avanço externo andando juntos. A conquista vem de quem sabe acalmar os próprios impulsos sem perder a direção.',
  },
  {
    cartas: ['espadas-01-as', 'maior-11-justica'], emOrdem: false, tipo: 'reforco',
    leitura: 'A verdade vem à tona e exige decisão justa. É um bom momento para contratos, conversas francas e acordos que precisam ser claros.',
  },
  {
    cartas: ['maior-02-sacerdotisa', 'maior-18-lua'], emOrdem: false, tipo: 'reforco',
    leitura: 'Intuição muito aguçada em terreno pouco claro. Vale confiar na percepção, mas separar intuição de medo antes de agir.',
  },
  {
    cartas: ['copas-07-sete', 'maior-18-lua'], emOrdem: false, tipo: 'reforco',
    leitura: 'Fantasia em excesso. A combinação pede para não decidir com base em cenários imaginados, bons ou ruins, e sim no que pode ser verificado.',
  },
  {
    cartas: ['maior-10-roda', 'maior-13-morte'], emOrdem: false, tipo: 'transformacao',
    leitura: 'Uma mudança de ciclo que não depende só de vontade. O movimento já começou, e acompanhá-lo custa menos do que resistir a ele.',
  },
  {
    cartas: ['paus-09-nove', 'paus-10-dez'], emOrdem: false, tipo: 'progressao',
    leitura: 'A resistência está no limite. Persistir foi importante até aqui, mas a mesa sugere que continuar no mesmo ritmo pode virar desgaste sem sentido.',
  },
];

module.exports = { CURADAS };
