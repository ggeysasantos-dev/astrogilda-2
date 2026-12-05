# Módulo 04 — Portal de Ano Novo
### O que fica, o que vai e o que vem

Consulta sazonal de 6 cartas para a virada de ano. Período inicial: **2026 → 2027**. Nos anos seguintes ela se atualiza sozinha: a partir de julho, o "ano novo" passa a ser o ano seguinte, então não é preciso mexer em nada.

## 1. Liberação (importante)

A consulta **vem fechada ao público**, como pede a especificação. Ela só é liberada comercialmente quando os testes técnicos e interpretativos estiverem concluídos.

| Variável no Railway | Efeito |
|---|---|
| *(nenhuma)* | Portal fechado. O app mostra: "O Portal de Ano Novo ainda está em fase de testes e não foi liberado." |
| `ASTROGILDA_PORTAL_TESTE=1` | Libera em qualquer mês, para você testar. **Não deixe ligada em produção.** |
| `ASTROGILDA_PORTAL_COMERCIAL=1` | Libera ao público, só em dezembro e janeiro. Fora disso o app avisa que a consulta abre em dezembro. |
| `ASTROGILDA_PORTAL_PDF_PADRAO=a4` | *(opcional)* Relatório em A4 por padrão. O padrão é o térmico de 80 mm. |

Enquanto estiver fechado, o Portal some da lista de consultas. Quem abrir o link direto (`/mesa/?mesa=portal-ano-novo`) recebe o aviso e o ritual não começa.

## 2. Como a consulta funciona

1. **Identificação obrigatória:** nome completo de nascimento e data de nascimento. Sem esses dados a leitura não é feita (erro 422).
2. **Mesa em duas fileiras**, com as legendas desenhadas na toalha:
   - **ENCERRAMENTO DO CICLO:** 1 Lição · 2 Gratidão · 3 Desapego
   - **ABERTURA DO NOVO CICLO:** 4 Oportunidades · 5 Foco · 6 Conselho
3. **Ritual completo do Módulo 02:** embaralhar, cortar, distribuir e revelar de 1 a 6. Durante a revelação aparece a pergunta exata de cada posição.
4. **Leitura em 8 seções:**
   - Abertura
   - Sua mesa (com botão para voltar à mesa)
   - Transição numerológica (ano pessoal que se encerra → novo ano pessoal, caminho de vida, expressão, alma, desafio, arcano anual, ano universal)
   - Seis respostas, cada uma com o título da pergunta, a carta, a orientação, a interpretação personalizada, as cartas relacionadas, a numerologia e uma direção prática
   - Alquimia da virada: ciclo anterior, novo ciclo, os 8 pares prioritários com nome e a virada
   - Resumo: levar, agradecer, deixar, oportunidades, foco e conselho
   - Palavra do ano
   - Mensagem final
5. **Botões ao final:**
   - Relatório em PDF (impressão térmica 80 mm, ou A4)
   - Baixar imagem da mesa
   - Guardar o link da consulta
   - Voltar à mesa

## 3. Pares analisados (alquimia)

| Par | Nome |
|---|---|
| 1 + 2 | Aprendizado e reconhecimento |
| 1 + 3 | Aprendizado e desapego |
| 3 + 4 | Encerramento e oportunidade |
| 4 + 5 | Oportunidade e direcionamento |
| 5 + 6 | Foco e conselho |
| 1 + 4 | Aprendizado aplicado ao novo ciclo |
| 2 + 5 | Recursos anteriores aplicados ao futuro |
| 3 + 6 | Transformação e orientação |

Além dos pares, a leitura traz a narrativa das cartas 1 a 3, a das cartas 4 a 6 e a totalidade (a virada).

## 4. Cuidados com o conteúdo (verificados automaticamente)

- **Gratidão:** não inventa acontecimentos do passado. Fala de possibilidades ("talvez você reconheça…"). Cartas pesadas são lidas como travessia, não como "presente".
- **Desapego:** é sempre simbólico (apegos, medos, hábitos). Nunca recomenda término, demissão ou decisão irreversível.
- **Oportunidades:** nunca garante acontecimentos. Cartas difíceis aparecem como chance a construir.
- **Sem positividade forçada:** quando a mesa é tensa, a leitura diz isso. Contradições entre cartas são mantidas.
- **Numerologia:** todo número citado no texto é conferido com o cálculo real do Módulo 01.
- **Orientação:** nenhuma carta normal pode ser tratada como invertida, e o contrário também é bloqueado.

Se a IA devolver um texto que não passe nessas regras, ela recebe as correções e tenta de novo. Se ainda falhar, entra a leitura composta por código, que segue as mesmas regras.

## 5. LGPD

- O nome completo e a data de nascimento **não ficam gravados**. Só o primeiro nome aparece, dentro do texto da leitura.
- Para gerar o PDF depois, o app envia nome e data de novo, só naquele momento.
- A exclusão por `idConsulta` (mecanismo do Módulo 01) apaga a tiragem, a leitura e a imagem.

## 6. Reabertura

`/mesa/?tiragem=<id>` mostra **as mesmas cartas, nas mesmas posições e orientações, e a mesma interpretação**. Ela fica gravada na primeira leitura e não é refeita.

## 7. Rotas novas ou alteradas

| Rota | O que mudou |
|---|---|
| `GET /api/tarot/mesas` | Mesas sazonais trazem `disponivel: true/false` |
| `GET /api/tarot/mesas/:id` | Traz `disponibilidade` (com `motivo`) |
| `POST /api/tarot/preparar` | Recusa o Portal com 403 + motivo quando fechado |
| `POST /api/tarot/interpretar` | Portal sem nome/data → 422 |
| `POST /api/tarot/tiragens/:id/relatorio` | **Nova.** Corpo `{ nome, dataNascimento, formato: "termico" \| "a4" }` → PDF |

## 8. Arquivos do módulo

**Novos**
- `src/alquimia/formatos/portal-ano-novo.js`: o coração da consulta (composição, instruções da IA, verificação e entrega)
- `src/sazonal/portal-ano-novo.js`: período da virada e liberação
- `src/relatorios/portal-ano-novo-pdf.js`: relatório em PDF
- `test/portal.modulo04.test.js`

**Alterados**
- Módulo 01: `src/numerologia/modalidades.js`, `motor.js`, `integracao.js`, `banco/indicadores.js`, `banco/index.js` (novo indicador: ano pessoal que se encerra)
- Módulo 02: `src/tarot/mesas.js`, `tiragens.js`, `pdf-mesa.js` (legendas), `src/rotas/tarotRotas.js`, `public/mesa/mesa.js`, `mesa.css`
- Módulo 03: `src/alquimia/motor.js` (formatos), `modalidades.js`, `qualidade.js`, `invertidas.js`, `combinacoes.js`, `narrativa.js`, `identidade.js`

## 9. Testes feitos

- 112 testes automáticos, todos passando (11 deles do Módulo 04).
- Teste de carga: 1.200 consultas (300 tiragens × 4 pessoas, em dezembro e em janeiro), **0 pendências** de qualidade.
- Ritual completo no navegador (computador e celular): cartas na tela iguais às do registro, legendas na toalha, leitura, PDF pelo botão e reabertura pelo link.
- PDF conferido: identidade, nome, período, mesa com legendas, numerologia, as 6 perguntas exatas, alquimia, palavra e mensagem.

**Ainda falta, antes de liberar:**
1. Rodar algumas consultas com a **IA real** (Anthropic) em modo teste e ler os textos. Neste ambiente só foi testado o caminho composto por código.
2. Fazer a sua leitura humana de algumas consultas.
