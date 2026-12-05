# Astrogilda 2.0 — Módulo 03: motor de alquimia interpretativa

O motor central de interpretação. Ele recebe a mesa sorteada (Módulo 02) e os números da pessoa (Módulo 01). A análise simbólica é feita por código; a IA escreve a partir dela; um controle de qualidade confere tudo antes de entregar.

```
tiragem registrada ──┐
nome + data ──► numerologia (M01) ──┐
                                    ▼
                    DOSSIÊ ALQUÍMICO (etapas 1–9, por código)
                    ├─ papéis das posições e regras da modalidade
                    ├─ cartas: ficha, orientação, modo da invertida
                    ├─ combinações: 12 tipos de relação + arco narrativo
                    ├─ composição simbólica da mesa
                    └─ cruzamento tarô × numerologia
                                    ▼
          IA escreve (etapas 10–12) ──► CONTROLE DE QUALIDADE ──► entrega
                 ▲                              │ reprovou
                 └──── reenvio com correções ◄──┘   (até 3 vezes)
                                    │ não passou
                                    ▼
                    leitura composta por código (também auditada)
```

## Arquivos (`src/alquimia/`)

| Arquivo | O que faz |
|---|---|
| `simbologia.js` | temas arquetípicos das 78 cartas, oposições, passagens de transformação e ruptura, dignidades elementais, ponte com os números |
| `combinacoes-curadas.js` | 32 alquimias curadas — o núcleo proprietário. Exemplo: Torre + Estrela + Mago |
| `combinacoes.js` | detecta as relações entre as cartas e o arco narrativo |
| `invertidas.js` | escolhe, entre 12 modos, a leitura mais coerente de cada carta invertida |
| `composicao.js` | Maiores e Menores, naipes, elementos, repetições, sequências, cortes, invertidas, arquétipos |
| `numerologia-cruzada.js` | convergências e tensões entre as cartas e os números pessoais |
| `modalidades.js` | papéis das posições, eixos, foco, regras e formato de entrega de cada mesa |
| `dossie.js` | junta tudo: as etapas 1 a 9 do processo |
| `identidade.js` | a persona da Astrogilda, a ferramenta da IA e a mensagem com o dossiê |
| `narrativa.js` | escreve a leitura completa por código (reserva garantida) |
| `qualidade.js` | regras de responsabilidade e checagens antes da entrega |
| `motor.js` | ponto de entrada: `interpretarConsulta()` |

## 1. Alquimia das combinações

Cada par de cartas é examinado por sete fontes, da mais forte para a mais fraca:

1. **Alquimia curada** (peso 5+): leituras escritas para combinações específicas. Algumas só valem numa ordem: Torre → Estrela → Mago é reconstrução; a ordem inversa não é.
2. **Diálogo da ficha** (3): as 156 relações registradas nas fichas das cartas.
3. **Eixo da modalidade** (2): por exemplo, na Cruz Celta, "a situação × o que cruza" é tensão; "passado → situação" é causa.
4. **Temas** (2–2,5): passagens (perda → cura = transformação; estabilidade → ruptura = ruptura), oposições (clareza × ilusão = contradição) e temas em comum (reforço).
5. **Números** (2): mesmo número = espelhamento; sequência no mesmo naipe ou entre Maiores = progressão.
6. **Orientação × papel** (2): um recurso invertido diante de um desafio vira bloqueio; um recurso normal diante de um desafio vira resolução.
7. **Elementos e naipe** (0,5–1): mesmo elemento reforça, elementos amigos complementam, elementos opostos se contradizem, mesmo naipe dá continuidade.

O tipo principal de cada par é o motivo mais forte, e os demais motivos vão para a IA como apoio. O motor seleciona as relações mais relevantes, até 8 e com no máximo 3 por carta, e procura a maior cadeia temporal de relações de fluxo para formar o **arco narrativo**.

Para crescer a metodologia, acrescente alquimias em `combinacoes-curadas.js`. Os testes conferem os ids e os tipos.

## 2. Cartas invertidas

