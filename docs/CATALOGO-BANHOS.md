# Catálogo de banhos — Módulo 06 (para revisão e aprovação)

> Gerado automaticamente por `node scripts/gerar-catalogo-banhos.js`. Não edite à mão: mudanças nas receitas são feitas em `src/banhos/receitas.js` e `src/banhos/ingredientes.js`.

## Como aprovar

1. Leia a receita inteira (ingredientes, quantidades, preparo, uso e cuidados). O ideal é que a revisão seja feita por um profissional habilitado (farmacêutico, fitoterapeuta ou dermatologista).
2. Copie a linha "Aprovação" da receita para a lista `aprovacoes` de `src/banhos/aprovacoes.json`, preenchendo `aprovadoPor` e `data`.
3. Se qualquer texto ou quantidade da receita mudar depois, a assinatura muda e a receita volta para "aguardando revisão" sozinha.

Enquanto uma receita não estiver aprovada, ela **não é entregue** ao consulente: em produção, ele recebe a versão do ritual sem contato com a pele. Em modo de teste, as receitas aparecem marcadas como provisórias.

## Situação

| Receita | Categoria | Versão | Status |
|---|---|---|---|
| lim-01 — Banho de encerramento com rosas brancas e louro | Limpeza e encerramento de ciclos | 1.0.0 | aguardando-revisao |
| lim-02 — Banho de desapego sereno | Limpeza e encerramento de ciclos | 1.0.0 | aguardando-revisao |
| lim-03 — Banho de clareza para recomeçar | Limpeza e encerramento de ciclos | 1.0.0 | aguardando-revisao |
| lim-04 — Banho suave de cuidar e soltar | Limpeza e encerramento de ciclos | 1.0.0 | aguardando-revisao |
| pro-01 — Banho de prosperidade com manjericão e louro | Prosperidade e abundância | 1.0.0 | aguardando-revisao |
| pro-02 — Banho de brilho e abundância | Prosperidade e abundância | 1.0.0 | aguardando-revisao |
| pro-03 — Banho de prosperidade em movimento | Prosperidade e abundância | 1.0.0 | aguardando-revisao |
| pro-04 — Banho de colheita estável | Prosperidade e abundância | 1.0.0 | aguardando-revisao |
| abr-01 — Banho de abertura de caminhos ao sol | Abertura de caminhos | 1.0.0 | aguardando-revisao |
| abr-02 — Banho de caminhos frescos | Abertura de caminhos | 1.0.0 | aguardando-revisao |
| abr-03 — Banho de passagem com louro e lavanda | Abertura de caminhos | 1.0.0 | aguardando-revisao |
| abr-04 — Banho de encontros e boas portas | Abertura de caminhos | 1.0.0 | aguardando-revisao |
| amp-01 — Banho de amor-próprio com rosas | Amor-próprio e autoestima | 1.0.0 | aguardando-revisao |
| amp-02 — Banho de afeto e cuidado | Amor-próprio e autoestima | 1.0.0 | aguardando-revisao |
| amp-03 — Banho de reconciliação consigo | Amor-próprio e autoestima | 1.0.0 | aguardando-revisao |
| equ-01 — Banho de serenidade | Equilíbrio e serenidade | 1.0.0 | aguardando-revisao |
| equ-02 — Banho de equilíbrio e descanso | Equilíbrio e serenidade | 1.0.0 | aguardando-revisao |
| equ-03 — Banho da calma simples | Equilíbrio e serenidade | 1.0.0 | aguardando-revisao |
| cor-01 — Banho de coragem solar | Coragem e confiança | 1.0.0 | aguardando-revisao |
| cor-02 — Banho de firmeza luminosa | Coragem e confiança | 1.0.0 | aguardando-revisao |
| cor-03 — Banho de passo firme | Coragem e confiança | 1.0.0 | aguardando-revisao |
| ren-01 — Banho de renovação vibrante | Renovação e criatividade | 1.0.0 | aguardando-revisao |
| ren-02 — Banho de criatividade em flor | Renovação e criatividade | 1.0.0 | aguardando-revisao |
| ren-03 — Banho de frescor e leveza | Renovação e criatividade | 1.0.0 | aguardando-revisao |

## Ingredientes

### Alecrim — *Salvia rosmarinus (sin. Rosmarinus officinalis)*

- **Família:** Hortelãs (Lamiaceae): alecrim, lavanda, manjericão, hortelã, erva-cidreira
- **Parte usada:** ramos com folhas, frescos · **Método:** infusão · **Risco de irritação:** moderado
- **Correspondências simbólicas:** clareza, renovação, ânimo
- **Quantidade permitida por litro:** de 1 a 2 (ramo de 10 cm)
- **Contraindicações:** Pele sensível ou com histórico de dermatite. Gestação: não usar sem orientação profissional.
- **Restrições:** Não usar em crianças. Não usar óleo essencial de alecrim.
- **Alternativas:** Manjericão
- **Referências:** ANVISA. Formulário de Fitoterápicos da Farmacopeia Brasileira, 2ª ed., 2021. · ANVISA. Memento Fitoterápico da Farmacopeia Brasileira, 1ª ed., 2016. · EMA/HMPC. European Union herbal monographs.

### Camomila — *Matricaria chamomilla*

- **Família:** Margaridas (Asteraceae): camomila, calêndula, girassol
- **Parte usada:** flores secas · **Método:** infusão · **Risco de irritação:** baixo
- **Correspondências simbólicas:** serenidade, harmonia, acolhimento
- **Quantidade permitida por litro:** de 1 a 2 (colher (sopa) de flores secas)
- **Contraindicações:** Alergia a plantas da família das margaridas (Asteraceae), como arnica, crisântemo e ambrósia.
- **Alternativas:** Malva, Lavanda (alfazema)
- **Referências:** ANVISA. Formulário de Fitoterápicos da Farmacopeia Brasileira, 2ª ed., 2021. · ANVISA. Memento Fitoterápico da Farmacopeia Brasileira, 1ª ed., 2016. · EMA/HMPC. European Union herbal monographs. · Literatura dermatológica sobre dermatite de contato por plantas da família Asteraceae.

### Lavanda (alfazema) — *Lavandula angustifolia*

