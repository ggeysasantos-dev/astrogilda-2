# Módulo 06 — Motor de personalização dos banhos ritualísticos

O motor escolhe, para cada consulta do Portal de Ano Novo, um **banho de limpeza e renovação** e um **banho de prosperidade e abertura de caminhos**. A escolha parte das cartas, da orientação, das posições, das combinações, da alquimia e dos números da pessoa.

A inteligência **seleciona** receitas do catálogo. Ela **não inventa** receitas nem quantidades. Só os textos de apresentação são compostos a partir da consulta: nome personalizado, justificativa, mentalização e momento.

## 1. Antes de liberar: aprovação das receitas

As 24 receitas foram montadas com critérios conservadores:
- plantas de uso doméstico;
- sem óleos essenciais, sal, canela, cravo ou cascas cítricas;
- 1 litro de água, infusão morna e quantidades baixas.

Mesmo assim, **nenhuma está aprovada ainda**. A especificação pede que só receitas avaliadas e aprovadas cheguem ao consulente, e a avaliação de segurança na pele precisa ser feita por um profissional habilitado (farmacêutico, fitoterapeuta ou dermatologista).

1. Abra `docs/CATALOGO-BANHOS.md`. Ele traz as receitas completas, os ingredientes, as contraindicações e as referências.
2. Para cada receita aprovada, copie a linha "Aprovação" para `src/banhos/aprovacoes.json`, com o nome e o registro de quem revisou e a data.
3. Cada aprovação fica presa a uma **assinatura** do conteúdo da receita. Se alguém mudar um texto ou uma quantidade, a receita volta sozinha para "aguardando revisão".

**Enquanto não houver aprovação:**
- **Produção:** o consulente recebe a versão do ritual **sem contato com a pele** (ritual da água e do papel; ritual da semente).
- **Modo de teste** (`ASTROGILDA_PORTAL_TESTE=1`): as receitas aparecem marcadas como provisórias, e o relatório sai como provisório.

## 2. Como a escolha é feita

**Banho de limpeza.** O motor analisa as cartas 1 (lição), 2 (gratidão) e 3 (desapego): temas, peso da carta e modo da inversão. Também entram o ano pessoal que se encerra, os desafios numerológicos e os pares ligados ao encerramento. Com isso, ele identifica a finalidade predominante entre nove:
- encerramento de ciclos;
- desapego emocional;
- renovação;
- serenidade;
- clareza;
- amor-próprio;
- reorganização de prioridades;
- superação de padrões limitantes;
- recuperação da confiança.

**Banho de prosperidade.** O motor analisa as cartas 4 (oportunidades), 5 (foco) e 6 (conselho), com temas e naipes. Também entram o novo ano pessoal, a expressão, a alma, o caminho de vida, a personalidade e a palavra do ano. Ele identifica a dimensão predominante entre onze, e prosperidade **não é só dinheiro**:
- prosperidade financeira;
- crescimento profissional;
- empreendedorismo;
- reconhecimento;
- criatividade;
- amor e relacionamentos;
- confiança;
- autonomia;
- organização;
- estabilidade;
- novas oportunidades.

**Escolha da receita.**
1. Cada receita tem um perfil de finalidades e dimensões.
2. Ganha a de maior aderência entre as aprovadas e compatíveis com as restrições.
3. Os dois banhos nunca usam a mesma receita.
4. Quando várias receitas empatam tecnicamente (até 8% de diferença), o desempate é fixo para aquela consulta. Assim, pessoas diferentes não recebem sempre o mesmo banho, e a mesma consulta recebe sempre o mesmo resultado.

**Explicação da escolha.** Os motivos ficam registrados internamente: perfil, contribuições de cada carta e número, receitas consideradas e critério de desempate. A rota interna `GET /api/admin/banhos/:id/motivos` (cabeçalho `X-Astrogilda-Admin` = `ASTROGILDA_ADMIN_TOKEN`) explica por que aquele banho foi escolhido.

## 3. Segurança

**Perguntas antes de preparar os banhos.** O consulente informa:
- alergias, por grupo de plantas;
- pele sensível;
- gestação ou amamentação;
- dermatite ou pele lesionada;
- se prefere um ritual sem contato com a pele.

