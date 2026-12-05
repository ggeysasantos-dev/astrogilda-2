# Módulo 05 — Relatório personalizado em PDF

Relatório A4 vertical da consulta, com a identidade da Astrogilda: fundo marfim, violeta, magenta, amarelo solar, coral e turquesa, sol, flores, estrelas delicadas e detalhes dourados. Primeira modalidade atendida: **Portal de Ano Novo**, com o título dinâmico *Meu Portal 2027 — O que fica, o que vai e o que vem.* (o ano muda sozinho).

## 1. O que o relatório traz (na ordem da especificação)

1. **Capa com a identidade visual** e a identificação: nome completo, nascimento, data da consulta, modalidade e período, mais os números da virada.
2. **Abertura** e transição numerológica.
3. **Mesa humana de tarô**: madeira clara, toalha vibrante com borda dourada, flores, cristais, sol e luz natural. As cartas são as **imagens originais** do baralho, nas posições, na ordem, na proporção e na orientação do registro. As invertidas aparecem giradas 180°.
4. **O ciclo que se encerra** (perguntas 1 a 3) e 5. **O ciclo que se inicia** (perguntas 4 a 6). Cada pergunta traz o número da posição, a pergunta completa, a imagem da carta, o nome, a orientação, a resposta do motor de alquimia, a ligação com as cartas anteriores e a numerologia.
6–7. **Banhos** de limpeza e renovação e de prosperidade e abertura de caminhos, importados do Módulo 06.
8–10. **Cores** da passagem, paleta anual e combinações por finalidade, importadas do Módulo 07.
11. **Palavra do ano**, com explicação que junta cartas, numerologia, alquimia, desafio, oportunidade e conselho.
12. **Afirmação personalizada**, em primeira pessoa (nova no motor).
13. **Conselho final**, integrando as seis cartas, a numerologia e a transição (novo no motor).
14. **Assinatura** *Com carinho, Astrogilda.*, seguida de uma nota discreta de responsabilidade.

**Regras de página:**
- Páginas numeradas.
- Texto selecionável, com fontes embutidas: EB Garamond, Manrope e Marcellus (licença OFL, em `assets/fontes`).
- Corpo do texto com 10,5 pt. Nenhum texto abaixo de 8 pt.
- Pergunta, carta e o início da resposta nunca ficam separados.
- As linhas de ingredientes, os passos do preparo e as caixas não são cortados entre páginas.

## 2. Banhos e cores (Módulos 06 e 07)

O relatório **não cria** banhos nem cores. Ele importa o que os Módulos 06 e 07 gravarem. Cada módulo se conecta assim:

```js
const complementos = require('./src/relatorios/complementos');
complementos.registrar('banhos', async ({ tiragem, interpretacao }) => banhosGravados);
complementos.registrar('cores',  async ({ tiragem, interpretacao }) => coresGravadas);
```

O formato exato dos dados (o "contrato") está no topo de `src/relatorios/complementos.js`. Os dados são validados antes de entrar no PDF. A validação barra:
- ingrediente sem quantidade ou sem significado;
- preparo incompleto;
- falta de cuidados;
- cor com código inválido;
- cor fora dos cinco elementos;
- falta de justificativa;
- combinação que usa uma cor fora da paleta personalizada.

**Enquanto os Módulos 06 e 07 não existirem:**
- Em produção, o relatório **não é liberado** (o controle de qualidade aponta a pendência).
- Em modo de teste (`ASTROGILDA_PORTAL_TESTE=1`), sai uma versão **provisória**, com o aviso "Seção em preparação". Ela não é guardada como original.

O arquivo `test/fixtures/complementos-exemplo.js` traz dados de exemplo **só para testar o layout**. Não são conteúdo do Módulo 06/07.

## 3. Integridade, histórico e proteção de dados