- **Família:** Hortelãs (Lamiaceae): alecrim, lavanda, manjericão, hortelã, erva-cidreira
- **Parte usada:** flores secas · **Método:** infusão · **Risco de irritação:** baixo
- **Correspondências simbólicas:** tranquilidade, equilíbrio, paz interior
- **Quantidade permitida por litro:** de 1 a 1 (colher (sopa) de flores secas)
- **Contraindicações:** Alergia conhecida à lavanda.
- **Restrições:** Usar apenas a flor seca. Não usar óleo essencial nem "água de lavanda" perfumada.
- **Alternativas:** Camomila
- **Referências:** ANVISA. Formulário de Fitoterápicos da Farmacopeia Brasileira, 2ª ed., 2021. · EMA/HMPC. European Union herbal monographs.

### Manjericão — *Ocimum basilicum*

- **Família:** Hortelãs (Lamiaceae): alecrim, lavanda, manjericão, hortelã, erva-cidreira
- **Parte usada:** folhas frescas · **Método:** infusão · **Risco de irritação:** baixo
- **Correspondências simbólicas:** prosperidade, abertura de caminhos, harmonia nas relações
- **Quantidade permitida por litro:** de 8 a 12 (folhas frescas)
- **Contraindicações:** Alergia conhecida ao manjericão ou a outras ervas da família da hortelã.
- **Restrições:** Lavar bem as folhas.
- **Alternativas:** Erva-cidreira (melissa)
- **Referências:** EMA/HMPC. European Union herbal monographs.

### Hortelã — *Mentha spp. (hortelã comum de mercado)*

- **Família:** Hortelãs (Lamiaceae): alecrim, lavanda, manjericão, hortelã, erva-cidreira
- **Parte usada:** folhas frescas · **Método:** infusão · **Risco de irritação:** moderado
- **Correspondências simbólicas:** vitalidade, renovação, frescor
- **Quantidade permitida por litro:** de 4 a 6 (folhas frescas)
- **Contraindicações:** Pele sensível: o mentol pode arder ou dar sensação de frio intenso.
- **Restrições:** Não confundir com poejo (Mentha pulegium), que é tóxico. Use apenas hortelã comprada identificada. Não usar em crianças. Não usar óleo essencial de hortelã.
- **Alternativas:** Manjericão, Erva-cidreira (melissa)
- **Referências:** ANVISA. Formulário de Fitoterápicos da Farmacopeia Brasileira, 2ª ed., 2021. · ANVISA. Memento Fitoterápico da Farmacopeia Brasileira, 1ª ed., 2016. · EMA/HMPC. European Union herbal monographs.

### Erva-cidreira (melissa) — *Melissa officinalis*

- **Família:** Hortelãs (Lamiaceae): alecrim, lavanda, manjericão, hortelã, erva-cidreira
- **Parte usada:** folhas secas · **Método:** infusão · **Risco de irritação:** baixo
- **Correspondências simbólicas:** descanso, equilíbrio, alívio
- **Quantidade permitida por litro:** de 1 a 2 (colher (sopa) de folhas secas)
- **Contraindicações:** Alergia conhecida à melissa ou a ervas da família da hortelã.
- **Restrições:** No Brasil, o nome "erva-cidreira" é usado para plantas diferentes (Melissa, Lippia alba, capim-limão). Use apenas Melissa officinalis identificada no rótulo; na dúvida, use a camomila.
- **Alternativas:** Camomila
- **Referências:** ANVISA. Formulário de Fitoterápicos da Farmacopeia Brasileira, 2ª ed., 2021. · ANVISA. Memento Fitoterápico da Farmacopeia Brasileira, 1ª ed., 2016. · EMA/HMPC. European Union herbal monographs.

### Pétalas de rosa branca — *Rosa spp.*

- **Família:** Rosas (Rosaceae)
- **Parte usada:** pétalas frescas · **Método:** infusão · **Risco de irritação:** baixo
- **Correspondências simbólicas:** paz, encerramento, recomeço sereno
- **Quantidade permitida por litro:** de 1 a 2 (rosa (pétalas de))
- **Contraindicações:** Alergia conhecida a rosas.
- **Restrições:** Prefira rosas orgânicas ou de jardim: rosas de floricultura costumam receber agrotóxicos. Lave bem as pétalas.
- **Alternativas:** Malva
- **Referências:** EMA/HMPC. European Union herbal monographs.

### Pétalas de rosa amarela — *Rosa spp.*

- **Família:** Rosas (Rosaceae)
- **Parte usada:** pétalas frescas · **Método:** infusão · **Risco de irritação:** baixo
- **Correspondências simbólicas:** alegria, prosperidade, brilho pessoal
- **Quantidade permitida por litro:** de 1 a 2 (rosa (pétalas de))
- **Contraindicações:** Alergia conhecida a rosas.
- **Restrições:** Prefira rosas orgânicas ou de jardim. Lave bem as pétalas.
- **Alternativas:** Pétalas de girassol, Calêndula
- **Referências:** EMA/HMPC. European Union herbal monographs.

### Pétalas de rosa cor-de-rosa — *Rosa spp.*

- **Família:** Rosas (Rosaceae)
- **Parte usada:** pétalas frescas · **Método:** infusão · **Risco de irritação:** baixo
- **Correspondências simbólicas:** amor-próprio, afeto, delicadeza
- **Quantidade permitida por litro:** de 1 a 2 (rosa (pétalas de))
- **Contraindicações:** Alergia conhecida a rosas.
- **Restrições:** Prefira rosas orgânicas ou de jardim. Lave bem as pétalas.
- **Alternativas:** Malva
- **Referências:** EMA/HMPC. European Union herbal monographs.

### Calêndula — *Calendula officinalis*

- **Família:** Margaridas (Asteraceae): camomila, calêndula, girassol
- **Parte usada:** flores secas · **Método:** infusão · **Risco de irritação:** baixo
- **Correspondências simbólicas:** vitalidade, otimismo, cuidado
- **Quantidade permitida por litro:** de 1 a 2 (colher (sopa) de flores secas)
- **Contraindicações:** Alergia a plantas da família das margaridas (Asteraceae).
- **Restrições:** Não confundir com tagetes (cravo-de-defunto). Use calêndula identificada no rótulo.
- **Alternativas:** Malva
- **Referências:** ANVISA. Formulário de Fitoterápicos da Farmacopeia Brasileira, 2ª ed., 2021. · ANVISA. Memento Fitoterápico da Farmacopeia Brasileira, 1ª ed., 2016. · EMA/HMPC. European Union herbal monographs. · Literatura dermatológica sobre dermatite de contato por plantas da família Asteraceae.

### Folhas de louro — *Laurus nobilis*

