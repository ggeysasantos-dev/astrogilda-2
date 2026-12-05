'use strict';
/**
 * Lições cármicas (números ausentes no nome) e desafios numerológicos (0–8).
 * Sempre formulados como convite ao aprendizado, nunca como punição ou defeito.
 */

const LICOES_CARMICAS = Object.freeze({
  1: {
    licao: ['Desenvolver iniciativa e confiança na própria voz.', 'Aprender a tomar a frente das próprias escolhas.'],
    comoAparece: ['Situações que pedem posicionamento e decisões individuais.'],
    caminho: ['Praticar pequenas decisões sem consultar todo mundo.'],
  },
  2: {
    licao: ['Desenvolver paciência, escuta e cooperação.', 'Aprender a construir com o outro.'],
    comoAparece: ['Situações que pedem tato, espera e trabalho em dupla.'],
    caminho: ['Cultivar a escuta ativa e a diplomacia no dia a dia.'],
  },
  3: {
    licao: ['Desenvolver a expressão e a leveza.', 'Aprender a comunicar o que sente.'],
    comoAparece: ['Situações em que calar custa mais do que falar.'],
    caminho: ['Criar canais de expressão: escrita, arte, conversa.'],
  },
  4: {
    licao: ['Desenvolver organização, método e constância.', 'Aprender a construir passo a passo.'],
    comoAparece: ['Situações que cobram disciplina e cumprimento de prazos.'],
    caminho: ['Criar rotinas simples e sustentáveis.'],
  },
  5: {
    licao: ['Desenvolver flexibilidade e abertura ao novo.', 'Aprender a lidar com mudanças sem medo.'],
    comoAparece: ['Mudanças inesperadas que pedem adaptação.'],
    caminho: ['Experimentar o novo em pequenas doses.'],
  },
  6: {
    licao: ['Desenvolver responsabilidade afetiva e cuidado.', 'Aprender a se comprometer com as pessoas.'],
    comoAparece: ['Situações familiares e afetivas que pedem presença.'],
    caminho: ['Assumir compromissos possíveis e honrá-los.'],
  },
  7: {
    licao: ['Desenvolver a fé, a introspecção e o estudo.', 'Aprender a confiar na própria intuição.'],
    comoAparece: ['Momentos que pedem pausa, reflexão e aprofundamento.'],
    caminho: ['Reservar tempo de silêncio e estudo.'],
  },
  8: {
    licao: ['Desenvolver a relação saudável com dinheiro e poder.', 'Aprender a administrar recursos e assumir autoridade.'],
    comoAparece: ['Situações financeiras e de liderança que pedem firmeza.'],
    caminho: ['Organizar as finanças e assumir decisões com responsabilidade.'],
  },
  9: {
    licao: ['Desenvolver compaixão, tolerância e desapego.', 'Aprender a encerrar ciclos e perdoar.'],
    comoAparece: ['Finais e despedidas que pedem compreensão.'],
    caminho: ['Praticar a gratidão e a generosidade.'],
  },
});

const DESAFIOS = Object.freeze({
  0: {
    desafio: ['O desafio da escolha: todos os caminhos parecem possíveis, e decidir é a lição.', 'O desafio de encontrar o próprio rumo entre muitas possibilidades.'],
    comoAparece: ['Dúvida, excesso de opções ou falta de direção clara.'],
    caminho: ['Escolher um foco e confiar na própria decisão.'],
  },
  1: {
    desafio: ['Afirmar-se sem se impor.', 'Ter coragem de ser quem é.'],
    comoAparece: ['Insegurança em se posicionar ou, no outro extremo, teimosia.'],
    caminho: ['Praticar a autoconfiança com escuta.'],
  },
  2: {
    desafio: ['Lidar com a sensibilidade sem se fragilizar.', 'Não depender da aprovação alheia.'],
    comoAparece: ['Melindre, insegurança ou dificuldade de dizer não.'],
    caminho: ['Fortalecer a autoestima e os limites.'],
  },
  3: {
    desafio: ['Expressar-se com autenticidade.', 'Vencer a autocrítica e a dispersão.'],
    comoAparece: ['Dificuldade de mostrar o que sente ou de concluir projetos.'],
    caminho: ['Dar forma ao que sente e terminar o que começa.'],
  },
  4: {
    desafio: ['Equilibrar disciplina e flexibilidade.', 'Construir sem enrijecer.'],
    comoAparece: ['Rigidez, desorganização ou resistência à rotina.'],
    caminho: ['Criar estrutura com espaço para o imprevisto.'],
  },
  5: {
    desafio: ['Usar a liberdade com responsabilidade.', 'Mudar sem fugir.'],
    comoAparece: ['Impulsividade, inquietação ou medo de mudanças.'],
    caminho: ['Fazer mudanças conscientes e sustentar compromissos.'],
  },
  6: {
    desafio: ['Cuidar sem controlar.', 'Equilibrar responsabilidade com os outros e consigo.'],
    comoAparece: ['Perfeccionismo, cobranças ou sobrecarga afetiva.'],
    caminho: ['Aceitar a imperfeição e dividir responsabilidades.'],
  },
  7: {
    desafio: ['Confiar e se abrir.', 'Unir razão e fé.'],
    comoAparece: ['Isolamento, desconfiança ou excesso de análise.'],
    caminho: ['Partilhar o que pensa e sente com pessoas de confiança.'],
  },
  8: {
    desafio: ['Relacionar-se bem com dinheiro e poder.', 'Ter ambição com equilíbrio.'],
    comoAparece: ['Medo de prosperar ou apego excessivo ao controle material.'],
    caminho: ['Administrar recursos com ética e planejamento.'],
  },
});

module.exports = { LICOES_CARMICAS, DESAFIOS };
