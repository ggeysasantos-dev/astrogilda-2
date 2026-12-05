# Astrogilda 2.0 — Metodologia numerológica (v1.0.0)

Este documento registra as fórmulas e convenções do Módulo 01. Ele é a referência oficial:
se uma regra mudar, mude aqui, no código e nos testes ao mesmo tempo, e suba a versão
(`VERSAO_METODOLOGIA` em `src/numerologia/motor.js`).

Todos os cálculos são feitos por código determinístico. A IA nunca calcula, estima nem corrige números.

---

## 1. Sistema e tabela

Numerologia **pitagórica**.

| Número | Letras |
|---|---|
| 1 | A, J, S |
| 2 | B, K, T |
| 3 | C, L, U |
| 4 | D, M, V |
| 5 | E, N, W |
| 6 | F, O, X |
| 7 | G, P, Y |
| 8 | H, Q, Z |
| 9 | I, R |

## 2. Normalização do nome

O nome original é preservado para apresentação; o cálculo usa a versão normalizada.

1. Espaços repetidos são reduzidos; bordas são cortadas.
2. Acentos, cedilhas e diacríticos são removidos (Ç→C, Ã→A, Ü→U, É→E…). Letras especiais: ß→SS, Æ→AE, Œ→OE, Ø→O, Ł→L, Đ/Ð→D, Þ→TH.
3. Tudo em maiúsculas.
4. **Hífen separa partes** ("Ana-Maria" = "Ana Maria").
5. **Apóstrofo une** ("D'Ávila" = "DAVILA").
6. Qualquer outro caractere fora de A–Z é descartado.
7. **Partículas (de, da, do, dos, das, e) são mantidas** — fazem parte do nome de nascimento.

## 3. Vogais e consoantes

- Vogais: **A, E, I, O, U** sempre.
- **Y**: é vogal quando **não** tem uma vogal (A, E, I, O, U) vizinha dentro da mesma parte do nome; caso contrário, é consoante.
  YGOR, LYNN, MARY → Y vogal · YARA, MAYARA, KAYLA → Y consoante.
- **W**: sempre consoante.

## 4. Redução e números mestres

Redução = somar os dígitos repetidamente até restar um dígito.

| Onde | Mestres preservados |
|---|---|
| Caminho de vida, expressão, alma, personalidade, maturidade | 11, 22, 33 |
| Número de nascimento, pináculos | 11, 22 |
| Componentes de pináculos e desafios | nenhum (1–9) |
| Ano pessoal, mês pessoal, dia pessoal, ano universal | nenhum (1–9) — se 11 ou 22 aparecer na soma, o resultado traz `vibracaoMestre` como nuance |

Um mestre conta pelo próprio valor quando entra em outra soma (ex.: caminho 11 + expressão 6 = 17).
Quando um mestre precisa de uma raiz de um dígito (duração do 1º pináculo), usa-se 11→2, 22→4, 33→6.

## 5. Fórmulas

### Indicadores do nome
O nome é dividido em partes. **Cada parte é somada e reduzida (preservando 11/22/33); depois os resultados das partes são somados e reduzidos (preservando 11/22/33).**

| Indicador | Letras consideradas |
|---|---|
| Número de expressão | todas |
| Número da alma (motivação) | vogais |
| Número de personalidade | consoantes |

- **Lições cármicas**: números de 1 a 9 que não aparecem em nenhuma letra do nome completo.
- **Paixões ocultas**: número(s) de maior frequência entre as letras do nome (empates retornam todos).

### Indicadores da data
- **Caminho de vida**: reduzir o dia, o mês e o ano separadamente (preservando mestres), somar os três e reduzir (preservando 11/22/33).
- **Número de nascimento**: o dia, reduzido (preservando 11/22).
- **Número de maturidade**: caminho de vida + expressão, reduzido (preservando 11/22/33).

### Pináculos e desafios
Componentes de 1 dígito: M = mês reduzido, D = dia reduzido, A = ano reduzido.

| Ciclo | Pináculo | Desafio |
|---|---|---|
| 1º | M + D | \|M − D\| |
| 2º | D + A | \|D − A\| |
| 3º | P1 + P2 | \|D1 − D2\| (desafio principal) |
| 4º | M + A | \|M − A\| |