- **Família:** Louro (Lauraceae)
- **Parte usada:** folhas secas (culinárias) · **Método:** infusão · **Risco de irritação:** moderado
- **Correspondências simbólicas:** vitória, reconhecimento, encerramento de ciclos
- **Quantidade permitida por litro:** de 2 a 3 (folhas secas)
- **Contraindicações:** Pele sensível ou alergia conhecida ao louro: pode causar dermatite de contato.
- **Restrições:** Use louro culinário comprado identificado. NÃO confundir com espirradeira (Nerium oleander, "loureiro-rosa"), que é tóxica.
- **Alternativas:** Manjericão
- **Referências:** EMA/HMPC. European Union herbal monographs.

### Pétalas de girassol — *Helianthus annuus*

- **Família:** Margaridas (Asteraceae): camomila, calêndula, girassol
- **Parte usada:** pétalas frescas · **Método:** infusão · **Risco de irritação:** baixo
- **Correspondências simbólicas:** alegria, brilho, confiança, vitalidade solar
- **Quantidade permitida por litro:** de 1 a 1 (flor pequena (pétalas de))
- **Contraindicações:** Alergia a plantas da família das margaridas (Asteraceae) ou a pólen.
- **Restrições:** Use somente as pétalas, bem lavadas.
- **Alternativas:** Pétalas de rosa amarela
- **Referências:** Literatura dermatológica sobre dermatite de contato por plantas da família Asteraceae.

### Capim-limão (capim-santo) — *Cymbopogon citratus*

- **Família:** Capins (Poaceae): capim-limão
- **Parte usada:** folhas frescas picadas · **Método:** infusão · **Risco de irritação:** moderado
- **Correspondências simbólicas:** frescor, movimento, leveza
- **Quantidade permitida por litro:** de 1 a 2 (folha fresca de 20 cm, picada)
- **Contraindicações:** Pele sensível: o citral pode sensibilizar a pele.
- **Restrições:** Não usar óleo essencial de capim-limão (lemongrass).
- **Alternativas:** Hortelã, Manjericão
- **Referências:** ANVISA. Formulário de Fitoterápicos da Farmacopeia Brasileira, 2ª ed., 2021. · ANVISA. Memento Fitoterápico da Farmacopeia Brasileira, 1ª ed., 2016.

### Malva — *Malva sylvestris*

- **Família:** Malva (Malvaceae)
- **Parte usada:** folhas e flores secas · **Método:** infusão · **Risco de irritação:** baixo
- **Correspondências simbólicas:** suavidade, acolhimento, cuidado
- **Quantidade permitida por litro:** de 1 a 2 (colher (sopa) de folhas e flores secas)
- **Contraindicações:** Alergia conhecida à malva.
- **Restrições:** Use malva identificada (Malva sylvestris).
- **Alternativas:** Camomila
- **Referências:** ANVISA. Formulário de Fitoterápicos da Farmacopeia Brasileira, 2ª ed., 2021. · ANVISA. Memento Fitoterápico da Farmacopeia Brasileira, 1ª ed., 2016. · EMA/HMPC. European Union herbal monographs.

## Receitas

### lim-01 — Banho de encerramento com rosas brancas e louro

**Categoria:** Limpeza e encerramento de ciclos · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** moderado

**Finalidade simbólica:** Fechar um ciclo com reconhecimento e paz.

**Ingredientes** (para 1 litro de água filtrada):

- Pétalas de rosa branca: pétalas de 1 rosa
- Folhas de louro: 2 folhas
- Alecrim: 1 ramo de 10 cm

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: as pétalas de 1 rosa branca, 2 folhas secas de louro e 1 ramo de alecrim fresco (10 cm). Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro o louro e o alecrim e, por último, as pétalas de rosa branca.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Alergia conhecida a rosas.
- Pele sensível ou alergia conhecida ao louro: pode causar dermatite de contato.
- Pele sensível ou com histórico de dermatite.
- Gestação: não usar sem orientação profissional.
- Prefira rosas orgânicas ou de jardim: rosas de floricultura costumam receber agrotóxicos. Lave bem as pétalas.
- Use louro culinário comprado identificado. NÃO confundir com espirradeira (Nerium oleander, "loureiro-rosa"), que é tóxica.
- Não usar em crianças.
- Não usar óleo essencial de alecrim.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Pétalas de rosa branca → Malva; Folhas de louro → Manjericão; Alecrim → Manjericão

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"lim-01","versao":"1.0.0","assinatura":"4677419c904e55a6eeb7a9f2519ae9df41ae540d63717ed58f818216b4940231","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### lim-02 — Banho de desapego sereno

**Categoria:** Limpeza e encerramento de ciclos · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** baixo

**Finalidade simbólica:** Soltar apegos emocionais sem pressa e sem culpa.

**Ingredientes** (para 1 litro de água filtrada):

- Camomila: 1 colher (sopa)
- Lavanda (alfazema): 1 colher (sopa)
- Pétalas de rosa branca: pétalas de 1 rosa

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: 1 colher (sopa) de camomila seca, 1 colher (sopa) de flores secas de lavanda e as pétalas de 1 rosa branca. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro a camomila e a lavanda e, por último, as pétalas de rosa branca.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Alergia a plantas da família das margaridas (Asteraceae), como arnica, crisântemo e ambrósia.
- Alergia conhecida à lavanda.
- Alergia conhecida a rosas.
- Usar apenas a flor seca. Não usar óleo essencial nem "água de lavanda" perfumada.
- Prefira rosas orgânicas ou de jardim: rosas de floricultura costumam receber agrotóxicos. Lave bem as pétalas.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Camomila → Malva; Pétalas de rosa branca → Malva

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"lim-02","versao":"1.0.0","assinatura":"51bd7ca1348d8fe22067b7028a194671a4b7670bd0c404cb871477052c2e0ec6","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### lim-03 — Banho de clareza para recomeçar

**Categoria:** Limpeza e encerramento de ciclos · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** moderado

**Finalidade simbólica:** Limpar o excesso de pensamentos e enxergar prioridades.

**Ingredientes** (para 1 litro de água filtrada):