- **Fonte dos dados:** o relatório usa somente os dados gravados da consulta. Ele não sorteia de novo e não reescreve respostas.
- **Original guardado uma vez:** na primeira geração, o PDF é guardado como **original**, criptografado (AES-256-GCM). A chave depende do segredo do servidor, do nome completo e da data de nascimento.
- **Sem dados pessoais em texto:** o servidor não guarda nome nem data em texto.
- **Novo download:** devolve **exatamente o mesmo arquivo**. O sistema confere o SHA-256 a cada download.
- **Dados que não conferem:** quem informa outro nome ou outra data recebe 403.
- **Histórico** (`/mesa/historico.html`): a pessoa informa nome e data e vê as suas consultas. A partir dali, abre ou baixa os originais.
- **Limite de tentativas:** 30 por IP a cada 10 minutos.
- **Exclusão LGPD** (por `idConsulta`): apaga também o relatório e a entrada do histórico.

**Variável recomendada no Railway:**

| Variável | Para quê |
|---|---|
| `ASTROGILDA_SEGREDO_RELATORIOS` | Texto longo e aleatório. Sem ela, o segredo é criado em `dados/chaves/relatorios.key`, e essa pasta precisa ficar em volume persistente. **Se o segredo mudar, os originais antigos não abrem mais.** |

## 4. Controle de qualidade (antes de entregar)

- **Nome e data:** são validados e precisam **bater com os números da consulta**. Se a pessoa digitar outra data, o relatório não sai.
- **Cartas:** o registro precisa estar íntegro. Cada resposta precisa corresponder à carta sorteada, na mesma orientação. A imagem de cada carta precisa existir.
- **Respostas:** as seis, na ordem, com as perguntas originais e completas.
- **Banhos e cores:** validados pelo contrato da seção 2, inclusive a presença das justificativas.
- **PDF:** sai inteiro (sem truncamento), sem texto abaixo de 8 pt, sem elementos cortados ou sobrepostos.

Se qualquer item falhar, o relatório não é entregue e a resposta lista o motivo.

## 5. Telas

- **Painel da leitura:** botões "Ver meu relatório completo", "Baixar relatório em PDF", "Imprimir relatório" e "Recibo para impressora térmica" (o de 80 mm do Módulo 04). A tela também mostra a afirmação e o conselho final.
- **"Minhas consultas"** (topo da mesa, ou `/mesa/historico.html`): histórico e novo download.

## 6. Rotas

| Rota | Uso |
|---|---|
| `POST /api/tarot/tiragens/:id/relatorio` | `{ nome, dataNascimento, formato?: "a4" (padrão) \| "termico", baixar?: true }` → PDF. O cabeçalho `X-Astrogilda-Relatorio` informa `original`, `provisorio` ou `termico`. |
| `POST /api/relatorios/historico` | `{ nome, dataNascimento }` → lista das consultas com relatório original |

## 7. Arquivos

**Novos**
- `src/relatorios/relatorio-pdf.js`: diagramação
- `src/relatorios/ilustracoes.js`: sol, flores, cristais, mesa humana
- `src/relatorios/complementos.js`: encaixe e contrato dos Módulos 06 e 07
- `src/relatorios/qualidade-relatorio.js`
- `src/relatorios/arquivo.js`: original criptografado e histórico
- `src/relatorios/servico.js`
- `public/mesa/historico.html`
- `assets/fontes/*`
- `test/relatorio.modulo05.test.js`
- `test/fixtures/complementos-exemplo.js`

**Alterados**
- `src/alquimia/formatos/portal-ano-novo.js`: afirmação, conselho final e palavra do ano mais fundamentada
- `src/rotas/tarotRotas.js`
- `public/mesa/mesa.js`, `mesa.css`, `index.html`

## 8. Testes

- 118 testes automáticos passando (6 deles do Módulo 05).
- No PDF, o teste confere:
  - a ordem das 14 partes, a identificação, as seis perguntas exatas e todas as cartas;
  - ingredientes, quantidades e cores;
  - a numeração e a nota de responsabilidade.
- Original idêntico no novo download, bloqueio de outra pessoa, histórico, ausência de dados em texto no disco e exclusão LGPD.
- Controle de qualidade: pega PDF truncado, sobreposição, dados de outra pessoa e falta dos Módulos 06 e 07.
- Fluxo no navegador: baixar o relatório e baixar de novo pelo histórico.