Faixas de idade (as mesmas para pináculos e desafios):
- 1º ciclo: do nascimento até `36 − raiz(caminho de vida)` anos (exclusivo);
- 2º e 3º ciclos: 9 anos cada;
- 4º ciclo: até o fim da vida.

O ciclo "atual" é calculado pela idade na data de referência do período consultado.

### Ciclos temporais (janeiro a dezembro)
- **Ano universal**: soma dos dígitos do ano, reduzida a 1–9.
- **Ano pessoal**: dia reduzido + mês reduzido + ano reduzido → reduzido a 1–9. Vale de **1º de janeiro a 31 de dezembro**; o aniversário não muda o ano pessoal.
- **Ano pessoal anterior / atual / seguinte**: anos civis da consulta −1, 0, +1.
- **Ano pessoal do período consultado**: o ano definido pela modalidade (ex.: "Previsão para o Próximo Ano" = ano atual + 1).
- **Mês pessoal**: ano pessoal + número do mês do calendário, reduzido a 1–9.
- **Dia pessoal**: mês pessoal + dia do calendário, reduzido a 1–9 (usado no Tarô do Dia).

A data da consulta é sempre a data civil no fuso **America/Sao_Paulo**.

### Arcanos
- **Arcano de nascimento**: dia + mês + ano (inteiros) → somar os dígitos enquanto o total for maior que 22. 22 = O Louco (0).
- **Arcano anual**: dia + mês de nascimento + ano de referência → mesma redução. Vale de janeiro a dezembro.
- **Arcano do indicador**: cada número (1–22) corresponde ao Arcano Maior de mesmo número; 33 usa a raiz 6; 0 = O Louco.
- **Ordem do baralho**: padrão Rider-Waite (8 = A Força, 11 = A Justiça). Para Marselha (8 = A Justiça, 11 = A Força), defina `ASTROGILDA_SISTEMA_ARCANOS=marselha`.

## 6. Exemplo resolvido (coberto por teste automatizado)

**Maria da Conceição Gonçalves — 29/11/1990 — consulta em 05/12/2026**

| Parte | Todas | Vogais | Consoantes |
|---|---|---|---|
| MARIA | 4+1+9+9+1 = 24 → 6 | 1+9+1 = **11** | 4+9 = 13 → 4 |
| DA | 4+1 = 5 | 1 | 4 |
| CONCEICAO | 41 → 5 | 27 → 9 | 14 → 5 |
| GONCALVES | 35 → 8 | 12 → 3 | 23 → 5 |
| **Total** | 24 → **6** | 24 → **6** | 18 → **9** |

- Caminho de vida: dia 29 → 11, mês 11, ano 1990 → 1 → 11 + 11 + 1 = 23 → **5**
- Nascimento: 29 → **11** · Maturidade: 5 + 6 = **11**
- Lições cármicas: **2 e 8** · Paixão oculta: **1** (6 ocorrências)
- Pináculos: **4, 3, 7, 3** (faixas 0–31, 31–40, 40–49, 49+) — atual: 2º (36 anos)
- Desafios: **0, 1, 1, 1** — principal: 1
- Anos pessoais 2025 / 2026 / 2027: **4 / 5 / 6** · Mês pessoal (dez/2026): 5 + 12 = 17 → **8**
- Ano universal 2026: **1**
- Arcano de nascimento: 29 + 11 + 1990 = 2030 → 5 → **O Hierofante**
- Arcano anual 2026: 29 + 11 + 2026 = 2066 → 14 → **A Temperança**

## 7. Validação de entrada

- Nome: obrigatório, 5–150 caracteres, ao menos duas palavras, apenas letras (com acentos), espaços, hífen e apóstrofo; sem números ou símbolos; alfabeto latino.
- Data: DD/MM/AAAA (também aceita AAAA-MM-DD), data existente no calendário (inclusive bissextos), a partir de 1900, não futura, idade até 120 anos.
- Nenhum outro dado pessoal é solicitado ou aceito pelo cálculo.

## 8. Linguagem dos significados

Os significados descrevem **tendências simbólicas** ("pode", "tende a", "costuma") e nunca são apresentados
como fatos comprovados sobre personalidade, saúde ou futuro. Cada campo tem variantes, escolhidas por
consulta a partir do ID da consulta, para evitar textos idênticos entre pessoas com o mesmo número.