- Alecrim: 2 ramos de 10 cm
- Manjericão: 8 folhas
- Hortelã: 4 folhas

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: 2 ramos de alecrim fresco (10 cm cada), 8 folhas frescas de manjericão e 4 folhas frescas de hortelã. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro o alecrim e, por último, o manjericão e a hortelã.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Pele sensível ou com histórico de dermatite.
- Gestação: não usar sem orientação profissional.
- Alergia conhecida ao manjericão ou a outras ervas da família da hortelã.
- Pele sensível: o mentol pode arder ou dar sensação de frio intenso.
- Não usar em crianças.
- Não usar óleo essencial de alecrim.
- Lavar bem as folhas.
- Não confundir com poejo (Mentha pulegium), que é tóxico. Use apenas hortelã comprada identificada.
- Não usar óleo essencial de hortelã.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Manjericão → Erva-cidreira (melissa); Hortelã → Erva-cidreira (melissa)

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"lim-03","versao":"1.0.0","assinatura":"eb5c68901044a860fa4557e0eb41c89bd122b12922916ccf9d58360f3866ce27","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### lim-04 — Banho suave de cuidar e soltar

**Categoria:** Limpeza e encerramento de ciclos · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** baixo

**Finalidade simbólica:** Encerrar com gentileza um período difícil, cuidando de si.

**Ingredientes** (para 1 litro de água filtrada):

- Malva: 1 colher (sopa)
- Calêndula: 1 colher (sopa)
- Pétalas de rosa branca: pétalas de 1 rosa

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: 1 colher (sopa) de malva seca (folhas e flores), 1 colher (sopa) de flores secas de calêndula e as pétalas de 1 rosa branca. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro a malva e a calêndula e, por último, as pétalas de rosa branca.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Alergia conhecida à malva.
- Alergia a plantas da família das margaridas (Asteraceae).
- Alergia conhecida a rosas.
- Use malva identificada (Malva sylvestris).
- Não confundir com tagetes (cravo-de-defunto). Use calêndula identificada no rótulo.
- Prefira rosas orgânicas ou de jardim: rosas de floricultura costumam receber agrotóxicos. Lave bem as pétalas.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Malva → Camomila

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"lim-04","versao":"1.0.0","assinatura":"db1fcedf85ab9e3bbf203739cd3a8879dbb1f0e04e6e3cf23af8e809d64cab33","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### pro-01 — Banho de prosperidade com manjericão e louro

**Categoria:** Prosperidade e abundância · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** moderado

**Finalidade simbólica:** Atrair abundância com trabalho consistente.

**Ingredientes** (para 1 litro de água filtrada):

- Manjericão: 10 folhas
- Folhas de louro: 2 folhas
- Pétalas de rosa amarela: pétalas de 1 rosa

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: 10 folhas frescas de manjericão, 2 folhas secas de louro e as pétalas de 1 rosa amarela. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro o louro, depois o manjericão e, por último, as pétalas de rosa amarela.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Alergia conhecida ao manjericão ou a outras ervas da família da hortelã.
- Pele sensível ou alergia conhecida ao louro: pode causar dermatite de contato.
- Alergia conhecida a rosas.
- Lavar bem as folhas.
- Use louro culinário comprado identificado. NÃO confundir com espirradeira (Nerium oleander, "loureiro-rosa"), que é tóxica.
- Prefira rosas orgânicas ou de jardim. Lave bem as pétalas.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Manjericão → Erva-cidreira (melissa); Pétalas de rosa amarela → Pétalas de girassol ou Calêndula

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"pro-01","versao":"1.0.0","assinatura":"a6b6ba4c490b7a54479268aec8c7a25e726cfc0998d21a70b0401f2a94e647d5","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### pro-02 — Banho de brilho e abundância

**Categoria:** Prosperidade e abundância · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** baixo

**Finalidade simbólica:** Reconhecer o próprio valor e deixar o trabalho ser visto.

**Ingredientes** (para 1 litro de água filtrada):

- Pétalas de girassol: pétalas de 1 flor pequena
- Calêndula: 1 colher (sopa)
- Pétalas de rosa amarela: pétalas de 1 rosa

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: as pétalas de 1 girassol pequeno, 1 colher (sopa) de flores secas de calêndula e as pétalas de 1 rosa amarela. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro a calêndula e, por último, as pétalas de girassol e as pétalas de rosa amarela.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Alergia a plantas da família das margaridas (Asteraceae) ou a pólen.
- Alergia a plantas da família das margaridas (Asteraceae).
- Alergia conhecida a rosas.
- Use somente as pétalas, bem lavadas.
- Não confundir com tagetes (cravo-de-defunto). Use calêndula identificada no rótulo.
- Prefira rosas orgânicas ou de jardim. Lave bem as pétalas.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Calêndula → Malva

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"pro-02","versao":"1.0.0","assinatura":"705e22c6644999c2a389886b0508a73cc7455242e74d874c1003840354be5196","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### pro-03 — Banho de prosperidade em movimento

**Categoria:** Prosperidade e abundância · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** moderado

**Finalidade simbólica:** Movimentar recursos e iniciativas que estavam paradas.

**Ingredientes** (para 1 litro de água filtrada):

- Manjericão: 10 folhas
- Capim-limão (capim-santo): 1 folha de 20 cm
- Hortelã: 4 folhas

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: 10 folhas frescas de manjericão, 1 folha fresca de capim-limão (20 cm), picada e 4 folhas frescas de hortelã. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro o capim-limão e, por último, o manjericão e a hortelã.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Alergia conhecida ao manjericão ou a outras ervas da família da hortelã.
- Pele sensível: o citral pode sensibilizar a pele.
- Pele sensível: o mentol pode arder ou dar sensação de frio intenso.
- Lavar bem as folhas.
- Não usar óleo essencial de capim-limão (lemongrass).
- Não confundir com poejo (Mentha pulegium), que é tóxico. Use apenas hortelã comprada identificada.
- Não usar em crianças.
- Não usar óleo essencial de hortelã.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Manjericão → Erva-cidreira (melissa); Hortelã → Erva-cidreira (melissa)

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"pro-03","versao":"1.0.0","assinatura":"2c050d06b7e5daaedb5eb083851e0fd3165620bde2861ee3166b667885e7f151","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### pro-04 — Banho de colheita estável

**Categoria:** Prosperidade e abundância · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** moderado

**Finalidade simbólica:** Consolidar o que foi conquistado e construir base sólida.

**Ingredientes** (para 1 litro de água filtrada):

