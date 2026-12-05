# Módulo 07 — Motor de personalização das cores da sorte

## Antes de liberar

A especificação pede que os pesos sejam documentados e **validados antes do uso comercial**. Os pesos iniciais estão abaixo e podem ser trocados sem mexer no código, pela variável `ASTROGILDA_PESOS_CORES`, por exemplo `{"A":0.3,"B":0.2,"C":0.3,"D":0.2}`.

Sugestão: leia 10 a 15 recomendações reais em modo de teste, de pessoas que você conhece, antes de aprovar os pesos.

---

Este módulo cruza quatro fontes para escolher as cores da **virada** e do **ano**: numerologia, ciclo numerológico, tarô com a alquimia interpretativa e calendário chinês. A metodologia é uma **integração simbólica própria da Astrogilda**, inspirada nessas tradições. Ela **não** é um mapa de BaZi (os quatro pilares não são calculados) nem uma análise completa de Feng Shui. O relatório diz isso ao cliente.

## 1. Calendário chinês (convenção adotada)

- **Início do ano:** o ano chinês começa no **Ano Novo Lunar** (Festival da Primavera), e não na transição solar Lichun usada por algumas escolas de BaZi.
- **Tabela:** as datas de 1900 a 2100 estão em `src/cores/calendario-chines-dados.json`. Foram calculadas por `scripts/gerar-calendario-chines.js` com a regra moderna:
  - o mês 11 contém o solstício de inverno;
  - o mês bissexto é o primeiro sem termo solar principal;
  - os dias seguem o horário da China;
  - os algoritmos são os de Jean Meeus, com ΔT de Espenak e Meeus.
- **Conferência:** a tabela bate com as datas publicadas, inclusive nos anos com mês bissexto (1985, 2033, 2034).
- **Nascidos em janeiro ou fevereiro,** antes do Ano Novo Lunar, pertencem ao ano chinês anterior. Exemplo: 26/01/1990 é Serpente de Terra; 27/01/1990 já é Cavalo de Metal.
- **Ano consultado:** a **Cabra de Fogo (Yin)** começa em **06/02/2027** e vai até 25/01/2028.
- **Réveillon:** a passagem de 31/12/2026 para 01/01/2027 ainda acontece no **Cavalo de Fogo (Yang)**, que vai até 05/02/2027.
- **Por isso:**
  - as **cores da virada** consideram o ciclo vigente na noite do Réveillon, com um peso menor para o ciclo seguinte;
  - as **cores do ano** consideram o novo ciclo.
- **Horário e cidade de nascimento:** são aceitos, mas **não usados nem gravados**, porque os pilares do BaZi não são calculados. A rastreabilidade registra apenas se foram informados.

## 2. Cinco elementos

