'use strict';
/**
 * Banco de inteligência numerológica — significados-base dos números 1–9, 11, 22 e 33.
 *
 * Cada campo traz VARIANTES (array). O integrador escolhe uma variante por consulta
 * (semente = id da consulta), para que pessoas com o mesmo número não recebam o mesmo texto.
 *
 * Linguagem: simbólica e de tendência ("pode", "tende a", "costuma"), nunca afirmação
 * comprovada sobre a personalidade ou a vida da pessoa.
 */

const NUMEROS = {
  1: {
    arquetipo: 'O Pioneiro',
    palavrasChave: ['iniciativa', 'autonomia', 'coragem', 'liderança', 'começo'],
    caracteristicas: [
      'Simbolicamente, o 1 é a energia do primeiro passo: aponta para alguém que tende a preferir abrir caminho a esperar que o abram.',
      'O 1 fala de individualidade e de vontade própria — uma vibração que costuma ganhar vida quando tem um projeto seu nas mãos.',
    ],
    potencialidades: [
      'Pode transformar ideias soltas em ação concreta com rapidez.',
      'Tem potencial para inspirar outras pessoas pelo exemplo, mais do que pelo discurso.',
    ],
    talentos: [
      'Decidir sob pressão, iniciar projetos e assumir a frente quando ninguém se move.',
      'Criar soluções originais e sustentar uma posição com firmeza.',
    ],
    motivacoes: [
      'Ter reconhecimento pelo que constrói com as próprias mãos e ter liberdade para decidir.',
      'O desejo de deixar uma marca pessoal e de não depender da aprovação alheia.',
    ],
    luz: [
      'Coragem, determinação e uma autoconfiança que contagia.',
      'Capacidade de recomeçar sem se deixar paralisar pelo medo.',
    ],
    sombra: [
      'Pode escorregar para a impaciência, a teimosia ou a dificuldade de pedir ajuda.',
      'Em fases de insegurança, a energia do 1 tende a querer controlar tudo e a ouvir pouco.',
    ],
    desafios: [
      'Aprender que liderar também é escutar e dividir o mérito.',
      'Equilibrar independência com cooperação, sem se isolar.',
    ],
    aprendizados: [
      'Confiar em si sem precisar provar nada a ninguém.',
      'Descobrir que pedir apoio não diminui a própria força.',
    ],
    relacionamentos: [
      'Nos afetos, o 1 costuma precisar de espaço próprio e de um par que admire sua autonomia sem competir com ela.',
      'Tende a amar com intensidade e franqueza; o cuidado é não transformar a relação em disputa de quem decide.',
    ],
    carreira: [
      'Favorece funções de iniciativa: empreender, coordenar, abrir mercados, criar algo do zero.',
      'Rende melhor onde há autonomia e metas claras do que em rotinas muito engessadas.',
    ],
    dinheiro: [
      'O dinheiro tende a vir pela iniciativa própria; o ponto de atenção são as decisões impulsivas.',
      'Pode ganhar bem ao apostar no próprio potencial, desde que planeje antes de arriscar.',
    ],
    desenvolvimentoPessoal: [
      'O caminho de crescimento passa por unir firmeza e gentileza.',
      'Cultivar a paciência transforma o impulso do 1 em liderança madura.',
    ],
    cicloEncerramento: [
      'Encerra ciclos de forma decidida: quando entende que acabou, costuma virar a página rápido.',
      'O risco é encerrar cedo demais por impaciência; vale conferir se o fim é real ou só cansaço.',
    ],
    cicloTransformacao: [
      'Transforma-se pela ação: muda primeiro e entende depois.',
      'As grandes viradas costumam vir quando decide parar de esperar permissão.',
    ],
    cicloRecomeco: [
      'Recomeçar é o território natural do 1 — é a energia da semente e da primeira página.',
      'Tende a renascer com força quando assume um objetivo novo e pessoal.',
    ],
  },

  2: {
    arquetipo: 'O Diplomata',
    palavrasChave: ['parceria', 'sensibilidade', 'cooperação', 'escuta', 'equilíbrio'],
    caracteristicas: [
      'O 2 simboliza o encontro: uma vibração atenta ao outro, às nuances e ao clima dos ambientes.',
      'É a energia da escuta e da conciliação, que costuma perceber o que não foi dito.',
    ],
    potencialidades: [
      'Pode unir pessoas que pareciam não se entender.',
      'Tem potencial para construir relações duradouras e ambientes de confiança.',
    ],
    talentos: [
      'Mediar conflitos, perceber necessidades alheias e trabalhar bem em dupla.',
      'Cuidar dos detalhes que fazem as parcerias funcionarem.',
    ],
    motivacoes: [
      'Sentir-se em harmonia e em boa companhia.',
      'O desejo de pertencer e de ver valorizado o cuidado que oferece.',
    ],
    luz: [
      'Delicadeza, empatia e paciência.',
      'Uma intuição relacional fina, que costuma acertar sobre as pessoas.',
    ],
    sombra: [
      'Pode tender à indecisão, à dependência emocional ou a engolir o que sente para evitar conflito.',
      'Em fases de insegurança, a energia do 2 tende a se apagar para agradar.',
    ],
    desafios: [
      'Colocar limites com doçura, sem culpa.',
      'Tomar decisões sem esperar a aprovação de todos.',
    ],
    aprendizados: [
      'Descobrir que a própria voz também faz parte da harmonia.',
      'Entender que ceder sempre não é o mesmo que cooperar.',
    ],
    relacionamentos: [
      'Nos afetos, o 2 costuma ser companheiro, atento e romântico; floresce em relações de reciprocidade.',
      'Tende a se doar muito; o cuidado é perceber quando a balança está pendendo só para um lado.',
    ],
    carreira: [
      'Favorece funções de apoio estratégico, atendimento, mediação, cuidado, parcerias e trabalho em equipe.',
      'Costuma brilhar como o braço direito que mantém tudo funcionando.',
    ],
    dinheiro: [
      'O dinheiro tende a crescer por meio de sociedades e parcerias bem escolhidas.',
      'O ponto de atenção é não deixar decisões financeiras nas mãos de outra pessoa por comodidade.',
    ],
    desenvolvimentoPessoal: [
      'Crescer, para o 2, é aprender a se escolher sem deixar de cuidar.',
      'Fortalecer a autoestima transforma sensibilidade em força.',
    ],
    cicloEncerramento: [
      'Encerrar costuma ser difícil para o 2, que se apega a vínculos; tende a esperar demais antes de soltar.',
      'Fecha ciclos melhor quando conversa, entende e se despede com calma.',
    ],
    cicloTransformacao: [
      'Transforma-se pelos encontros: uma relação nova ou um rompimento costumam ser os grandes catalisadores.',
      'Muda por dentro antes de mudar por fora, em silêncio.',
    ],
    cicloRecomeco: [
      'Recomeça melhor com companhia: uma parceria ou rede de apoio tende a facilitar o novo passo.',
      'O recomeço vem quando aceita que também merece receber cuidado.',
    ],
  },

  3: {
    arquetipo: 'O Comunicador',
    palavrasChave: ['expressão', 'criatividade', 'alegria', 'sociabilidade', 'comunicação'],
    caracteristicas: [
      'O 3 simboliza a expressão: uma vibração leve, criativa e comunicativa.',
      'É a energia de quem tende a transformar experiências em palavras, imagens ou histórias.',
    ],
    potencialidades: [
      'Pode encantar, convencer e alegrar ambientes.',
      'Tem potencial para criar e comunicar ideias de forma marcante.',
    ],
    talentos: [
      'Falar, escrever, ensinar, vender, criar conteúdo e estética.',
      'Fazer amizades com facilidade e animar grupos.',
    ],
    motivacoes: [
      'Expressar-se livremente e ser vista com alegria.',
      'O desejo de criar e de compartilhar o que sente.',
    ],
    luz: [
      'Otimismo, bom humor e criatividade.',
      'Uma comunicação calorosa que aproxima as pessoas.',
    ],
    sombra: [
      'Pode dispersar energia em muitos projetos ou fugir de assuntos difíceis com leveza demais.',
      'Em fases de insegurança, a energia do 3 tende à crítica ácida, à fofoca ou à superficialidade.',
    ],
    desafios: [
      'Concluir o que começa e aprofundar o que sente.',
      'Usar a palavra para construir, não para se esconder.',
    ],
    aprendizados: [
      'Disciplina criativa: o talento rende quando ganha constância.',
      'Descobrir que a vulnerabilidade também é uma forma de expressão.',
    ],
    relacionamentos: [
      'Nos afetos, o 3 costuma trazer leveza, charme e conversa boa; precisa de admiração e de troca.',
      'Tende a se encantar fácil; o cuidado é sustentar o vínculo quando a novidade passa.',
    ],
    carreira: [
      'Favorece comunicação, artes, vendas, marketing, ensino, eventos e atendimento ao público.',
      'Rende muito onde pode criar e aparecer.',
    ],
    dinheiro: [
      'O dinheiro tende a vir pela criatividade e pela rede de contatos.',
      'O ponto de atenção são os gastos por impulso e a falta de controle.',
    ],
    desenvolvimentoPessoal: [
      'Crescer, para o 3, é unir alegria e profundidade.',
      'Foco transforma talento disperso em obra realizada.',
    ],
    cicloEncerramento: [
      'Tende a encerrar ciclos se distraindo com o próximo; vale dar nome ao que terminou.',
      'Fecha melhor quando conversa, escreve ou ritualiza a despedida.',
    ],
    cicloTransformacao: [
      'Transforma-se pela expressão: falar sobre o que sente costuma ser o início da mudança.',
      'Uma nova linguagem, um novo grupo ou um novo projeto criativo costumam marcar as viradas.',
    ],
    cicloRecomeco: [
      'Recomeça com entusiasmo e rapidez, muitas vezes pelo convite de alguém.',
      'O recomeço ganha força quando há um projeto criativo para chamar de seu.',
    ],
  },

  4: {
    arquetipo: 'O Construtor',
    palavrasChave: ['estrutura', 'trabalho', 'método', 'segurança', 'constância'],
    caracteristicas: [
      'O 4 simboliza a base firme: uma vibração organizada, prática e confiável.',
      'É a energia de quem tende a preferir o caminho seguro e bem planejado.',
    ],
    potencialidades: [
      'Pode construir algo sólido e duradouro, tijolo por tijolo.',
      'Tem potencial para dar estrutura ao que estava desorganizado.',
    ],
    talentos: [
      'Planejar, organizar, executar com método e cumprir prazos.',
      'Administrar recursos e criar processos que funcionam.',
    ],
    motivacoes: [
      'Sentir segurança e ver resultados concretos do esforço.',
      'O desejo de estabilidade para si e para quem ama.',
    ],
    luz: [
      'Responsabilidade, lealdade e persistência.',
      'Uma confiabilidade que faz as pessoas se sentirem amparadas.',
    ],
    sombra: [
      'Pode tender à rigidez, ao excesso de controle ou ao medo de mudanças.',
      'Em fases de sobrecarga, a energia do 4 tende a trabalhar demais e a descansar de menos.',
    ],
    desafios: [
      'Flexibilizar planos sem sentir que perdeu o chão.',
      'Permitir-se prazer e descanso sem culpa.',
    ],
    aprendizados: [
      'Segurança verdadeira também vem da capacidade de se adaptar.',
      'Nem tudo precisa ser feito do jeito certo — às vezes basta ser feito.',
    ],
    relacionamentos: [
      'Nos afetos, o 4 costuma ser leal e presente; demonstra amor cuidando, resolvendo, estando.',
      'Tende a valorizar a estabilidade; o cuidado é não deixar a relação virar só rotina e obrigação.',
    ],
    carreira: [
      'Favorece gestão, finanças, engenharia, administração, processos, construção e áreas técnicas.',
      'Rende muito onde há método, metas mensuráveis e reconhecimento pela entrega.',
    ],
    dinheiro: [
      'O dinheiro tende a crescer devagar e com firmeza, pela poupança e pelo planejamento.',
      'O ponto de atenção é o medo excessivo de arriscar, que pode travar boas oportunidades.',
    ],
    desenvolvimentoPessoal: [
      'Crescer, para o 4, é descobrir leveza dentro da disciplina.',
      'Abrir espaço para o imprevisto amplia a própria segurança.',
    ],
    cicloEncerramento: [
      'Encerra ciclos de forma organizada, mas pode resistir a fechar o que ainda parece útil.',
      'Fecha melhor quando enxerga o fim como etapa do plano, não como fracasso.',
    ],
    cicloTransformacao: [
      'Transforma-se aos poucos, revendo estruturas: casa, rotina, trabalho.',
      'As viradas costumam vir quando o velho modelo deixa de sustentar o peso.',
    ],
    cicloRecomeco: [
      'Recomeça com planejamento: primeiro a base, depois o resto.',
      'O recomeço do 4 é lento e firme — e por isso costuma durar.',
    ],
  },

  5: {
    arquetipo: 'O Viajante',
    palavrasChave: ['liberdade', 'mudança', 'movimento', 'curiosidade', 'versatilidade'],
    caracteristicas: [
      'O 5 simboliza o movimento: uma vibração curiosa, inquieta e aberta ao novo.',
      'É a energia de quem tende a aprender vivendo, experimentando e mudando de cenário.',
    ],
    potencialidades: [
      'Pode adaptar-se a quase tudo e transformar crise em oportunidade.',
      'Tem potencial para conectar mundos, ideias e pessoas diferentes.',
    ],
    talentos: [
      'Negociar, vender, comunicar, viajar, aprender rápido e improvisar.',
      'Enxergar saídas que ninguém viu.',
    ],
    motivacoes: [
      'Liberdade, experiências novas e a sensação de vida pulsando.',
      'O desejo de viver sem amarras de rotinas ou de expectativas alheias.',
    ],
    luz: [
      'Versatilidade, coragem para mudar e magnetismo.',
      'Uma energia que traz frescor e movimento aos ambientes.',
    ],
    sombra: [
      'Pode tender à impulsividade, à inconstância ou aos excessos.',
      'Em fases de insegurança, a energia do 5 tende a fugir em vez de resolver.',
    ],
    desafios: [
      'Escolher e sustentar compromissos sem sentir que perdeu a liberdade.',
      'Usar a mudança como crescimento, não como fuga.',
    ],
    aprendizados: [
      'Liberdade com responsabilidade é a liberdade que dura.',
      'Profundidade também é uma forma de aventura.',
    ],
    relacionamentos: [
      'Nos afetos, o 5 costuma ser intenso, divertido e sedutor; precisa de espaço e de novidade.',
      'Tende a se sentir sufocado com controle; o cuidado é manter a presença mesmo quando a rotina chega.',
    ],
    carreira: [
      'Favorece vendas, comércio, turismo, comunicação, eventos, tecnologia e funções com variedade.',
      'Rende melhor com desafios novos do que com tarefas repetitivas.',
    ],
    dinheiro: [
      'O dinheiro tende a entrar por várias fontes e oportunidades inesperadas.',
      'O ponto de atenção é a oscilação: ganhar bem e gastar rápido.',
    ],
    desenvolvimentoPessoal: [
      'Crescer, para o 5, é encontrar um centro estável dentro do movimento.',
      'Disciplina leve transforma inquietação em realização.',
    ],
    cicloEncerramento: [
      'Encerra ciclos com facilidade, às vezes até cedo demais.',
      'Fecha melhor quando se pergunta se está saindo por escolha ou por fuga.',
    ],
    cicloTransformacao: [
      'A transformação é quase o estado natural do 5: viagens, mudanças e rupturas costumam marcar sua trajetória.',
      'Muda de pele quando muda de ambiente.',
    ],
    cicloRecomeco: [
      'Recomeça com ousadia e curiosidade, muitas vezes em lugares ou áreas totalmente novas.',
      'O recomeço do 5 costuma vir acompanhado de uma sensação de libertação.',
    ],
  },

  6: {
    arquetipo: 'O Cuidador',
    palavrasChave: ['amor', 'família', 'responsabilidade', 'harmonia', 'beleza'],
    caracteristicas: [
      'O 6 simboliza o lar e o cuidado: uma vibração afetiva, responsável e acolhedora.',
      'É a energia de quem tende a sentir que precisa zelar pelos outros e pelo bem-estar do ambiente.',
    ],
    potencialidades: [
      'Pode criar ambientes de acolhimento e beleza onde estiver.',
      'Tem potencial para curar relações e unir famílias e equipes.',
    ],
    talentos: [
      'Cuidar, aconselhar, ensinar, harmonizar e embelezar.',
      'Assumir responsabilidades com dedicação genuína.',
    ],
    motivacoes: [
      'Amar, receber amor e ver as pessoas queridas bem.',
      'O desejo de harmonia, beleza e sentido de dever cumprido.',
    ],
    luz: [
      'Generosidade, lealdade e senso de justiça afetiva.',
      'Um afeto que acolhe e protege.',
    ],
    sombra: [
      'Pode tender ao perfeccionismo, ao controle "por amor" ou à sobrecarga de responsabilidades.',
      'Em fases de insegurança, a energia do 6 tende a se cobrar demais e a esperar gratidão em troca.',
    ],
    desafios: [
      'Cuidar sem controlar e ajudar sem se anular.',
      'Aceitar que cada pessoa tem o próprio tempo e as próprias escolhas.',
    ],
    aprendizados: [
      'O autocuidado também é uma forma de amor.',
      'Imperfeição e beleza podem conviver.',
    ],
    relacionamentos: [
      'Nos afetos, o 6 costuma ser dedicado, romântico e protetor; valoriza compromisso e construção a dois.',
      'Tende a assumir o papel de quem resolve tudo; o cuidado é não virar a mãe ou o pai do par.',
    ],
    carreira: [
      'Favorece saúde, educação, terapias, estética, decoração, gastronomia, recursos humanos e serviços.',
      'Rende muito onde o trabalho tem propósito e beneficia pessoas.',
    ],
    dinheiro: [
      'O dinheiro tende a vir pelo serviço bem feito e pela confiança que inspira.',
      'O ponto de atenção é gastar com os outros e esquecer de si, ou cobrar menos do que vale.',
    ],
    desenvolvimentoPessoal: [
      'Crescer, para o 6, é aprender a receber tanto quanto oferece.',
      'Soltar o controle amplia a capacidade de amar.',
    ],
    cicloEncerramento: [
      'Encerra ciclos com dificuldade quando envolvem pessoas queridas; tende a se sentir responsável pelo fim.',
      'Fecha melhor quando entende que deixar ir também é cuidar.',
    ],
    cicloTransformacao: [
      'Transforma-se por meio da família, da casa e dos compromissos afetivos.',
      'As grandes viradas costumam envolver mudança de papel: de quem só cuida para quem também recebe cuidado.',
    ],
    cicloRecomeco: [
      'Recomeça reconstruindo o lar, a rotina de afeto ou um novo compromisso.',
      'O recomeço do 6 ganha força quando passa a se incluir na lista de prioridades.',
    ],
  },

  7: {
    arquetipo: 'O Sábio',
    palavrasChave: ['introspecção', 'análise', 'espiritualidade', 'estudo', 'intuição'],
    caracteristicas: [
      'O 7 simboliza a busca interior: uma vibração reflexiva, observadora e profunda.',
      'É a energia de quem tende a querer entender o porquê das coisas antes de agir.',
    ],
    potencialidades: [
      'Pode desenvolver conhecimento especializado e uma intuição muito apurada.',
      'Tem potencial para enxergar além das aparências.',
    ],
    talentos: [
      'Pesquisar, analisar, estudar, investigar e ensinar com profundidade.',
      'Unir razão e intuição na tomada de decisões.',
    ],
    motivacoes: [
      'Compreender a vida, encontrar sentido e ter tempo para si.',
      'O desejo de verdade, silêncio e conhecimento.',
    ],
    luz: [
      'Sabedoria, discernimento e profundidade espiritual.',
      'Uma presença serena que costuma inspirar confiança.',
    ],
    sombra: [
      'Pode tender ao isolamento, à desconfiança ou ao excesso de crítica.',
      'Em fases de insegurança, a energia do 7 tende a se fechar e a pensar demais antes de sentir.',
    ],
    desafios: [
      'Confiar e se abrir sem perder a própria profundidade.',
      'Transformar conhecimento em ação no mundo.',
    ],
    aprendizados: [
      'Nem tudo precisa ser explicado para ser vivido.',
      'Partilhar o que sabe multiplica o próprio saber.',
    ],
    relacionamentos: [
      'Nos afetos, o 7 costuma ser reservado e seletivo; precisa de conexão intelectual e de respeito ao seu espaço.',
      'Tende a demorar para confiar; o cuidado é não confundir proteção com distância.',
    ],
    carreira: [
      'Favorece pesquisa, ciência, tecnologia, análise, consultoria, espiritualidade, escrita e ensino especializado.',
      'Rende muito onde pode se aprofundar e ser referência técnica.',
    ],
    dinheiro: [
      'O dinheiro tende a vir pela especialização e pelo conhecimento raro.',
      'O ponto de atenção é o desinteresse pelo lado material, que pode deixar oportunidades passarem.',
    ],
    desenvolvimentoPessoal: [
      'Crescer, para o 7, é levar a sabedoria interior para a vida prática.',
      'A fé — em si, na vida ou no sagrado — costuma ser o eixo da sua evolução.',
    ],
    cicloEncerramento: [
      'Encerra ciclos em silêncio, muitas vezes depois de longa reflexão.',
      'Fecha melhor quando se permite sentir, e não apenas compreender, o que terminou.',
    ],
    cicloTransformacao: [
      'Transforma-se por dentro: estudos, crises de sentido e experiências espirituais costumam marcar as viradas.',
      'A mudança do 7 é primeiro de consciência, depois de cenário.',
    ],
    cicloRecomeco: [
      'Recomeça depois de um período de recolhimento, como quem volta de um retiro.',
      'O recomeço ganha força quando nasce de uma convicção interior.',
    ],
  },

  8: {
    arquetipo: 'O Realizador',
    palavrasChave: ['poder', 'prosperidade', 'ambição', 'gestão', 'conquista'],
    caracteristicas: [
      'O 8 simboliza a realização material: uma vibração ambiciosa, estratégica e determinada.',
      'É a energia de quem tende a pensar grande e a querer resultados concretos.',
    ],
    potencialidades: [
      'Pode construir prosperidade, gerir grandes projetos e exercer autoridade com justiça.',
      'Tem potencial para transformar visão em resultado.',
    ],
    talentos: [
      'Liderar, administrar, negociar, investir e organizar recursos.',
      'Enxergar oportunidades de crescimento onde outros veem risco.',
    ],
    motivacoes: [
      'Conquistar, prosperar e ter reconhecimento pelo que realiza.',
      'O desejo de segurança material e de poder decidir o próprio destino.',
    ],
    luz: [
      'Força, coragem executiva e senso de justiça.',
      'Uma capacidade de realizar que costuma gerar oportunidades para muita gente.',
    ],
    sombra: [
      'Pode tender ao excesso de controle, ao materialismo ou ao trabalho sem pausa.',
      'Em fases de insegurança, a energia do 8 tende a medir o próprio valor pelo que tem ou pelo que produz.',
    ],
    desafios: [
      'Usar o poder com ética e equilíbrio.',
      'Lembrar que sucesso também inclui saúde, afeto e tempo livre.',
    ],
    aprendizados: [
      'Prosperidade é fluxo: o que circula com justiça tende a voltar.',
      'Autoridade verdadeira inspira, não intimida.',
    ],
    relacionamentos: [
      'Nos afetos, o 8 costuma ser protetor, leal e generoso; aprecia parceiros com ambição própria.',
      'Tende a demonstrar amor provendo; o cuidado é não substituir presença por entrega material.',
    ],
    carreira: [
      'Favorece gestão, negócios, finanças, direito, empreendedorismo, cargos de decisão e vendas de alto valor.',
      'Rende muito onde há metas ousadas e autonomia para decidir.',
    ],
    dinheiro: [
      'O 8 é tradicionalmente associado ao dinheiro: tende a ganhar bem quando une estratégia e ética.',
      'O ponto de atenção são os ciclos de alta e baixa; planejamento é o que dá estabilidade.',
    ],
    desenvolvimentoPessoal: [
      'Crescer, para o 8, é equilibrar o mundo material e o mundo interior.',
      'A humildade transforma poder em influência positiva.',
    ],
    cicloEncerramento: [
      'Encerra ciclos de forma pragmática, avaliando custo e benefício.',
      'Fecha melhor quando reconhece também o que aprendeu, e não só o que perdeu ou ganhou.',
    ],
    cicloTransformacao: [
      'Transforma-se por meio de conquistas e perdas materiais, que costumam redefinir prioridades.',
      'As grandes viradas do 8 tendem a envolver poder, dinheiro e escolhas de carreira.',
    ],
    cicloRecomeco: [
      'Recomeça com estratégia: reconstrói com mais experiência e mais força.',
      'O recomeço do 8 costuma ser a volta por cima.',
    ],
  },

  9: {
    arquetipo: 'O Humanitário',
    palavrasChave: ['compaixão', 'conclusão', 'sabedoria', 'generosidade', 'desapego'],
    caracteristicas: [
      'O 9 simboliza a completude: uma vibração generosa, idealista e sensível ao coletivo.',
      'É a energia de quem tende a olhar para o todo e a se comover com a dor alheia.',
    ],
    potencialidades: [
      'Pode inspirar, acolher e contribuir para causas maiores do que a própria história.',
      'Tem potencial para uma sabedoria que nasce das muitas experiências vividas.',
    ],
    talentos: [
      'Aconselhar, ensinar, criar arte, servir e compreender pessoas muito diferentes.',
      'Ver o lado humano de qualquer situação.',
    ],
    motivacoes: [
      'Fazer diferença no mundo e viver com propósito.',
      'O desejo de servir, compreender e ser útil.',
    ],
    luz: [
      'Compaixão, tolerância e generosidade.',
      'Uma visão ampla que ajuda a perdoar e a seguir em frente.',
    ],
    sombra: [
      'Pode tender ao sacrifício excessivo, à mágoa guardada ou à dificuldade de soltar o passado.',
      'Em fases de insegurança, a energia do 9 tende a sentir falta de compreensão e a se afastar.',
    ],
    desafios: [
      'Desapegar sem endurecer o coração.',
      'Servir aos outros sem se esquecer de si.',
    ],
    aprendizados: [
      'Todo fim abre espaço para algo mais verdadeiro.',
      'Perdoar é um ato de libertação pessoal.',
    ],
    relacionamentos: [
      'Nos afetos, o 9 costuma ser romântico, generoso e idealista; ama de forma ampla.',
      'Tende a idealizar o par; o cuidado é enxergar a pessoa real e não só o potencial dela.',
    ],
    carreira: [
      'Favorece artes, educação, saúde, terapias, causas sociais, comunicação e trabalhos com impacto coletivo.',
      'Rende muito onde o trabalho tem significado e alcance.',
    ],
    dinheiro: [
      'O dinheiro tende a fluir quando o trabalho tem propósito; o 9 costuma prosperar servindo bem.',
      'O ponto de atenção é a generosidade sem limites e a dificuldade de cobrar o justo.',
    ],
    desenvolvimentoPessoal: [
      'Crescer, para o 9, é transformar idealismo em ação concreta.',
      'Aprender a fechar portas com amor é sua grande lição.',
    ],
    cicloEncerramento: [
      'O 9 é a própria energia do encerramento: tende a viver finais de forma intensa e transformadora.',
      'Fecha melhor quando agradece o que foi vivido e solta sem rancor.',
    ],
    cicloTransformacao: [
      'Transforma-se por meio de perdas, despedidas e grandes compreensões.',
      'As viradas costumam vir quando aceita que alguns capítulos precisam terminar.',
    ],
    cicloRecomeco: [
      'Recomeça depois de limpar o terreno: o novo só entra quando o velho sai.',
      'O recomeço do 9 tende a ser mais consciente e mais leve.',
    ],
  },

  11: {
    arquetipo: 'O Mensageiro (número mestre)',
    raiz: 2,
    palavrasChave: ['intuição', 'inspiração', 'sensibilidade', 'visão', 'iluminação'],
    caracteristicas: [
      'O 11 é um número mestre: carrega a sensibilidade do 2 em uma frequência mais intensa, ligada à intuição e à inspiração.',
      'Simbolicamente, é a energia do canal — de quem tende a captar o que está no ar antes dos outros.',
    ],
    potencialidades: [
      'Pode inspirar pessoas e iluminar caminhos com ideias e palavras.',
      'Tem potencial para uma intuição muito acima da média.',
    ],
    talentos: [
      'Aconselhar, ensinar, criar, comunicar ideias inspiradoras e perceber o invisível.',
      'Unir sensibilidade e visão para orientar pessoas.',
    ],
    motivacoes: [
      'Viver com propósito elevado e servir de ponte entre o sensível e o concreto.',
      'O desejo de inspirar e de ter sua profundidade compreendida.',
    ],
    luz: [
      'Intuição, idealismo e capacidade de inspirar.',
      'Uma sensibilidade que costuma tocar quem está por perto.',
    ],
    sombra: [
      'Pode tender à ansiedade, ao nervosismo ou a expectativas altas demais sobre si.',
      'Em fases de sobrecarga, a energia do 11 tende a oscilar entre a inspiração e o esgotamento.',
    ],
    desafios: [
      'Cuidar do sistema nervoso e transformar intuição em passos práticos.',
      'Confiar no que sente sem se perder no que imagina.',
    ],
    aprendizados: [
      'A inspiração precisa de chão para florescer.',
      'Quando vive a vibração mais tranquila do 2, também está no seu caminho — não há pressa.',
    ],
    relacionamentos: [
      'Nos afetos, o 11 costuma buscar conexão profunda, quase espiritual; percebe muito do outro.',
      'Tende a se magoar com facilidade; o cuidado é comunicar o que sente em vez de esperar que adivinhem.',
    ],
    carreira: [
      'Favorece aconselhamento, terapias, artes, ensino, comunicação, espiritualidade e liderança inspiradora.',
      'Rende muito onde pode orientar e inspirar pessoas.',
    ],
    dinheiro: [
      'O dinheiro tende a vir quando a missão encontra uma forma prática de entrega.',
      'O ponto de atenção é desvalorizar o lado material por idealismo.',
    ],
    desenvolvimentoPessoal: [
      'Crescer, para o 11, é equilibrar sensibilidade e firmeza.',
      'Práticas de centramento costumam ajudar a canalizar sua intensidade.',
    ],
    cicloEncerramento: [
      'Encerra ciclos intuitivamente, muitas vezes sentindo o fim antes que ele aconteça.',
      'Fecha melhor quando confia nessa percepção sem dramatizar.',
    ],
    cicloTransformacao: [
      'Transforma-se por meio de revelações e "estalos" de consciência.',
      'As grandes viradas costumam vir acompanhadas de uma sensação de chamado.',
    ],
    cicloRecomeco: [
      'Recomeça guiada por uma inspiração ou por um propósito que reacende a chama.',
      'O recomeço do 11 costuma ter sentido de missão.',
    ],
  },

  22: {
    arquetipo: 'O Mestre Construtor (número mestre)',
    raiz: 4,
    palavrasChave: ['realização', 'visão prática', 'legado', 'grandes obras', 'disciplina'],
    caracteristicas: [
      'O 22 é um número mestre: une a visão do 11 à solidez do 4, ligado à capacidade de materializar grandes ideias.',
      'Simbolicamente, é a energia de quem tende a querer construir algo que sirva a muita gente.',
    ],
    potencialidades: [
      'Pode realizar projetos de grande alcance e deixar um legado concreto.',
      'Tem potencial para transformar sonhos coletivos em estruturas reais.',
    ],
    talentos: [
      'Planejar em grande escala, liderar equipes e unir visão e execução.',
      'Organizar sistemas, empresas e projetos complexos.',
    ],
    motivacoes: [
      'Construir algo que permaneça e beneficie outras pessoas.',
      'O desejo de realizar um propósito à altura do próprio potencial.',
    ],
    luz: [
      'Visão, disciplina e capacidade de realização.',
      'Uma força que costuma unir pessoas em torno de um objetivo.',
    ],
    sombra: [
      'Pode tender à autocobrança extrema, à rigidez ou à sensação de nunca ter feito o bastante.',
      'Em fases de insegurança, a energia do 22 tende a sentir o peso do tamanho do próprio sonho.',
    ],
    desafios: [
      'Dar um passo de cada vez sem perder a visão do todo.',
      'Confiar e delegar.',
    ],
    aprendizados: [
      'Grandes obras são feitas de pequenas entregas diárias.',
      'Quando vive a vibração do 4, também está construindo — a base vem antes do topo.',
    ],
    relacionamentos: [
      'Nos afetos, o 22 costuma ser leal, provedor e comprometido com a construção a dois.',
      'Tende a priorizar a missão; o cuidado é reservar tempo de qualidade para os afetos.',
    ],
    carreira: [
      'Favorece liderança, engenharia, arquitetura, gestão pública, grandes empresas, projetos sociais e políticas.',
      'Rende muito onde há escala e propósito.',
    ],
    dinheiro: [
      'O dinheiro tende a vir pela construção de estruturas e negócios sólidos.',
      'O ponto de atenção é investir tudo na obra e esquecer da própria reserva.',
    ],
    desenvolvimentoPessoal: [
      'Crescer, para o 22, é sustentar o sonho com paciência e humildade.',
      'Equilibrar ambição de legado e vida presente.',
    ],
    cicloEncerramento: [
      'Encerra ciclos quando percebe que a estrutura cumpriu sua função.',
      'Fecha melhor quando enxerga o fim como parte da obra maior.',
    ],
    cicloTransformacao: [
      'Transforma-se ao assumir responsabilidades maiores.',
      'As viradas costumam envolver mudança de escala: do pessoal para o coletivo.',
    ],
    cicloRecomeco: [
      'Recomeça com projeto e planta baixa: primeiro a visão, depois a fundação.',
      'O recomeço do 22 costuma ser o início de uma construção de longo prazo.',
    ],
  },

  33: {
    arquetipo: 'O Mestre do Amor (número mestre)',
    raiz: 6,
    palavrasChave: ['compaixão', 'ensino', 'cura', 'amor incondicional', 'serviço'],
    caracteristicas: [
      'O 33 é um número mestre raro: amplia o cuidado do 6 para um sentido de serviço e de amor mais universal.',
      'Simbolicamente, é a energia do mestre que ensina pelo exemplo e pelo acolhimento.',
    ],
    potencialidades: [
      'Pode acolher, ensinar e ajudar a curar relações e comunidades.',
      'Tem potencial para unir sabedoria e afeto em tudo o que faz.',
    ],
    talentos: [
      'Ensinar, cuidar, aconselhar, criar e inspirar pela generosidade.',
      'Perceber a dor alheia e oferecer conforto.',
    ],
    motivacoes: [
      'Servir com amor e ver as pessoas crescerem.',
      'O desejo de que o mundo seja um lugar mais gentil.',
    ],
    luz: [
      'Compaixão, entrega e sabedoria afetiva.',
      'Uma presença que costuma acalmar e fortalecer.',
    ],
    sombra: [
      'Pode tender ao sacrifício excessivo, à culpa ou a carregar o mundo nas costas.',
      'Em fases de sobrecarga, a energia do 33 tende a esquecer os próprios limites.',
    ],
    desafios: [
      'Amar sem se anular e ajudar sem querer salvar.',
      'Aceitar ajuda e descanso.',
    ],
    aprendizados: [
      'O amor também precisa de limites para ser saudável.',
      'Quando vive a vibração do 6, também está no caminho — o cuidado começa perto.',
    ],
    relacionamentos: [
      'Nos afetos, o 33 costuma ser devotado e acolhedor; ama de forma generosa.',
      'Tende a se colocar sempre em segundo plano; o cuidado é permitir receber cuidado também.',
    ],
    carreira: [
      'Favorece educação, saúde, terapias, aconselhamento, artes e projetos sociais.',
      'Rende muito onde o trabalho é uma forma de servir.',
    ],
    dinheiro: [
      'O dinheiro tende a vir pelo serviço com propósito.',
      'O ponto de atenção é cobrar pouco ou doar além do que pode.',
    ],
    desenvolvimentoPessoal: [
      'Crescer, para o 33, é unir entrega e autocuidado.',
      'Ensinar começa por cuidar bem de si.',
    ],
    cicloEncerramento: [
      'Encerra ciclos com compaixão, mas pode adiar finais para não ferir ninguém.',
      'Fecha melhor quando entende que encerrar também pode ser um ato de amor.',
    ],
    cicloTransformacao: [
      'Transforma-se por meio do serviço e das relações que cura e que a curam.',
      'As viradas costumam vir quando muda a forma de cuidar.',
    ],
    cicloRecomeco: [
      'Recomeça com um propósito de cuidado renovado.',
      'O recomeço do 33 costuma incluir o próprio coração entre os que precisam de amor.',
    ],
  },
};

module.exports = { NUMEROS };