- Folhas de louro: 2 folhas
- Alecrim: 1 ramo de 10 cm
- Pétalas de rosa amarela: pétalas de 1 rosa

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: 2 folhas secas de louro, 1 ramo de alecrim fresco (10 cm) e as pétalas de 1 rosa amarela. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro o louro e o alecrim e, por último, as pétalas de rosa amarela.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Pele sensível ou alergia conhecida ao louro: pode causar dermatite de contato.
- Pele sensível ou com histórico de dermatite.
- Gestação: não usar sem orientação profissional.
- Alergia conhecida a rosas.
- Use louro culinário comprado identificado. NÃO confundir com espirradeira (Nerium oleander, "loureiro-rosa"), que é tóxica.
- Não usar em crianças.
- Não usar óleo essencial de alecrim.
- Prefira rosas orgânicas ou de jardim. Lave bem as pétalas.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Folhas de louro → Manjericão; Alecrim → Manjericão; Pétalas de rosa amarela → Pétalas de girassol ou Calêndula

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"pro-04","versao":"1.0.0","assinatura":"68ea5e014c0b2e2e30325dd2dbb72f08b20efacf713bd0085837e02b75efb5f6","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### abr-01 — Banho de abertura de caminhos ao sol

**Categoria:** Abertura de caminhos · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** moderado

**Finalidade simbólica:** Abrir-se a oportunidades novas com ânimo.

**Ingredientes** (para 1 litro de água filtrada):

- Manjericão: 10 folhas
- Alecrim: 1 ramo de 10 cm
- Pétalas de girassol: pétalas de 1 flor pequena

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: 10 folhas frescas de manjericão, 1 ramo de alecrim fresco (10 cm) e as pétalas de 1 girassol pequeno. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro o alecrim, depois o manjericão e, por último, as pétalas de girassol.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Alergia conhecida ao manjericão ou a outras ervas da família da hortelã.
- Pele sensível ou com histórico de dermatite.
- Gestação: não usar sem orientação profissional.
- Alergia a plantas da família das margaridas (Asteraceae) ou a pólen.
- Lavar bem as folhas.
- Não usar em crianças.
- Não usar óleo essencial de alecrim.
- Use somente as pétalas, bem lavadas.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Manjericão → Erva-cidreira (melissa); Pétalas de girassol → Pétalas de rosa amarela

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"abr-01","versao":"1.0.0","assinatura":"9e6a0351ea6b5388e2f964c05ceaf02244a1de72db03913092e7aa1084615294","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### abr-02 — Banho de caminhos frescos

**Categoria:** Abertura de caminhos · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** moderado

**Finalidade simbólica:** Renovar a energia para começar algo diferente.

**Ingredientes** (para 1 litro de água filtrada):

- Hortelã: 4 folhas
- Capim-limão (capim-santo): 1 folha de 20 cm
- Calêndula: 1 colher (sopa)

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: 4 folhas frescas de hortelã, 1 folha fresca de capim-limão (20 cm), picada e 1 colher (sopa) de flores secas de calêndula. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro o capim-limão e, por último, a hortelã e a calêndula.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Pele sensível: o mentol pode arder ou dar sensação de frio intenso.
- Pele sensível: o citral pode sensibilizar a pele.
- Alergia a plantas da família das margaridas (Asteraceae).
- Não confundir com poejo (Mentha pulegium), que é tóxico. Use apenas hortelã comprada identificada.
- Não usar em crianças.
- Não usar óleo essencial de hortelã.
- Não usar óleo essencial de capim-limão (lemongrass).
- Não confundir com tagetes (cravo-de-defunto). Use calêndula identificada no rótulo.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Hortelã → Manjericão ou Erva-cidreira (melissa); Capim-limão (capim-santo) → Manjericão; Calêndula → Malva

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"abr-02","versao":"1.0.0","assinatura":"5bb410599d28f19fc702ba2a6073222863a1a84bd5fe56967cb24f2a38086793","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### abr-03 — Banho de passagem com louro e lavanda

**Categoria:** Abertura de caminhos · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** moderado

**Finalidade simbólica:** Atravessar portas novas com calma e firmeza.

**Ingredientes** (para 1 litro de água filtrada):

- Folhas de louro: 2 folhas
- Manjericão: 8 folhas
- Lavanda (alfazema): 1 colher (sopa)

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: 2 folhas secas de louro, 8 folhas frescas de manjericão e 1 colher (sopa) de flores secas de lavanda. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro o louro e, por último, o manjericão e a lavanda.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Pele sensível ou alergia conhecida ao louro: pode causar dermatite de contato.
- Alergia conhecida ao manjericão ou a outras ervas da família da hortelã.
- Alergia conhecida à lavanda.
- Use louro culinário comprado identificado. NÃO confundir com espirradeira (Nerium oleander, "loureiro-rosa"), que é tóxica.
- Lavar bem as folhas.
- Usar apenas a flor seca. Não usar óleo essencial nem "água de lavanda" perfumada.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Manjericão → Erva-cidreira (melissa); Lavanda (alfazema) → Camomila

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"abr-03","versao":"1.0.0","assinatura":"e0c65e948cc4a7b79b2ab442d4890e102307649c9644866aba31603b1dfa38b6","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### abr-04 — Banho de encontros e boas portas

**Categoria:** Abertura de caminhos · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** baixo

**Finalidade simbólica:** Abrir caminhos nas relações e nas parcerias.

**Ingredientes** (para 1 litro de água filtrada):

- Pétalas de rosa amarela: pétalas de 1 rosa
- Erva-cidreira (melissa): 1 colher (sopa)
- Manjericão: 8 folhas

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: as pétalas de 1 rosa amarela, 1 colher (sopa) de erva-cidreira (melissa) seca e 8 folhas frescas de manjericão. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro a erva-cidreira e o manjericão e, por último, as pétalas de rosa amarela.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Alergia conhecida a rosas.
- Alergia conhecida à melissa ou a ervas da família da hortelã.
- Alergia conhecida ao manjericão ou a outras ervas da família da hortelã.
- Prefira rosas orgânicas ou de jardim. Lave bem as pétalas.
- No Brasil, o nome "erva-cidreira" é usado para plantas diferentes (Melissa, Lippia alba, capim-limão). Use apenas Melissa officinalis identificada no rótulo; na dúvida, use a camomila.
- Lavar bem as folhas.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Pétalas de rosa amarela → Pétalas de girassol ou Calêndula; Erva-cidreira (melissa) → Camomila

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"abr-04","versao":"1.0.0","assinatura":"c976ddd4129cb435eeaff103127fcd84ee0e575660b3c445a85fa06fa86f4e60","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### amp-01 — Banho de amor-próprio com rosas

