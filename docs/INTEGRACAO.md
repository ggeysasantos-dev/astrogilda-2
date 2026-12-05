# Astrogilda 2.0 — Integração do Módulo 01 (numerologia)

## 1. O que subir para o GitHub

Envie as pastas abaixo para a raiz do repositório (GitHub → *Add file* → *Upload files* → arraste as pastas):

```
src/numerologia/            ← motor, banco de inteligência, integração, privacidade
src/config/modalidadesAtivas.js
src/rotas/numerologiaRotas.js
public/js/modalidades-ativas.js
test/                       ← testes automatizados
docs/                       ← esta documentação
```

Nenhum arquivo existente é substituído. Nenhuma dependência nova é necessária (só o Express, que o app já usa).

> Se o seu projeto já tem uma pasta `src/` com outra organização, mantenha os caminhos relativos entre
> `src/numerologia`, `src/config` e `src/rotas`; se a pasta pública não se chamar `public`, coloque
> `modalidades-ativas.js` na pasta de arquivos estáticos que o app usa.

## 2. Testes

No `package.json`, dentro de `"scripts"`, acrescente:

```json
"test:numerologia": "node --test test/*.test.js"
```

Para rodar os testes direto no Railway a cada deploy, troque o comando de build por
`npm run test:numerologia && <comando atual>` — se algum cálculo quebrar, o deploy é interrompido.

## 3. Ligações no `server.js`

Logo depois de `const app = express();`:

```js
const { bloquearModalidadesInativas } = require('./src/config/modalidadesAtivas');
const criarRotasNumerologia = require('./src/rotas/numerologiaRotas');

app.use(bloquearModalidadesInativas);          // tira Saju e I Ching do ar sem apagar dados
app.use(criarRotasNumerologia({
  // exigirAdmin: middlewareDeAdminQueJaExiste,   // libera POST /api/numerologia/perfil (diagnóstico)
  // verificarTitular: async (req) => ({ email }) // libera a exclusão LGPD (ver item 6)
}));
```

**Confira os caminhos** em `PREFIXOS_ROTAS` (`src/config/modalidadesAtivas.js`): eles precisam ser os
mesmos que o `server.js` usa hoje para Saju e I Ching. Rotas de admin, histórico e PDFs nunca são bloqueadas.

## 4. Menu (front-end)

Nos cartões do menu, acrescente `data-modalidade`:

```html
<a href="/saju"   class="card" data-modalidade="saju">…</a>
<a href="/iching" class="card" data-modalidade="iching">…</a>
```

E antes de `</body>`:

```html
<script src="/js/modalidades-ativas.js"></script>
```

## 5. Ligação com o motor interpretativo do tarô

```js
const numerologia = require('./src/numerologia');

// 1) Validar antes de qualquer coisa
const v = numerologia.validarConsulente({ nome, dataNascimento });
if (!v.ok) return res.status(422).json({ ok: false, erros: v.erros });

// 2) Calcular (por código) — modalidade define o período consultado
const perfil = numerologia.calcularPerfil({ nome, dataNascimento }, { modalidade: 'amor' });

// 3) Sortear as cartas EXATAMENTE como hoje — sem usar nada do perfil
const cartas = sortearCartas(/* nenhum dado pessoal aqui */);

// 4) Montar o contexto (semente = ID da consulta, nunca nome/data)
const contexto = numerologia.montarContextoNumerologico(perfil, { semente: idDaConsulta });
const system = `${systemPromptAtual}\n\n${numerologia.INSTRUCOES_IA}`;
const blocoUsuario = `${numerologia.paraPrompt(contexto)}\n\nCartas sorteadas: ...`;

// 5) Depois da resposta da IA: auditar todos os campos de texto
let auditoria = numerologia.auditarTextoIA(textoGerado, contexto);
if (!auditoria.ok) {
  // regenerar 1 vez (mesmo padrão de retry do Saju/I Ching); se persistir:
  textoGerado = numerologia.removerFrasesDivergentes(textoGerado, contexto).texto;
}
```

Modalidades já mapeadas (`src/numerologia/modalidades.js`): `tarot-online`, `tarot-do-dia`, `amor`,
`carreira`, `dinheiro`, `previsao-mensal`, `previsao-anual`, `proximo-ano`, `autoconhecimento`.
Para uma modalidade nova, basta acrescentar uma entrada com período, indicadores e campos.

## 6. Privacidade (LGPD)

- O módulo **não grava nada**: o perfil é calculado em memória a cada consulta. Se precisar guardar para reimpressão de PDF, use `numerologia.privacidade.paraArmazenamento(perfil)` (só números, sem nome e sem data).
- Logs: use `numerologia.privacidade.paraLog(perfil)`; nunca registre nome e data em texto claro.
- Exclusão: cada armazenamento do app registra um apagador uma única vez, na inicialização:

```js
numerologia.privacidade.registrarApagador('pedidosStore', async ({ email, token }) => {
  // apagar do pedidosStore os registros desse titular e devolver a quantidade apagada
});
```

  A rota `POST /api/privacidade/excluir-dados` só é ativada quando você fornece `verificarTitular`,
  uma função que confirma que quem pede é o dono dos dados (ex.: token de acesso da compra + e-mail).
  Sem essa verificação, a rota não existe — de propósito, para ninguém apagar dados de outra pessoa.
- Pseudônimos para estatísticas: defina `ASTROGILDA_PSEUDONIMO_SEGREDO` no Railway e use `privacidade.pseudonimo(nome, data)`.

## 7. Variáveis de ambiente (opcionais)

| Variável | Efeito | Padrão |
|---|---|---|
| `ASTROGILDA_SISTEMA_ARCANOS` | `rider-waite` ou `marselha` (ordem Força/Justiça) | `rider-waite` |
| `ASTROGILDA_ATIVAR_SAJU` | `1` reativa o Saju | desligado |
| `ASTROGILDA_ATIVAR_ICHING` | `1` reativa o I Ching | desligado |
| `ASTROGILDA_ATIVAR_SINASTRIA` | `0` desliga a Sinastria | ligada |
| `ASTROGILDA_ATIVAR_MAPA_ASTRAL` | `0` desliga o Mapa Astral | ligado |
| `ASTROGILDA_PSEUDONIMO_SEGREDO` | chave para pseudônimos | — |