Cores, correspondências e ciclos seguem a especificação:
- **Ciclo de geração:** Madeira → Fogo → Terra → Metal → Água → Madeira.
- **Ciclo de controle:** Madeira controla a Terra, a Terra a Água, a Água o Fogo, o Fogo o Metal e o Metal a Madeira.
- **Dourados:** o amarelo dourado (Terra, #E2A72E) e o dourado metálico (Metal, #B8962E) são cores distintas.
- **Variações entre escolas:** o rosa é tratado como tom suave do Fogo. O roxo fica no Fogo, como pede a especificação.

**O controle não é tratado como azar.** Quando o elemento do ano "controla" o do nascimento, o texto fala em "relação de ajuste" e indica o elemento-ponte, aquele que o ano gera e que gera o elemento da pessoa. Exemplo: Fogo do ano e Metal do nascimento têm a Terra como ponte.

**Não há diagnóstico de excesso ou falta de elementos** a partir do ano de nascimento.

## 3. Matriz de decisão

| Dimensão | Peso inicial | O que entra |
|---|---|---|
| A — Numerologia individual | 30% | Expressão 25%, alma 25%, caminho de vida 15%, maturidade 15%, personalidade 10%, desafio atual 10% (proporções internas). O caminho de vida pesa menos que a alma e a expressão, como pede a especificação. |
| B — Ciclo numerológico | 20% | **Virada:** ano pessoal que se encerra, novo ano pessoal, ano universal e arcano anual. **Ano:** novo ano pessoal, ano universal e arcano anual. |
| C — Tarô e alquimia | 30% | As seis cartas, com o peso da posição. Na virada, o desapego e o conselho pesam mais; no ano, o foco, as oportunidades e o conselho. Também entram os temas, a orientação e o modo da inversão, os pares da alquimia e a palavra do ano. |
| D — Calendário chinês | 20% | Elemento do ano; relação entre o elemento do nascimento e o do ano (geração, controle e ponte); elemento do nascimento; relação entre os animais (trígono de harmonia ou oposição, que é tratada como ajuste, nunca como azar). |

**O tarô não é convertido diretamente** para os cinco elementos (Paus = Fogo etc.). A ponte é feita pelos **temas interpretativos** (Anexos C e D):
- **Temas favoráveis** apontam o elemento que os representa.
- **Temas desafiadores** apontam o elemento que ajuda a atravessá-los. Exemplo: medo pede Fogo e Terra (coragem e segurança).
- **A posição muda a leitura:** na posição de desapego, o tema favorável aponta para o elemento que ele **gera**. No ciclo de geração, é o elemento que ajuda a "drenar" e soltar.

**Nota de cada cor** (por dimensão): 55% elemento + 20% temas + 15% finalidades + 10% bônus das cores associadas aos números. A nota final é a soma ponderada das quatro dimensões.

**Redistribuição:** se faltar o calendário chinês (data fora de 1900–2100), o peso de D é distribuído para A, B e C, na proporção delas.

**Desempate:** nota total → dimensão C → dimensão A → ordem do ciclo de geração a partir do elemento do ano → identificador da cor.

## 4. Seleção

**Virada:** cor principal (maior nota) + **até 2** complementares.
- Cada complementar precisa ter nota de pelo menos 72% da principal.
- Os elementos precisam ser diferentes.
- Se nenhuma cor atingir esse nível, a virada fica com uma cor só.

**Ano:**
- **Predominante:** a cor de maior nota que representa a **finalidade principal** da consulta.
- **Complementares:** uma por finalidade fundamentada, até 4. Uma finalidade é fundamentada quando chega a 45% da principal, somando tarô, numerologia e ciclo; e a cor precisa ter nota de pelo menos 60% da predominante.
- **As posições não são preenchidas à força:** em 400 consultas de teste, o número de cores do ano variou de 1 a 5.

**Combinações por finalidade:**
- só para finalidades fundamentadas;
- usam cores da própria paleta;
- preferem pares ligados pelo ciclo de geração;
- evitam repetir o mesmo par.

## 5. Explicação de cada cor

Cada cor traz:
- tonalidade, código e elemento;
- **por que foi escolhida**, só com as fontes que de fato pesaram: cartas (com a posição e a orientação), números e calendário chinês;
- **o que representa** para a pessoa;
- **quando usar**;
- **como usar**: roupas, acessórios, agenda, ambiente de trabalho, decoração, eventos;
- **por que é principal ou complementar**.

A explicação de como as cores da virada se complementam segue o ciclo de geração ou de equilíbrio. A paleta usa os códigos exatos do banco, nunca as cores da identidade da Astrogilda.

## 6. Rastreabilidade e integridade

- **O que fica gravado** em `dados/cores/<consulta>.json` (nunca sobrescrito):
  - números usados, cartas e temas, calendário;
  - pesos aplicados (e configurados), nota de todas as cores, por dimensão;
  - finalidades, critérios de desempate, versão da metodologia (`astrogilda-cores-1.0.0`);
  - um `hashEntrada`.
- **Reprodutibilidade:**
  - mesma consulta, mesmos dados e mesma versão: mesma seleção (o controle de qualidade recalcula e compara);
  - nova tiragem: nova avaliação.
- **O que não fica gravado:** nome, data de nascimento, horário e cidade.
- **Explicação interna:** `GET /api/admin/cores/:id/rastreabilidade`, com o cabeçalho `X-Astrogilda-Admin`.
- **Relatório:** só lê o que foi gravado.

## 7. Controle de qualidade

O controle confere:
- os números contra o Módulo 01 e a consulta;
- o calendário (ano de nascimento, ciclos da virada, Réveillon dentro do ciclo vigente, data do Ano Novo Lunar entre 21/01 e 20/02);
- as cartas e as orientações (nenhuma carta normal tratada como invertida);
- a cor contra o elemento e o código do banco;
- a ordem das notas;
- a presença das explicações, sem textos iguais para cores diferentes;
- que as combinações usem só finalidades fundamentadas;
- que não haja afirmação de BaZi ou Feng Shui completo;
- que não haja promessas ("garante", "atrai dinheiro") nem azar usado como argumento;
- que o resultado se repita ao recalcular.

## 8. Rotas e telas

| Rota | Uso |
|---|---|
| `POST /api/tarot/tiragens/:id/cores` | `{ nome, dataNascimento, horaNascimento?, cidadeNascimento? }` → prepara (ou devolve as já preparadas) |
| `GET /api/tarot/tiragens/:id/cores` | Cores já preparadas |
| `GET /api/admin/cores/:id/rastreabilidade` | Rastreabilidade completa (rota interna) |

**Na tela:** a seção "Suas cores de sorte" aparece na leitura do Portal. Ela é preparada sozinha quando a pessoa já se identificou na consulta.

**No relatório (Módulo 05):**
- a nota do Réveillon e do calendário chinês;
- as fichas completas de cada cor;
- a paleta com a classificação de cada cor;
- as combinações;
- a nota de metodologia.

## 9. Arquivos

`src/cores/`:
- `calendario-chines.js` e `calendario-chines-dados.json`
- `elementos.js`
- `correspondencias.js`
- `motor.js`
- `qualidade.js`
- `servico.js`

Outros:
- `scripts/gerar-calendario-chines.js`
- `test/cores.modulo07.test.js`

## Anexo A — Banco de cores

| Cor | Tonalidade | Código | Elemento | Finalidades |
|---|---|---|---|---|
| Verde-folha | verde médio, vivo | #4CAF50 | Madeira | novas oportunidades, criatividade, equilíbrio emocional |
| Verde-esmeralda | verde profundo e brilhante | #14946A | Madeira | crescimento profissional, prosperidade financeira, novas oportunidades |
| Verde-oliva | verde terroso, discreto | #6B7A34 | Madeira | estabilidade, sabedoria, organização |
| Verde-jade | verde suave azulado | #5FB79E | Madeira | equilíbrio emocional, amor, criatividade |
| Vermelho-rubi | vermelho intenso | #C0283A | Fogo | autoconfiança, empreendedorismo, reconhecimento |
| Laranja-solar | laranja vibrante | #F27C21 | Fogo | criatividade, empreendedorismo, novas oportunidades |
| Coral | coral rosado e quente | #FF7759 | Fogo | relacionamentos, amor, autoconfiança |
| Rosa | rosa claro (tom suave do Fogo) | #F29BBF | Fogo | amor, relacionamentos, equilíbrio emocional |
| Magenta | magenta vibrante | #D2338A | Fogo | reconhecimento, criatividade, autoconfiança |
| Roxo | roxo violeta | #7B3FA0 | Fogo | sabedoria, reconhecimento, equilíbrio emocional |
| Amarelo-sol | amarelo claro e luminoso | #F6C445 | Terra | autoconfiança, criatividade, relacionamentos |
| Amarelo-dourado | amarelo dourado (Terra), não metálico | #E2A72E | Terra | prosperidade financeira, estabilidade, reconhecimento |
| Bege | bege areia | #E6D5B8 | Terra | equilíbrio emocional, estabilidade, organização |
| Ocre | amarelo terroso | #C58F2C | Terra | organização, estabilidade, prosperidade financeira |
| Terracota | laranja-tijolo | #BF5F3A | Terra | empreendedorismo, estabilidade, relacionamentos |
| Marrom | marrom café | #7A5132 | Terra | estabilidade, organização, prosperidade financeira |
| Branco-pérola | branco quente | #F7F4EE | Metal | equilíbrio emocional, sabedoria, organização |
| Prata | cinza prateado claro | #C2C6CC | Metal | sabedoria, organização, equilíbrio emocional |
| Cinza-pedra | cinza médio | #8A9098 | Metal | organização, equilíbrio emocional, sabedoria |
| Dourado metálico | dourado de metal polido (Metal), não amarelo | #B8962E | Metal | prosperidade financeira, reconhecimento, crescimento profissional |
| Azul-céu | azul claro | #7DB7E3 | Água | equilíbrio emocional, relacionamentos, sabedoria |
| Azul-royal | azul médio intenso | #2F6FC0 | Água | sabedoria, crescimento profissional, organização |
| Azul-marinho | azul escuro profundo | #1F3A68 | Água | sabedoria, crescimento profissional, estabilidade |
| Preto | preto | #1E1E22 | Água | sabedoria, autoconfiança, organização |

## Anexo B — Números

| Número | Elementos | Cores | Finalidades | Justificativa |
|---|---|---|---|---|
| 1 | Fogo 70%, Madeira 30% | Vermelho-rubi, Laranja-solar | autoconfiança, empreendedorismo | o 1 é o número da iniciativa e da liderança, a energia que o Fogo representa |
| 2 | Água 60%, Terra 40% | Azul-céu, Bege | relacionamentos, equilíbrio emocional | o 2 fala de cooperação, escuta e sensibilidade: a fluidez da Água e o acolhimento da Terra |
| 3 | Fogo 60%, Madeira 40% | Laranja-solar, Verde-folha | criatividade, relacionamentos | o 3 é expressão, alegria e criação, que pedem o calor do Fogo e o crescimento da Madeira |
| 4 | Terra 80%, Metal 20% | Terracota, Marrom, Ocre | organização, estabilidade | o 4 é estrutura, método e construção, a natureza da Terra |
| 5 | Água 50%, Madeira 50% | Azul-royal, Verde-jade | novas oportunidades, criatividade | o 5 é movimento, adaptação e liberdade, como a Água que flui e a Madeira que cresce |
| 6 | Fogo 50%, Terra 50% | Rosa, Coral, Amarelo-dourado | amor, relacionamentos | o 6 é cuidado, afeto e lar: o calor do Fogo com a sustentação da Terra |
| 7 | Água 60%, Metal 40% | Azul-marinho, Prata | sabedoria, equilíbrio emocional | o 7 é reflexão, estudo e profundidade, qualidades da Água e do discernimento do Metal |
| 8 | Metal 50%, Terra 50% | Dourado metálico, Amarelo-dourado | prosperidade financeira, crescimento profissional, reconhecimento | o 8 é realização, gestão e valorização: o Metal que dá valor e a Terra que sustenta |
| 9 | Fogo 50%, Água 50% | Roxo, Azul-céu | sabedoria, equilíbrio emocional | o 9 é compaixão, visão ampla e encerramento, entre o Fogo que ilumina e a Água que acolhe |
| 11 | Metal 50%, Água 50% | Prata, Branco-pérola, Azul-céu | sabedoria, equilíbrio emocional | o 11 é intuição e inspiração, que pedem a clareza do Metal e a sensibilidade da Água |
| 22 | Terra 60%, Metal 40% | Marrom, Dourado metálico | empreendedorismo, estabilidade, crescimento profissional | o 22 é construção em grande escala: a base da Terra e a precisão do Metal |
| 33 | Fogo 50%, Madeira 50% | Rosa, Verde-jade | amor, equilíbrio emocional | o 33 é o cuidado que inspira e cura, entre o afeto do Fogo e a renovação da Madeira |

## Anexo C — Temas → elementos

| Tema | Elementos |
|---|---|
| inicio | Madeira 60%, Fogo 40% |
| acao | Fogo 100% |
| liberdade | Água 50%, Madeira 50% |
| poder | Fogo 60%, Metal 40% |
| uniao | Fogo 50%, Terra 50% |
| espera | Água 60%, Terra 40% |
| harmonia | Água 40%, Terra 30%, Madeira 30% |
| escolha | Metal 100% |
| comunicacao | Fogo 60%, Água 40% |
| celebracao | Fogo 100% |
| expansao | Madeira 100% |
| estabilidade | Terra 100% |
| disciplina | Metal 60%, Terra 40% |
| movimento | Água 50%, Madeira 50% |
| transformacao | Madeira 50%, Fogo 50% |
| introspeccao | Água 100% |
| sabedoria | Água 70%, Metal 30% |
| intuicao | Água 100% |
| abundancia | Terra 60%, Metal 40% |
| vitoria | Fogo 50%, Metal 50% |
| encerramento | Metal 60%, Água 40% |
| cura | Madeira 60%, Água 40% |
| esperanca | Madeira 70%, Água 30% |
| clareza | Metal 100% |
| cuidado | Terra 60%, Fogo 40% |
| tradicao | Terra 100% |
| sorte | Madeira 50%, Fogo 50% |

## Anexo D — Temas desafiadores → elemento que ajuda

| Tema desafiador | Elemento que ajuda | Sentido |
|---|---|---|
| apego | Água 100% | fluidez para soltar |
| sobrecarga | Metal 50%, Água 50% | organização e leveza |
| escassez | Terra 60%, Madeira 40% | sustentação e crescimento |
| medo | Fogo 60%, Terra 40% | coragem e segurança |
| conflito | Água 60%, Terra 40% | serenidade e base firme |
| ilusao | Metal 100% | clareza |
| perda | Terra 50%, Madeira 50% | sustentação e renovação |
| ruptura | Madeira 60%, Terra 40% | renovação e chão firme |
| separacao | Terra 50%, Fogo 50% | acolhimento e calor |