**Categoria:** Amor-próprio e autoestima · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** baixo

**Finalidade simbólica:** Acolher a si mesma(o) com delicadeza.

**Ingredientes** (para 1 litro de água filtrada):

- Pétalas de rosa cor-de-rosa: pétalas de 1 rosa
- Camomila: 1 colher (sopa)
- Lavanda (alfazema): 1 colher (sopa)

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: as pétalas de 1 rosa cor-de-rosa, 1 colher (sopa) de camomila seca e 1 colher (sopa) de flores secas de lavanda. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro a camomila e a lavanda e, por último, as pétalas de rosa cor-de-rosa.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Alergia conhecida a rosas.
- Alergia a plantas da família das margaridas (Asteraceae), como arnica, crisântemo e ambrósia.
- Alergia conhecida à lavanda.
- Prefira rosas orgânicas ou de jardim. Lave bem as pétalas.
- Usar apenas a flor seca. Não usar óleo essencial nem "água de lavanda" perfumada.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Pétalas de rosa cor-de-rosa → Malva; Camomila → Malva

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"amp-01","versao":"1.0.0","assinatura":"dd6689938dba0f0c7457a527387662a80a3310ca966195372dabe06bf58e4624","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### amp-02 — Banho de afeto e cuidado

**Categoria:** Amor-próprio e autoestima · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** baixo

**Finalidade simbólica:** Cuidar das próprias feridas emocionais com gentileza.

**Ingredientes** (para 1 litro de água filtrada):

- Pétalas de rosa cor-de-rosa: pétalas de 1 rosa
- Malva: 1 colher (sopa)
- Calêndula: 1 colher (sopa)

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: as pétalas de 1 rosa cor-de-rosa, 1 colher (sopa) de malva seca (folhas e flores) e 1 colher (sopa) de flores secas de calêndula. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro a malva e a calêndula e, por último, as pétalas de rosa cor-de-rosa.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Alergia conhecida a rosas.
- Alergia conhecida à malva.
- Alergia a plantas da família das margaridas (Asteraceae).
- Prefira rosas orgânicas ou de jardim. Lave bem as pétalas.
- Use malva identificada (Malva sylvestris).
- Não confundir com tagetes (cravo-de-defunto). Use calêndula identificada no rótulo.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Malva → Camomila

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"amp-02","versao":"1.0.0","assinatura":"1c1d7570a305ecd8055a9120658f8cc6e1ca3a6beefc8bbe8ccf0c86e8724f75","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### amp-03 — Banho de reconciliação consigo

**Categoria:** Amor-próprio e autoestima · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** baixo

**Finalidade simbólica:** Fazer as pazes com a própria história.

**Ingredientes** (para 1 litro de água filtrada):

- Pétalas de rosa cor-de-rosa: pétalas de 1 rosa
- Erva-cidreira (melissa): 1 colher (sopa)
- Pétalas de rosa branca: pétalas de 1 rosa

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: as pétalas de 1 rosa cor-de-rosa, 1 colher (sopa) de erva-cidreira (melissa) seca e as pétalas de 1 rosa branca. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro a erva-cidreira e, por último, as pétalas de rosa cor-de-rosa e as pétalas de rosa branca.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Alergia conhecida a rosas.
- Alergia conhecida à melissa ou a ervas da família da hortelã.
- Prefira rosas orgânicas ou de jardim. Lave bem as pétalas.
- No Brasil, o nome "erva-cidreira" é usado para plantas diferentes (Melissa, Lippia alba, capim-limão). Use apenas Melissa officinalis identificada no rótulo; na dúvida, use a camomila.
- Prefira rosas orgânicas ou de jardim: rosas de floricultura costumam receber agrotóxicos. Lave bem as pétalas.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Pétalas de rosa cor-de-rosa → Malva; Erva-cidreira (melissa) → Camomila; Pétalas de rosa branca → Malva

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"amp-03","versao":"1.0.0","assinatura":"ce0a1c6747a012b75bc3c0f2fb7aca842159e44012df59d0d3a16bf3df26cd45","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### equ-01 — Banho de serenidade

**Categoria:** Equilíbrio e serenidade · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** baixo

**Finalidade simbólica:** Acalmar a mente e o coração depois de um período agitado.

**Ingredientes** (para 1 litro de água filtrada):

- Camomila: 1 colher (sopa)
- Erva-cidreira (melissa): 1 colher (sopa)
- Lavanda (alfazema): 1 colher (sopa)

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: 1 colher (sopa) de camomila seca, 1 colher (sopa) de erva-cidreira (melissa) seca e 1 colher (sopa) de flores secas de lavanda.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente a camomila, a erva-cidreira e a lavanda.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Alergia a plantas da família das margaridas (Asteraceae), como arnica, crisântemo e ambrósia.
- Alergia conhecida à melissa ou a ervas da família da hortelã.
- Alergia conhecida à lavanda.
- No Brasil, o nome "erva-cidreira" é usado para plantas diferentes (Melissa, Lippia alba, capim-limão). Use apenas Melissa officinalis identificada no rótulo; na dúvida, use a camomila.
- Usar apenas a flor seca. Não usar óleo essencial nem "água de lavanda" perfumada.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Camomila → Malva

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"equ-01","versao":"1.0.0","assinatura":"fb7bb202f024c87804ef29243565c3e5bc8425b9810823b2787d5d6bc461a2e5","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### equ-02 — Banho de equilíbrio e descanso

**Categoria:** Equilíbrio e serenidade · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** baixo

**Finalidade simbólica:** Reencontrar o próprio ritmo.

**Ingredientes** (para 1 litro de água filtrada):

- Lavanda (alfazema): 1 colher (sopa)
- Malva: 1 colher (sopa)
- Pétalas de rosa branca: pétalas de 1 rosa

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: 1 colher (sopa) de flores secas de lavanda, 1 colher (sopa) de malva seca (folhas e flores) e as pétalas de 1 rosa branca. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro a lavanda e a malva e, por último, as pétalas de rosa branca.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Alergia conhecida à lavanda.
- Alergia conhecida à malva.
- Alergia conhecida a rosas.
- Usar apenas a flor seca. Não usar óleo essencial nem "água de lavanda" perfumada.
- Use malva identificada (Malva sylvestris).
- Prefira rosas orgânicas ou de jardim: rosas de floricultura costumam receber agrotóxicos. Lave bem as pétalas.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Lavanda (alfazema) → Camomila; Malva → Camomila

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"equ-02","versao":"1.0.0","assinatura":"110573e536cb836eb8f209bfb8c330dcb056866ebcaa5828785f5aac858d0a0c","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### equ-03 — Banho da calma simples