**Essas respostas não são gravadas.** Fica guardado apenas quantas receitas foram excluídas.

**Regras aplicadas:**
- **Alergia:** exclui todo o grupo botânico informado.
- **Pele sensível:** exclui os ingredientes de risco moderado (alecrim, hortelã, louro, capim-limão).
- **Gestação, amamentação, dermatite, preferência ou menor de 18 anos:** o ritual sai sem contato com a pele.

**Toda receita traz:**
- teste de sensibilidade no antebraço;
- áreas a evitar;
- água morna, nunca quente;
- aviso de não ingerir;
- o que fazer se irritar;
- avisos de confusão com plantas tóxicas, como espirradeira × louro e poejo × hortelã.

**O motor não deduz nada sobre saúde a partir das cartas ou dos números.** Nenhum texto promete resultado: o controle de qualidade barra palavras como "garante", "cura" e "vai atrair".

## 4. Estrutura de cada banho (entregue ao relatório)

- Nome personalizado.
- Justificativa ("Por que este banho foi escolhido para você?"), que cita as cartas, as combinações e os números.
- Ingredientes, com quantidade em medida doméstica, significado simbólico, substituições e ilustração.
- Água.
- Modo de preparo, em 7 passos numerados: preparação, água, aquecimento, ordem de inclusão, tempo, coar e temperatura.
- Modo de utilização: banho habitual, como usar, regiões a evitar, enxágue e cuidados depois.
- Momento sugerido, apresentado sempre como sugestão: limpeza antes da virada; prosperidade depois da limpeza, perto da celebração. Se a consulta for em janeiro, o texto se adapta.
- Mentalização personalizada, em primeira pessoa e diferente da afirmação.
- Cuidados e contraindicações.

**Afirmação geral da virada:** é a afirmação da consulta, que agora integra aprendizado, desapego, oportunidade, direção e talento (número de expressão).

## 5. Integridade

- **Uma vez por consulta:** a seleção é feita uma vez e guardada em `dados/banhos/<consulta>.json`, que não pode ser sobrescrito.
- **Relatório:** o Módulo 05 apenas lê esse arquivo. O gerador do PDF não altera receitas.
- **Exclusão LGPD:** apaga também os banhos da consulta.

## 6. Rotas

| Rota | Uso |
|---|---|
| `POST /api/tarot/tiragens/:id/banhos` | `{ nome, dataNascimento, restricoes }` → prepara (ou devolve os já preparados) |
| `GET /api/tarot/tiragens/:id/banhos` | Banhos já preparados |
| `GET /api/admin/banhos/catalogo` | Situação de aprovação das 24 receitas (rota interna) |
| `GET /api/admin/banhos/:id/motivos` | Explicação da escolha (rota interna) |

## 7. Arquivos

`src/banhos/`:
- `ingredientes.js`: banco de ingredientes
- `receitas.js`: catálogo
- `catalogo.js`: aprovação e assinatura
- `aprovacoes.json`
- `motor.js`
- `qualidade.js`
- `servico.js`

Outros:
- `scripts/gerar-catalogo-banhos.js`
- `docs/CATALOGO-BANHOS.md`
- `test/banhos.modulo06.test.js`

Na tela:
- seção "Seu ritual personalizado da virada" no painel da leitura;
- questionário de segurança, que também aparece antes do relatório completo.

## 8. Testes

- 126 testes passando (8 deles do Módulo 06).
- **Banco e catálogo:** campos, 24 receitas na distribuição pedida, limites de quantidade e compatibilidade.
- **Status:** aprovação e invalidação quando a receita muda.
- **Seleção:** variação entre consulentes, mesma consulta com o mesmo resultado, motivos registrados, sem repetir receita.
- **Restrições:** alergia, pele sensível, gestação e menor de idade.
- **Sem aprovação:** entrega a alternativa sem contato com a pele.
- **Controle de qualidade:** barra quantidade alterada, promessa, falta de cuidados e justificativa genérica.
- **Serviço:** prepara uma vez, não grava restrições nem dados pessoais, recusa outra pessoa e explica a escolha.
- **Navegador:** questionário, banhos na tela e relatório com os banhos.
