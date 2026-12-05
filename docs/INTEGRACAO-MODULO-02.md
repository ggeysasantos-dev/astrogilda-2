# Astrogilda 2.0 — Módulo 02: motor de tarô, sorteio e mesa humana

## 1. O que vai para o GitHub

Este pacote já contém o **Módulo 01** (numerologia, sem alterações) e o **Módulo 02**. Suba para a raiz do repositório:

```
src/tarot/                  ← baralho, fichas das 78 cartas, sorteio, mesas, registro, interpretação, PDF, IA
src/rotas/tarotRotas.js     ← rotas HTTP do Módulo 02
public/mesa/                ← página da mesa (index.html, mesa.css, mesa.js, verso.svg, cenario/, baralho/ com as 78 imagens)
test/                       ← 81 testes (Módulos 01 e 02)
docs/                       ← documentação
exemplo/servidor-demo.js    ← servidor mínimo para testar a mesa sozinha
```

Nenhum arquivo existente do app é substituído. As rotas novas ficam em `/mesa/` e `/api/tarot/...`. O Tarô Online atual continua funcionando até você decidir trocar.

## 2. Ligações no `server.js`

Logo depois das rotas do Módulo 01:

```js
const criarRotasTarot = require('./src/rotas/tarotRotas');
const { criarInterpretadorAnthropic } = require('./src/tarot/ia-anthropic');

app.use(criarRotasTarot({
  interpretarComIA: criarInterpretadorAnthropic(),   // usa ANTHROPIC_API_KEY; sem a chave, usa a leitura-base
  // exigirAcesso: middlewareQueValidaOTokenDeCompra, // para o fluxo pago (/comprar)
}));
```

## 3. Variáveis no Railway

| Variável | Para quê |
|---|---|
| `ANTHROPIC_API_KEY` | interpretação pela IA (sem ela, a mesa usa a leitura-base, composta das fichas e da numerologia) |
| `ASTROGILDA_MODELO_IA` | modelo da Anthropic (padrão `claude-sonnet-5-5`) |
| `ASTROGILDA_DADOS_DIR` | pasta dos registros (padrão `./dados`). **Monte um Volume do Railway nessa pasta**: sem volume, os registros somem a cada deploy, como acontece com qualquer arquivo JSON |

## 4. Como abrir a mesa

| Endereço | Uso |
|---|---|
| `/mesa/` | ritual completo; o consulente escolhe o tipo de consulta |
| `/mesa/?mesa=amor` | tipo de consulta fixo (o seletor some) |
| `/mesa/?mesa=amor&consulta=<id>` | vincula a mesa a um pedido/token. A mesma consulta nunca é sorteada duas vezes |
| `/mesa/?tiragem=<id>` | reabre uma mesa registrada, idêntica ao sorteio original |

Mesas prontas: `tarot-do-dia` (1), `tres-cartas` (3), `tarot-online` (8), `amor` (6), `carreira` (5), `dinheiro` (4), `previsao-mensal` (5), `previsao-anual` (13), `proximo-ano` (13), `cruz-celta` (10).

## 5. Garantias do sorteio

- **Fisher-Yates com `crypto.randomInt`** (aleatoriedade criptográfica). O baralho embaralhado fica só no servidor.
- **Corte simbólico:** o consulente escolhe um de três montes, e o monte escolhido vai para o topo.
- **Sem repetição:** a retirada é feita do topo, sem reposição. Há verificação extra contra duplicatas.
- **Orientação:** 50% normal e 50% invertida, sorteada carta a carta. Para mudar a proporção, altere `PROBABILIDADE_INVERTIDA` em `src/tarot/tiragens.js`.
- **Registro antes da interpretação:** a tiragem é gravada com hash SHA-256, em arquivo que não pode ser sobrescrito. Qualquer alteração manual é detectada ao abrir o registro.
- **Uma consulta, um sorteio:** pedir de novo devolve o mesmo resultado. Não existe "sortear outra vez".
- **A IA não toca nas cartas:** ela recebe a mesa pronta e só devolve textos por posição. O schema da ferramenta aceita apenas as posições existentes. Cartas citadas que não saíram e números numerológicos inventados fazem a resposta ser rejeitada. Depois de 2 tentativas, o sistema usa a leitura-base.
- **Dados pessoais fora do sorteio:** nome e data só entram depois, na interpretação, e não são gravados no registro.

## 6. Relatório (PDF térmico)

```js
const { desenharMesaNoPDF, alturaDaMesa } = require('./src/tarot/pdf-mesa');
const largura = doc.page.width - 16;
desenharMesaNoPDF(doc, tiragem, { x: 8, y: doc.y, largura, comRotulos: true });
doc.y += alturaDaMesa(tiragem, largura) + 8;
```

O navegador também gera um PNG da composição final e o envia para `GET /api/tarot/tiragens/<id>/imagem`. O consulente pode baixá-lo pelo painel da leitura.

## 7. Trocar o cenário por uma foto real da mesa

Edite `public/mesa/cenario/cenario.js`: troque `imagem` pela foto, informe `largura` e `altura` e marque os **4 cantos da toalha** (fundo-esquerdo, fundo-direito, frente-direito, frente-esquerdo) em pixels da foto. As cartas se encaixam sozinhas na perspectiva, porque o plano da mesa é mapeado por homografia. Há um cenário para telas deitadas (`paisagem`) e outro para celulares e tablets em pé (`retrato`).

## 8. Criar uma mesa nova

Acrescente uma entrada em `src/tarot/mesas.js` com quantidade, `larguraCarta`, `formato` (`retangular`, `oval` ou `circular`), posições (x de 0 a 1000, y de 0 a 640, rótulo, pergunta, rotação, camada), ordem de distribuição, ordem de revelação e `modalidadeNumerologia`. Rode os testes: o validador avisa se alguma carta sair da toalha, se duas cartas se sobrepuserem ou se faltar posição nas ordens.

## 9. LGPD

As tiragens entram no mecanismo de exclusão do Módulo 01. `apagarDadosDoTitular({ idConsulta })` remove sorteio, interpretação, imagem e vínculo. Os registros não guardam nome nem data de nascimento.

## 10. Testes

```
node --test test/*.test.js
```

Os testes cobrem: 78 cartas e fichas completas, ausência de texto repetido entre cartas, correspondência entre imagem e id (com hash), uniformidade estatística do embaralhamento (qui-quadrado), ausência de duplicatas, proporção de orientações, validade de todas as mesas, persistência e reprodução exata, detecção de adulteração, bloqueio de alterações pela IA, exclusão LGPD, PDF, rotas HTTP e a homografia da mesa. A apresentação responsiva foi verificada com o ritual completo em navegador real: computador 1440×900, tablet 820×1180 e 1180×820 e celular 390×844.