**Categoria:** Equilíbrio e serenidade · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** baixo

**Finalidade simbólica:** Desacelerar com o mínimo de ingredientes.

**Ingredientes** (para 1 litro de água filtrada):

- Camomila: 2 colheres (sopa)
- Malva: 1 colher (sopa)

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: 2 colheres (sopa) de camomila seca e 1 colher (sopa) de malva seca (folhas e flores).
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente a camomila e a malva.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Alergia a plantas da família das margaridas (Asteraceae), como arnica, crisântemo e ambrósia.
- Alergia conhecida à malva.
- Use malva identificada (Malva sylvestris).
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Camomila → Lavanda (alfazema)

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"equ-03","versao":"1.0.0","assinatura":"75a33bbcd5ccb5a59314efa4fff6f2356a3bd587f3ba91422e25e18c4d3e4b88","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### cor-01 — Banho de coragem solar

**Categoria:** Coragem e confiança · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** moderado

**Finalidade simbólica:** Recuperar a confiança para agir.

**Ingredientes** (para 1 litro de água filtrada):

- Alecrim: 1 ramo de 10 cm
- Folhas de louro: 2 folhas
- Pétalas de girassol: pétalas de 1 flor pequena

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: 1 ramo de alecrim fresco (10 cm), 2 folhas secas de louro e as pétalas de 1 girassol pequeno. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro o alecrim e o louro e, por último, as pétalas de girassol.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Pele sensível ou com histórico de dermatite.
- Gestação: não usar sem orientação profissional.
- Pele sensível ou alergia conhecida ao louro: pode causar dermatite de contato.
- Alergia a plantas da família das margaridas (Asteraceae) ou a pólen.
- Não usar em crianças.
- Não usar óleo essencial de alecrim.
- Use louro culinário comprado identificado. NÃO confundir com espirradeira (Nerium oleander, "loureiro-rosa"), que é tóxica.
- Use somente as pétalas, bem lavadas.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Alecrim → Manjericão; Folhas de louro → Manjericão; Pétalas de girassol → Pétalas de rosa amarela

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"cor-01","versao":"1.0.0","assinatura":"079f6fb9df1a3ff4a8b4a4e954e7d3ec27786650d790a090182ebd4e15e26385","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### cor-02 — Banho de firmeza luminosa

**Categoria:** Coragem e confiança · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** moderado

**Finalidade simbólica:** Superar padrões de autossabotagem com otimismo.

**Ingredientes** (para 1 litro de água filtrada):

- Calêndula: 1 colher (sopa)
- Alecrim: 1 ramo de 10 cm
- Pétalas de rosa amarela: pétalas de 1 rosa

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: 1 colher (sopa) de flores secas de calêndula, 1 ramo de alecrim fresco (10 cm) e as pétalas de 1 rosa amarela. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro o alecrim, depois a calêndula e, por último, as pétalas de rosa amarela.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Alergia a plantas da família das margaridas (Asteraceae).
- Pele sensível ou com histórico de dermatite.
- Gestação: não usar sem orientação profissional.
- Alergia conhecida a rosas.
- Não confundir com tagetes (cravo-de-defunto). Use calêndula identificada no rótulo.
- Não usar em crianças.
- Não usar óleo essencial de alecrim.
- Prefira rosas orgânicas ou de jardim. Lave bem as pétalas.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Calêndula → Malva; Alecrim → Manjericão; Pétalas de rosa amarela → Pétalas de girassol

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"cor-02","versao":"1.0.0","assinatura":"bc9b7a3f5e0d27609f8e1e7d6fb1d1dfae5c7a2cd62766ffcd1cd1dabddbdb73","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### cor-03 — Banho de passo firme

**Categoria:** Coragem e confiança · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** moderado

**Finalidade simbólica:** Ganhar ânimo e autonomia para decidir.

**Ingredientes** (para 1 litro de água filtrada):

- Folhas de louro: 2 folhas
- Hortelã: 4 folhas
- Pétalas de girassol: pétalas de 1 flor pequena

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: 2 folhas secas de louro, 4 folhas frescas de hortelã e as pétalas de 1 girassol pequeno. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro o louro, depois a hortelã e, por último, as pétalas de girassol.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Pele sensível ou alergia conhecida ao louro: pode causar dermatite de contato.
- Pele sensível: o mentol pode arder ou dar sensação de frio intenso.
- Alergia a plantas da família das margaridas (Asteraceae) ou a pólen.
- Use louro culinário comprado identificado. NÃO confundir com espirradeira (Nerium oleander, "loureiro-rosa"), que é tóxica.
- Não confundir com poejo (Mentha pulegium), que é tóxico. Use apenas hortelã comprada identificada.
- Não usar em crianças.
- Não usar óleo essencial de hortelã.
- Use somente as pétalas, bem lavadas.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Folhas de louro → Manjericão; Hortelã → Manjericão ou Erva-cidreira (melissa); Pétalas de girassol → Pétalas de rosa amarela

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"cor-03","versao":"1.0.0","assinatura":"55603c52220e0c8196c512c4ec6ae61f8fc02b1fddceb22971a3446619a27e8b","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### ren-01 — Banho de renovação vibrante

**Categoria:** Renovação e criatividade · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** moderado

**Finalidade simbólica:** Renovar o ânimo e a vontade de começar.

**Ingredientes** (para 1 litro de água filtrada):

- Hortelã: 4 folhas
- Alecrim: 1 ramo de 10 cm
- Calêndula: 1 colher (sopa)

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: 4 folhas frescas de hortelã, 1 ramo de alecrim fresco (10 cm) e 1 colher (sopa) de flores secas de calêndula. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro o alecrim e, por último, a hortelã e a calêndula.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Pele sensível: o mentol pode arder ou dar sensação de frio intenso.
- Pele sensível ou com histórico de dermatite.
- Gestação: não usar sem orientação profissional.
- Alergia a plantas da família das margaridas (Asteraceae).
- Não confundir com poejo (Mentha pulegium), que é tóxico. Use apenas hortelã comprada identificada.
- Não usar em crianças.
- Não usar óleo essencial de hortelã.
- Não usar óleo essencial de alecrim.
- Não confundir com tagetes (cravo-de-defunto). Use calêndula identificada no rótulo.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Hortelã → Manjericão ou Erva-cidreira (melissa); Alecrim → Manjericão; Calêndula → Malva

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"ren-01","versao":"1.0.0","assinatura":"74957be7e341b4f92bb71db0f2f96bb9fdcda94b1124764773cd734a4978dac0","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### ren-02 — Banho de criatividade em flor