São doze modos: bloqueio, resistência, interiorização, excesso, ausência, desequilíbrio, atraso, potencial não desenvolvido, liberação, superação, transformação e energia mal direcionada. O modo é pontuado pela carga da carta (pesada ou luminosa), pelo elemento, pelo papel da posição, pelos temas e pela concentração de invertidas na mesa. Exemplos: Dez de Espadas invertido no passado tende a liberação; O Sol invertido no futuro, a atraso ou bloqueio; Ás de Paus invertido no desafio, a energia mal direcionada. O modo escolhido e duas alternativas vão para a IA.

## 3. Tarô × numerologia

| Indicador | Contextualiza |
|---|---|
| caminho de vida | aprendizados |
| expressão | habilidades |
| alma | motivações |
| personalidade | manifestação exterior |
| desafio atual | o que desenvolver |
| pináculo atual | fase de vida |
| ano, mês e dia pessoal | o período |
| arcano de nascimento e anual | arquétipos |

- **Convergência:** mesmo arcano, mesmo número ou temas em comum. Aprofunda a leitura.
- **Divergência:** temas opostos. Vira tensão simbólica a explorar.
- **Sem relação:** nada é forçado. O total de cruzamentos tem teto, para que a numerologia não tome a leitura.

## 4. Regras por modalidade

Em `modalidades.js`, cada mesa define os papéis das posições, os eixos, o foco (amor, carreira, dinheiro…), os indicadores numerológicos, as regras de escrita e a entrega (seções, agrupamentos e tamanho das respostas). As mesas anuais entregam também os quatro trimestres. **Mesas futuras funcionam mesmo sem configuração**: os papéis são deduzidos pelos ids das posições (`conselho`, `obstaculo`, `mes-03`…).

## 5. Controle de qualidade

**Recusa a entrega** quando:
- falta resposta para alguma posição, ou há posição repetida ou inexistente;
- a resposta não identifica a carta;
- a resposta ignora a inversão, ou trata como invertida uma carta normal;
- aparece carta que não saiu;
- aparece número numerológico diferente do calculado;
- a resposta é rasa, ou falta narrativa, síntese, conselho ou trimestre;
- há frase repetida entre partes da leitura;
- nenhuma resposta integra outra carta;
- os números com convergência foram ignorados;
- há promessa determinista, diagnóstico de saúde, morte, gravidez, traição ou crime;
- há garantia de ganho, reconciliação ou resultado judicial;
- há estímulo à dependência, medo, ameaça espiritual ou venda;
- aparece tratamento como "queridinha", discurso motivacional ou fato pessoal inventado ("seu marido…").

Quando a IA é reprovada, ela recebe a lista exata do que corrigir. Se não passar em 3 tentativas, entra a leitura composta por código, que também é auditada. **O sorteio nunca muda**: a identidade das cartas vem sempre do registro, e o motor bloqueia a entrega se detectar qualquer alteração no objeto da tiragem.

Ao implantar este módulo, o controle encontrou nas fichas do Módulo 02 seis trechos que contrariavam as regras (gravidez, traição, "síndrome") e mais dois que prediziam saúde. Todos foram reescritos.

## 6. Uso

As rotas do Módulo 02 já usam o motor. Para chamar diretamente:

```js
const { interpretarConsulta } = require('./src/alquimia/motor');
const { criarInterpretadorAnthropic } = require('./src/tarot/ia-anthropic');
const r = await interpretarConsulta({ tiragem, nome, dataNascimento, interpretarComIA: criarInterpretadorAnthropic() });
// r.interpretacao: narrativaCentral, leituras, combinacoes, agrupamentos, numerologia, sintese, conselho, qualidade, avisos
```

A chamada à IA agora pede até 12.000 tokens, com tempo-limite de 2 minutos, porque a entrega é mais longa.

## 7. Verificação

- 101 testes automatizados (Módulos 01, 02 e 03).
- Teste de carga: 1.200 consultas compostas, nas 10 mesas, com duas pessoas diferentes e sem dados pessoais. Todas passaram no controle de qualidade sem pendência.
- Ritual completo refeito em navegador real (computador e celular), com o novo painel de leitura.
- **Não verificado:** a escrita feita pela IA real. Este ambiente não tem chave da API. O caminho da IA foi testado com respostas simuladas, inclusive reprovação, correção e reserva.