**Categoria:** Renovação e criatividade · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** moderado

**Finalidade simbólica:** Despertar ideias e expressão pessoal.

**Ingredientes** (para 1 litro de água filtrada):

- Pétalas de girassol: pétalas de 1 flor pequena
- Lavanda (alfazema): 1 colher (sopa)
- Capim-limão (capim-santo): 1 folha de 20 cm

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: as pétalas de 1 girassol pequeno, 1 colher (sopa) de flores secas de lavanda e 1 folha fresca de capim-limão (20 cm), picada. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro o capim-limão, depois a lavanda e, por último, as pétalas de girassol.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Deixe a preparação agir por alguns instantes e, em seguida, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Alergia a plantas da família das margaridas (Asteraceae) ou a pólen.
- Alergia conhecida à lavanda.
- Pele sensível: o citral pode sensibilizar a pele.
- Use somente as pétalas, bem lavadas.
- Usar apenas a flor seca. Não usar óleo essencial nem "água de lavanda" perfumada.
- Não usar óleo essencial de capim-limão (lemongrass).
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Pétalas de girassol → Pétalas de rosa amarela; Lavanda (alfazema) → Camomila; Capim-limão (capim-santo) → Hortelã ou Manjericão

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"ren-02","versao":"1.0.0","assinatura":"a9f1185c1c2d896a9bdccc254ae80eda0bbba14cedc7d890ae0ea916c1f418eb","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

### ren-03 — Banho de frescor e leveza

**Categoria:** Renovação e criatividade · **Versão:** 1.0.0 · **Status:** aguardando-revisao · **Risco de irritação da receita:** moderado

**Finalidade simbólica:** Arejar a rotina e recomeçar com leveza.

**Ingredientes** (para 1 litro de água filtrada):

- Erva-cidreira (melissa): 1 colher (sopa)
- Hortelã: 4 folhas
- Pétalas de rosa amarela: pétalas de 1 rosa

**Tempo de infusão:** 10 minutos · **Temperatura de uso:** morna (confortável ao toque) · **Enxágue:** Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.

**Modo de preparo:**

1. Separe os ingredientes: 1 colher (sopa) de erva-cidreira (melissa) seca, 4 folhas frescas de hortelã e as pétalas de 1 rosa amarela. Lave bem as ervas frescas e as pétalas em água corrente.
2. Coloque 1 litro de água filtrada em uma panela limpa.
3. Aqueça até ferver e desligue o fogo.
4. Com o fogo já desligado, acrescente primeiro a erva-cidreira e a hortelã e, por último, as pétalas de rosa amarela.
5. Tampe a panela e deixe em infusão por 10 minutos.
6. Coe com uma peneira fina ou um pano limpo, retirando todas as partes das plantas.
7. Espere amornar até uma temperatura confortável, parecida com a da água do seu banho. Teste no antebraço antes de usar: a preparação nunca deve estar quente.

**Modo de utilização:**

1. Faça primeiro o seu banho habitual, com água e sabonete.
2. Ainda no box, despeje a preparação morna devagar, do pescoço para baixo.
3. Não molhe a cabeça nem o rosto. Evite olhos, boca, região íntima e qualquer área com ferida, irritação ou descamação.
4. Não é preciso enxaguar. Se você tiver pele sensível ou sentir qualquer incômodo, enxágue com água corrente.
5. Seque-se com uma toalha limpa, com toques leves, sem esfregar.
6. Descarte as ervas coadas no lixo orgânico, na composteira ou na terra de um vaso.

**Cuidados e contraindicações:**

- Se nunca usou estas plantas na pele, no dia anterior aplique um pouco da preparação já fria na parte interna do antebraço e observe por 24 horas. Se houver vermelhidão ou coceira, não faça o banho.
- Não ingerir.
- Evitar contato com olhos, boca, mucosas, região íntima e pele com feridas, irritação ou descamação.
- Alergia conhecida à melissa ou a ervas da família da hortelã.
- Pele sensível: o mentol pode arder ou dar sensação de frio intenso.
- Alergia conhecida a rosas.
- No Brasil, o nome "erva-cidreira" é usado para plantas diferentes (Melissa, Lippia alba, capim-limão). Use apenas Melissa officinalis identificada no rótulo; na dúvida, use a camomila.
- Não confundir com poejo (Mentha pulegium), que é tóxico. Use apenas hortelã comprada identificada.
- Não usar em crianças.
- Não usar óleo essencial de hortelã.
- Prefira rosas orgânicas ou de jardim. Lave bem as pétalas.
- Gestação, amamentação, dermatites, pele lesionada ou qualquer dúvida de saúde: não faça o banho sem orientação profissional.
- Se surgir ardor, coceira ou vermelhidão, enxágue com bastante água e não repita. Se persistir, procure um profissional de saúde.
- Este é um ritual simbólico de reflexão. Não é tratamento e não garante resultados espirituais, financeiros ou de saúde.

**Alternativas:** Erva-cidreira (melissa) → Camomila; Hortelã → Manjericão; Pétalas de rosa amarela → Pétalas de girassol ou Calêndula

**Aprovação** (copiar para `src/banhos/aprovacoes.json`):

```json
{"receita":"ren-03","versao":"1.0.0","assinatura":"3cccb10b6cd0439033bd8e57c887383c2bffe60edc19a06fb3fe73e0785db6e9","aprovadoPor":"NOME E REGISTRO PROFISSIONAL","data":"AAAA-MM-DD","observacoes":""}
```

## Referências gerais

- **R1** — ANVISA. Formulário de Fitoterápicos da Farmacopeia Brasileira, 2ª ed., 2021.
- **R2** — ANVISA. Memento Fitoterápico da Farmacopeia Brasileira, 1ª ed., 2016.
- **R3** — EMA/HMPC. European Union herbal monographs.
- **R4** — Literatura dermatológica sobre dermatite de contato por plantas da família Asteraceae.

As referências indicam as fontes usadas na triagem dos ingredientes. A conferência da monografia de cada planta faz parte da revisão profissional.
