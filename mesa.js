/**
 * ASTROGILDA 2.0 — Mesa humana de tarô (front-end, JavaScript puro).
 *
 * Princípio: a tela só ENCENA o que o servidor sorteou e registrou. Nenhuma carta é escolhida aqui.
 * Ritual: identificação → preparação → baralho → embaralhamento → corte → distribuição →
 *         revelação → mesa completa → interpretação → respostas.
 */
(function () {
  'use strict';

  var PROP = 600 / 350;
  var reduzido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var params = new URLSearchParams(location.search);
  var CENARIO = window.ASTROGILDA_CENARIO;

  var estado = {
    mesas: [], mesa: null, tiragem: null, interpretacao: null, identificacao: null,
    consulente: null, reveladas: new Set(), idConsulta: params.get('consulta') || null,
    orientacao: null, cenario: null, painelAberto: false, proxima: null, cacheCartas: {},
  };

  // ------------------------------------------------------------------ utilidades
  function $(id) { return document.getElementById(id); }
  function D(ms) { return reduzido ? Math.min(ms, 80) : ms; }
  function esperar(ms) { return new Promise(function (r) { setTimeout(r, D(ms)); }); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function api(url, opcoes) {
    return fetch(url, opcoes).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || j.ok === false) {
          var msg = j.erro || (j.erros && j.erros.map(function (e) { return e.mensagem; }).join(' ')) || 'Não foi possível falar com a Astrogilda agora.';
          var e = new Error(msg); e.status = r.status; e.dados = j; throw e;
        }
        return j;
      });
    });
  }
  function post(url, corpo) {
    return api(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
  }
  function guardar(chave, valor) { try { sessionStorage.setItem(chave, JSON.stringify(valor)); } catch (e) { /* sem armazenamento */ } }
  function ler(chave) { try { return JSON.parse(sessionStorage.getItem(chave) || 'null'); } catch (e) { return null; } }
  function primeiroNome() { return estado.consulente ? estado.consulente.nome.trim().split(/\s+/)[0] : ''; }

  // ------------------------------------------------------------------ homografia (plano → tela)
  /** Matriz CSS matrix3d que leva o retângulo w×h aos 4 cantos q (fundo-esq, fundo-dir, frente-dir, frente-esq). */
  function matriz3d(w, h, q) {
    var x0 = q[0][0], y0 = q[0][1], x1 = q[1][0], y1 = q[1][1], x2 = q[2][0], y2 = q[2][1], x3 = q[3][0], y3 = q[3][1];
    var dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
    var dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
    var a, b, c, d, e, f, g, hh;
    if (Math.abs(dx3) < 1e-9 && Math.abs(dy3) < 1e-9) {
      a = x1 - x0; b = x2 - x1; c = x0; d = y1 - y0; e = y2 - y1; f = y0; g = 0; hh = 0;
    } else {
      var den = dx1 * dy2 - dx2 * dy1;
      g = (dx3 * dy2 - dx2 * dy3) / den;
      hh = (dx1 * dy3 - dx3 * dy1) / den;
      a = x1 - x0 + g * x1; b = x3 - x0 + hh * x3; c = x0;
      d = y1 - y0 + g * y1; e = y3 - y0 + hh * y3; f = y0;
    }
    return { a: a / w, b: b / h, c: c, d: d / w, e: e / h, f: f, g: g / w, h: hh / h };
  }
  function aplicarH(H, x, y) {
    var z = H.g * x + H.h * y + 1;
    return [(H.a * x + H.b * y + H.c) / z, (H.d * x + H.e * y + H.f) / z];
  }
  function cssMatriz(H) {
    return 'matrix3d(' + [H.a, H.d, 0, H.g, H.b, H.e, 0, H.h, 0, 0, 1, 0, H.c, H.f, 0, 1].join(',') + ')';
  }

  // ------------------------------------------------------------------ cenário e palco
  function carregarCenario(tipo) {
    if (estado.orientacao === tipo && estado.cenario) return Promise.resolve();
    estado.orientacao = tipo;
    estado.cenario = CENARIO[tipo];
    var cena = $('cena');
    if (/\.svg$/i.test(estado.cenario.imagem)) {
      return fetch(estado.cenario.imagem).then(function (r) { return r.text(); }).then(function (svg) { cena.innerHTML = svg; });
    }
    cena.innerHTML = '<img src="' + esc(estado.cenario.imagem) + '" alt="">';
    return Promise.resolve();
  }

  function ajustarPalco() {
    var W = window.innerWidth;
    var H = window.innerHeight;
    var tipo = W / H < 0.9 ? 'retrato' : 'paisagem';
    return carregarCenario(tipo).then(function () {
      var cfg = estado.cenario;
      var larguraUtil = W;
      var topo = 58;
      var fala = $('fala');
      var reserva = fala.classList.contains('oculto') || estado.painelAberto ? 24 : Math.min(fala.offsetHeight + 30, H * 0.3);
      if (estado.painelAberto) {
        var r = $('painelLeitura').getBoundingClientRect();
        if (r.top > 1) reserva = H - r.top + 8; // painel embaixo (celular / tablet em pé)
        else larguraUtil = r.left;             // painel ao lado (computador)
      }
      var altUtil = Math.max(160, H - topo - reserva);

      // Caixa a enquadrar: toalha + posição lateral do baralho (em unidades da cena).
      var Hcena = matriz3d(1000, 640, cfg.toalha);
      var pb = aplicarH(Hcena, cfg.baralho.x, cfg.baralho.y);
      var xs = cfg.toalha.map(function (p) { return p[0]; }).concat([pb[0] - 60, pb[0] + 60]);
      var ys = cfg.toalha.map(function (p) { return p[1]; }).concat([pb[1] - 60, pb[1] + 60, cfg.topoCena || 0]);
      var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
      var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
      var s = Math.min((larguraUtil * 0.96) / (maxX - minX), altUtil / (maxY - minY));
      s = Math.max(s, Math.min(W / cfg.largura, H / cfg.altura) * 0.55);
      var ox = larguraUtil / 2 - ((minX + maxX) / 2) * s;
      var oy = topo + altUtil / 2 - ((minY + maxY) / 2) * s;

      var cena = $('cena');
      cena.style.width = cfg.largura + 'px';
      cena.style.height = cfg.altura + 'px';
      cena.style.transform = 'translate(' + ox + 'px,' + oy + 'px) scale(' + s + ')';
      var quadTela = cfg.toalha.map(function (p) { return [ox + p[0] * s, oy + p[1] * s]; });
      $('plano').style.transform = cssMatriz(matriz3d(1000, 640, quadTela));
      var luz = document.querySelector('.luz');
      luz.style.setProperty('--luz-x', ((ox + cfg.luz.x * cfg.largura * s) / W) * 100 + '%');
      luz.style.setProperty('--luz-y', ((oy + cfg.luz.y * cfg.altura * s) / H) * 100 + '%');
      posicionarBaralho(estado.baralhoNoCentro ? 'centro' : 'lateral', true);
    });
  }

  // ------------------------------------------------------------------ ornamentos dourados sobre a toalha
  function desenharOrnamentos(formato, legendas) {
    var g = [];
    var ouro = 'stroke="#f0cf7a" fill="none"';
    if (formato === 'circular') {
      g.push('<ellipse cx="500" cy="320" rx="455" ry="305" ' + ouro + ' stroke-width="2"/>');
      g.push('<ellipse cx="500" cy="320" rx="440" ry="292" ' + ouro + ' stroke-width="0.8" stroke-dasharray="3 7"/>');
      for (var i = 0; i < 12; i += 1) {
        var a = (i * 30 * Math.PI) / 180;
        var x1 = 500 + 440 * Math.cos(a), y1 = 320 + 292 * Math.sin(a);
        var x2 = 500 + 470 * Math.cos(a), y2 = 320 + 312 * Math.sin(a);
        g.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" ' + ouro + ' stroke-width="1.2"/>');
        g.push('<circle cx="' + (500 + 455 * Math.cos(a + 0.26)) + '" cy="' + (320 + 305 * Math.sin(a + 0.26)) + '" r="2.4" fill="#f0cf7a"/>');
      }
    } else if (formato === 'oval') {
      g.push('<ellipse cx="500" cy="320" rx="470" ry="296" ' + ouro + ' stroke-width="1.8"/>');
      g.push('<ellipse cx="500" cy="320" rx="452" ry="282" ' + ouro + ' stroke-width="0.7" stroke-dasharray="2 8"/>');
      [[500, 24], [500, 616], [30, 320], [970, 320]].forEach(function (p) { g.push(estrela(p[0], p[1], 10)); });
    } else {
      g.push('<rect x="16" y="16" width="968" height="608" rx="6" ' + ouro + ' stroke-width="1.6"/>');
      g.push('<rect x="28" y="28" width="944" height="584" rx="4" ' + ouro + ' stroke-width="0.6" stroke-dasharray="2 8"/>');
    }
    // símbolos dos cantos: sol, lua, estrela e olho
    g.push(sol(58, 58, 18));
    g.push('<path d="M942,40 a18,18 0 1,0 0,36 a14,14 0 1,1 0,-36 z" fill="#f0cf7a" opacity="0.9"/>');
    g.push(estrela(58, 582, 16));
    g.push('<path d="M922,582 q20,-16 40,0 q-20,16 -40,0 z" ' + ouro + ' stroke-width="1.5"/><circle cx="942" cy="582" r="5" fill="#f0cf7a"/>');
    (legendas || []).forEach(function (l) {
      var largura = l.texto.length * 11 + 40;
      g.push('<line x1="' + (l.x - largura / 2 - 70) + '" y1="' + (l.y - 5) + '" x2="' + (l.x - largura / 2) + '" y2="' + (l.y - 5) + '" ' + ouro + ' stroke-width="0.8"/>');
      g.push('<line x1="' + (l.x + largura / 2) + '" y1="' + (l.y - 5) + '" x2="' + (l.x + largura / 2 + 70) + '" y2="' + (l.y - 5) + '" ' + ouro + ' stroke-width="0.8"/>');
      g.push('<text class="legenda-mesa" x="' + l.x + '" y="' + l.y + '" text-anchor="middle" fill="#f0cf7a" font-family="Marcellus, serif" font-size="17" letter-spacing="3">' + esc(l.texto) + '</text>');
    });
    $('ornamentos').innerHTML = g.join('');
  }
  function estrela(cx, cy, r) {
    var p = [];
    for (var i = 0; i < 8; i += 1) {
      var a = (i * Math.PI) / 4 - Math.PI / 2;
      var rr = i % 2 === 0 ? r : r * 0.38;
      p.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1));
    }
    return '<polygon points="' + p.join(' ') + '" fill="#f0cf7a"/>';
  }
  function sol(cx, cy, r) {
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r * 0.45 + '" fill="#f0cf7a"/>';
    for (var i = 0; i < 12; i += 1) {
      var a = (i * Math.PI) / 6;
      s += '<line x1="' + (cx + r * 0.6 * Math.cos(a)) + '" y1="' + (cy + r * 0.6 * Math.sin(a)) + '" x2="' + (cx + r * Math.cos(a)) + '" y2="' + (cy + r * Math.sin(a)) + '" stroke="#f0cf7a" stroke-width="1.6"/>';
    }
    return s;
  }

  // ------------------------------------------------------------------ cartas e baralho no plano
  function tamanhoCarta() {
    var w = estado.mesa ? estado.mesa.larguraCarta : 120;
    w = Math.max(w, 72);
    return { w: w, h: w * PROP };
  }
  function transformar(x, y, rot, w, h) {
    return 'translate(' + (x - w / 2) + 'px,' + (y - h / 2) + 'px) rotate(' + rot + 'deg)';
  }
  function pontoBaralho(onde) {
    if (onde === 'centro') return { x: 500, y: 320 };
    return estado.cenario ? estado.cenario.baralho : { x: -92, y: 500 };
  }
  function posicionarBaralho(onde, instantaneo) {
    var el = $('baralho');
    var t = tamanhoCarta();
    if (onde !== 'centro') { t = { w: Math.min(t.w, 100), h: Math.min(t.w, 100) * PROP }; }
    var p = pontoBaralho(onde);
    estado.baralhoNoCentro = onde === 'centro';
    el.style.width = t.w + 'px';
    el.style.height = t.h + 'px';
    var alvo = transformar(p.x, p.y, onde === 'centro' ? 0 : -8, t.w, t.h);
    if (instantaneo || !el.style.transform) { el.style.transform = alvo; return Promise.resolve(); }
    var anim = el.animate([{ transform: el.style.transform }, { transform: alvo }], { duration: D(700), easing: 'cubic-bezier(.3,.7,.2,1)' });
    el.style.transform = alvo;
    return anim.finished.catch(function () {});
  }

  function criarCarta(c, revelada) {
    var t = { w: estado.tiragem.mesa.larguraCarta, h: estado.tiragem.mesa.larguraCarta * PROP };
    var el = document.createElement('div');
    el.className = 'carta' + (c.invertida ? ' invertida' : '') + (revelada ? ' revelada' : '');
    el.dataset.posicao = c.posicaoId;
    el.style.width = t.w + 'px';
    el.style.height = t.h + 'px';
    el.style.transform = transformar(c.x, c.y, c.rot, t.w, t.h);
    el.tabIndex = -1;
    el.innerHTML = '<div class="giro"><div class="face verso"><img src="verso.svg" alt="" draggable="false"></div>' +
      '<div class="face frente"><img src="' + esc(c.imagem) + '" alt="" draggable="false"></div></div>';
    if (revelada) rotularCarta(el, c);
    el.addEventListener('click', function () { aoClicarCarta(c, el); });
    el.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); aoClicarCarta(c, el); } });
    return el;
  }
  function rotularCarta(el, c) {
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
    el.setAttribute('aria-label', c.rotulo + ': ' + c.nome + (c.invertida ? ', invertida' : '') + '. Ampliar.');
  }
  function cartaPorPosicao(id) {
    return estado.tiragem.cartas.filter(function (c) { return c.posicaoId === id; })[0];
  }
  function elCarta(id) { return document.querySelector('.carta[data-posicao="' + id + '"]'); }

  function aoClicarCarta(c, el) {
    if (estado.reveladas.has(c.posicaoId)) { abrirCarta(c); return; }
    if (estado.proxima === c.posicaoId && typeof estado.aoRevelar === 'function') estado.aoRevelar();
    else el.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.4)' }, { filter: 'brightness(1)' }], { duration: 400 });
  }

  function renderizarMesaCompleta() {
    var caixa = $('cartas');
    caixa.innerHTML = '';
    var ordem = estado.tiragem.cartas.slice().sort(function (a, b) { return a.camada - b.camada; });
    ordem.forEach(function (c) {
      estado.reveladas.add(c.posicaoId);
      caixa.appendChild(criarCarta(c, true));
    });
    atualizarContador();
  }

  function atualizarContador(naMesa) {
    var t = estado.tiragem;
    if (!t) { $('contador').textContent = ''; return; }
    var n = naMesa == null ? t.cartas.length : naMesa;
    $('contador').textContent = 'Cartas na mesa: ' + n + ' · No baralho: ' + (78 - n);
  }

  // ------------------------------------------------------------------ fala da Astrogilda
  function falar(html, botoes) {
    $('fala').classList.remove('oculto');
    $('falaTexto').innerHTML = html;
    var acoes = $('falaAcoes');
    acoes.innerHTML = '';
    (botoes || []).forEach(function (b) {
      var bt = document.createElement('button');
      bt.type = 'button';
      bt.className = b.classe || 'btn-ouro';
      bt.textContent = b.rotulo;
      bt.addEventListener('click', b.acao);
      acoes.appendChild(bt);
    });
    if (estado.alturaFala !== $('fala').offsetHeight) { estado.alturaFala = $('fala').offsetHeight; ajustarPalco(); }
    var primeiro = acoes.querySelector('button');
    if (primeiro) primeiro.focus({ preventScroll: true });
  }
  function aguardar(html, rotulo, extras) {
    return new Promise(function (resolve) {
      falar(html, [{ rotulo: rotulo, acao: function () { resolve(); } }].concat(extras || []));
    });
  }

  // ------------------------------------------------------------------ animações do ritual
  function cartasTemporarias(n) {
    var t = tamanhoCarta();
    var lista = [];
    for (var i = 0; i < n; i += 1) {
      var el = document.createElement('div');
      el.className = 'carta-temp';
      el.style.width = t.w + 'px';
      el.style.height = t.h + 'px';
      el.style.transform = transformar(500 - i * 0.7, 320 - i * 0.7, 0, t.w, t.h);
      $('cartas').appendChild(el);
      lista.push(el);
    }
    return lista;
  }

  function animarEmbaralhamento() {
    var t = tamanhoCarta();
    $('baralho').classList.add('oculto');
    var temp = cartasTemporarias(14);
    var rodadas = reduzido ? 1 : 3;
    var cadeia = Promise.resolve();
    for (var r = 0; r < rodadas; r += 1) {
      cadeia = cadeia.then(function () {
        var anims = temp.map(function (el, i) {
          var lado = i % 2 === 0 ? -1 : 1;
          var base = transformar(500 - i * 0.7, 320 - i * 0.7, 0, t.w, t.h);
          var fora = transformar(500 + lado * (t.w * 0.75 + (i % 3) * 4), 320 - i * 0.7 + lado * 6, lado * 7, t.w, t.h);
          return el.animate([{ transform: base }, { transform: fora, offset: 0.45 }, { transform: base }],
            { duration: D(900), delay: D(i * 28), easing: 'cubic-bezier(.4,0,.2,1)' }).finished;
        });
        return Promise.all(anims);
      });
    }
    return cadeia.then(function () {
      temp.forEach(function (el) { el.remove(); });
      $('baralho').classList.remove('oculto');
    });
  }

  function escolherCorte() {
    var t = tamanhoCarta();
    $('baralho').classList.add('oculto');
    var xs = [500 - t.w * 1.6, 500, 500 + t.w * 1.6];
    var montes = xs.map(function (x, i) {
      var el = document.createElement('div');
      el.className = 'monte';
      el.style.width = t.w + 'px';
      el.style.height = t.h + 'px';
      el.style.transform = transformar(500, 320, 0, t.w, t.h);
      el.setAttribute('role', 'button');
      el.tabIndex = 0;
      el.setAttribute('aria-label', 'Monte ' + (i + 1));
      $('cartas').appendChild(el);
      el.animate([{ transform: el.style.transform }, { transform: transformar(x, 320, (i - 1) * 3, t.w, t.h) }],
        { duration: D(650), delay: D(i * 120), easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' });
      el.style.transform = transformar(x, 320, (i - 1) * 3, t.w, t.h);
      return el;
    });
    return new Promise(function (resolve) {
      var escolher = function (i) {
        montes.forEach(function (m) { m.style.pointerEvents = 'none'; });
        resolve({ monte: i, montes: montes, xs: xs });
      };
      montes.forEach(function (m, i) {
        m.addEventListener('click', function () { escolher(i); });
        m.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); escolher(i); } });
      });
      falar('Toque no monte que chamar você. <em>É o seu corte.</em>', [
        { rotulo: 'Monte 1', classe: 'btn-linha', acao: function () { escolher(0); } },
        { rotulo: 'Monte 2', classe: 'btn-linha', acao: function () { escolher(1); } },
        { rotulo: 'Monte 3', classe: 'btn-linha', acao: function () { escolher(2); } },
      ]);
    });
  }

  function juntarMontes(escolha) {
    var t = tamanhoCarta();
    var ordem = [escolha.monte].concat([0, 1, 2].filter(function (i) { return i !== escolha.monte; }));
    var sobe = escolha.montes[escolha.monte];
    return sobe.animate([{ transform: sobe.style.transform }, { transform: transformar(escolha.xs[escolha.monte], 296, 0, t.w, t.h) }],
      { duration: D(380), fill: 'forwards' }).finished.then(function () {
      var anims = ordem.slice().reverse().map(function (i, k) {
        var m = escolha.montes[i];
        $('cartas').appendChild(m); // o escolhido termina por cima
        return m.animate([{ transform: i === escolha.monte ? transformar(escolha.xs[i], 296, 0, t.w, t.h) : m.style.transform },
          { transform: transformar(500, 320, 0, t.w, t.h) }], { duration: D(600), delay: D(k * 150), fill: 'forwards', easing: 'cubic-bezier(.3,.7,.2,1)' }).finished;
      });
      return Promise.all(anims);
    }).then(function () {
      escolha.montes.forEach(function (m) { m.remove(); });
      $('baralho').classList.remove('oculto');
    });
  }

  function distribuir() {
    var tir = estado.tiragem;
    var w = tir.mesa.larguraCarta;
    var h = w * PROP;
    var origem = pontoBaralho('centro');
    var seq = tir.cartas.slice().sort(function (a, b) { return a.ordemDistribuicao - b.ordemDistribuicao; });
    var cadeia = Promise.resolve();
    seq.forEach(function (c, k) {
      cadeia = cadeia.then(function () {
        var el = criarCarta(c, false);
        var destino = el.style.transform;
        el.style.transform = transformar(origem.x, origem.y, 0, w, h);
        $('cartas').appendChild(el);
        atualizarContador(k + 1);
        var anim = el.animate([{ transform: transformar(origem.x, origem.y, 0, w, h) }, { transform: destino }],
          { duration: D(620), easing: 'cubic-bezier(.25,.8,.25,1)' });
        el.style.transform = destino;
        return esperar(seq.length > 8 ? 170 : 260).then(function () { return k === seq.length - 1 ? anim.finished : null; });
      });
    });
    return cadeia;
  }

  function revelarUma(c) {
    var el = elCarta(c.posicaoId);
    el.classList.remove('proxima');
    el.classList.add('revelada');
    estado.reveladas.add(c.posicaoId);
    rotularCarta(el, c);
    return esperar(950);
  }

  function rodadaDeRevelacao() {
    var ordem = estado.tiragem.cartas.slice().sort(function (a, b) { return a.ordemRevelacao - b.ordemRevelacao; });
    var total = ordem.length;
    var i = 0;
    return new Promise(function (resolve) {
      function proxima() {
        if (i >= total) { estado.proxima = null; estado.aoRevelar = null; resolve(); return; }
        var c = ordem[i];
        estado.proxima = c.posicaoId;
        var el = elCarta(c.posicaoId);
        el.classList.add('proxima');
        el.setAttribute('role', 'button');
        el.tabIndex = 0;
        el.setAttribute('aria-label', 'Revelar a carta da posição ' + c.rotulo);
        var revelar = function () {
          estado.aoRevelar = null;
          revelarUma(c).then(function () {
            falar('<em>' + esc(c.rotulo) + '</em> — ' + esc(c.nome) + (c.invertida ? ' <em>(invertida)</em>' : ''), []);
            i += 1;
            return esperar(total > 8 ? 500 : 900);
          }).then(proxima);
        };
        estado.aoRevelar = revelar;
        falar((i + 1) + ' de ' + total + ' · <em>' + esc(c.rotulo) + '</em><br>' + esc(c.pergunta), [
          { rotulo: 'Revelar esta carta', acao: revelar },
          { rotulo: 'Revelar todas', classe: 'btn-linha', acao: function () { revelarTodas(ordem.slice(i)).then(function () { i = total; proxima(); }); } },
        ]);
      }
      proxima();
    });
  }

  function revelarTodas(restantes) {
    estado.aoRevelar = null;
    return restantes.reduce(function (p, c) {
      return p.then(function () {
        var el = elCarta(c.posicaoId);
        el.classList.remove('proxima');
        el.classList.add('revelada');
        estado.reveladas.add(c.posicaoId);
        rotularCarta(el, c);
        return esperar(180);
      });
    }, Promise.resolve()).then(function () { return esperar(800); });
  }

  // ------------------------------------------------------------------ identificação
  function mascararData(ev) {
    var d = ev.target.value.replace(/\D/g, '').slice(0, 8);
    var out = d.slice(0, 2);
    if (d.length > 2) out += '/' + d.slice(2, 4);
    if (d.length > 4) out += '/' + d.slice(4);
    ev.target.value = out;
  }

  function pedirIdentificacao(soDados) {
    return new Promise(function (resolve) {
      var modal = $('modalIdentificacao');
      var sel = $('campoMesa');
      var fixa = params.get('mesa');
      sel.innerHTML = (estado.mesas || []).filter(function (m) { return m.disponivel !== false || m.id === fixa; }).map(function (m) {
        return '<option value="' + esc(m.id) + '">' + esc(m.rotulo) + ' — ' + m.quantidade + (m.quantidade > 1 ? ' cartas' : ' carta') + '</option>';
      }).join('');
      if (soDados) $('rotuloMesa').classList.add('oculto');
      if (fixa && (estado.mesas || []).some(function (m) { return m.id === fixa; })) { sel.value = fixa; $('rotuloMesa').classList.add('oculto'); }
      var salvo = ler('astrogilda.consulente');
      if (salvo) { $('campoNome').value = salvo.nome; $('campoData').value = salvo.dataNascimento; }
      modal.classList.remove('oculto');
      $('campoNome').focus();
      $('campoData').addEventListener('input', mascararData);
      $('formIdentificacao').onsubmit = function (ev) {
        ev.preventDefault();
        var dados = { nome: $('campoNome').value.trim(), dataNascimento: $('campoData').value.trim() };
        var botao = ev.target.querySelector('button[type=submit]');
        botao.disabled = true;
        $('errosId').innerHTML = '';
        post('/api/numerologia/validar', dados).catch(function (e) {
          if (e.status === 404) { // rota do Módulo 01 não instalada: validação mínima local
            if (dados.nome.split(/\s+/).length < 2 || !/^\d{2}\/\d{2}\/\d{4}$/.test(dados.dataNascimento)) {
              throw new Error('Informe nome completo e data no formato DD/MM/AAAA.');
            }
            return { ok: true };
          }
          throw e;
        }).then(function () {
          estado.consulente = dados;
          guardar('astrogilda.consulente', dados);
          modal.classList.add('oculto');
          $('btnIdentificacao').disabled = false;
          resolve(sel.value);
        }).catch(function (e) {
          var erros = (e.dados && e.dados.erros) || [{ mensagem: e.message }];
          $('errosId').innerHTML = erros.map(function (x) { return '<li>' + esc(x.mensagem) + '</li>'; }).join('');
        }).then(function () { botao.disabled = false; });
      };
    });
  }

  // ------------------------------------------------------------------ painéis
  function abrirPainel() {
    if (!estado.interpretacao) return;
    $('painelLeitura').classList.remove('oculto');
    $('fala').classList.add('oculto');
    estado.painelAberto = true;
    $('btnLeitura').classList.add('ativo');
    $('btnMesa').classList.remove('ativo');
    ajustarPalco();
  }
  function voltarMesa() {
    $('painelLeitura').classList.add('oculto');
    ['modalCarta', 'modalPerfil'].forEach(function (id) { $(id).classList.add('oculto'); });
    estado.painelAberto = false;
    $('btnLeitura').classList.remove('ativo');
    $('btnMesa').classList.add('ativo');
    if (estado.interpretacao) {
      falar('Toque em uma carta para ampliá-la.', [{ rotulo: 'Ver minha leitura', acao: abrirPainel }]);
    }
    ajustarPalco();
  }

  function renderizarLeitura() {
    var it = estado.interpretacao;
    var secoes = (it.secoes || ['narrativa', 'leituras', 'combinacoes', 'numerologia', 'sintese', 'conselho']).slice();
    if (it.formato === 'portal-ano-novo' && secoes.indexOf('ritual') < 0) secoes.splice(Math.max(secoes.indexOf('palavra'), 0), 0, 'ritual', 'cores');
    var nomeComOri = function (c) { return esc(c.nome) + (c.invertida ? ' · invertida' : ''); };
    var paragrafo = function (t) { return '<p>' + esc(t) + '</p>'; };
    var blocos = {
      // ----- Portal de Ano Novo (Módulo 04)
      abertura: function () {
        return '<section class="bloco-sintese bloco-abertura"><p class="sobretitulo">' + esc(it.modalidade) + ' · ' + esc(it.periodo) + '</p>' + paragrafo(it.abertura) + '</section>';
      },
      mesa: function () {
        var cartas = estado.tiragem.cartas.slice().sort(function (a, b) { return a.ordemRevelacao - b.ordemRevelacao; });
        return '<h3 class="titulo-secao">Sua mesa</h3><ol class="lista-mesa">' + cartas.map(function (c) {
          return '<li><span>' + esc(c.rotulo) + '</span> <button type="button" data-ampliar="' + esc(c.posicaoId) + '">' + nomeComOri(c) + '</button></li>';
        }).join('') + '</ol><p><button type="button" class="btn-linha btn-pequeno" data-voltar-mesa>Ver a mesa completa</button></p>';
      },
      transicao: function () {
        var d = it.numerologiaDados || {};
        var tr = it.transicao;
        return '<h3 class="titulo-secao">Sua transição numerológica</h3>' +
          '<div class="transicao-anos"><div><span>' + esc(tr.anoQueEncerra) + '</span><strong>' + esc(tr.anoPessoalQueSeEncerra) + '</strong><em>ano pessoal que se encerra</em></div>' +
          '<div class="seta">→</div><div><span>' + esc(tr.anoNovo) + '</span><strong>' + esc(tr.novoAnoPessoal) + '</strong><em>novo ano pessoal</em></div></div>' +
          '<dl class="numeros-portal">' +
          '<dt>Caminho de vida</dt><dd>' + esc(d.caminhoDeVida) + '</dd><dt>Expressão</dt><dd>' + esc(d.expressao) + '</dd>' +
          '<dt>Alma</dt><dd>' + esc(d.alma) + '</dd><dt>Desafio atual</dt><dd>' + esc(d.desafioAtual) + '</dd>' +
          '<dt>Arcano de ' + esc(tr.anoNovo) + '</dt><dd>' + esc(d.arcanoAnual) + '</dd><dt>Ano universal</dt><dd>' + esc(d.anoUniversal) + '</dd></dl>' +
          '<section class="bloco-leitura">' + paragrafo(tr.texto) + '</section>';
      },
      respostas: function () {
        return '<h3 class="titulo-secao">As seis respostas</h3>' + it.leituras.map(function (l, i) {
          return '<section class="bloco-leitura bloco-pergunta"><p class="sobretitulo">' + (i + 1) + ' · ' + esc(l.rotulo) + '</p><h3>' + esc(l.pergunta) + '</h3>' +
            '<p class="carta-nome"><button type="button" data-ampliar="' + esc(l.posicaoId) + '">' + nomeComOri(l) + '</button>' +
            (l.invertida && l.modoInvertida ? ' <span class="tipo-relacao">' + esc(l.modoInvertida) + '</span>' : '') + '</p>' + paragrafo(l.texto) + '</section>';
        }).join('');
      },
      alquimia: function () {
        var a = it.alquimia;
        return '<h3 class="titulo-secao">A alquimia da virada</h3>' +
          '<section class="bloco-leitura"><h3>O ciclo que se encerra</h3>' + paragrafo(a.cicloAnterior) + '</section>' +
          '<section class="bloco-leitura"><h3>O ciclo que se abre</h3>' + paragrafo(a.novoCiclo) + '</section>' +
          a.pares.map(function (p) {
            return '<section class="bloco-leitura"><h3>' + esc(p.rotulo || '') + ' <span class="tipo-relacao">' + esc(p.cartas.join(' + ')) + '</span></h3>' + paragrafo(p.texto) + '</section>';
          }).join('') +
          '<section class="bloco-sintese"><h3>A virada</h3>' + paragrafo(a.virada) + '</section>';
      },
      resumo: function () {
        var r = it.resumo;
        var itens = [['O que levar', r.levar], ['O que agradecer', r.agradecer], ['O que deixar para trás', r.deixarParaTras],
          ['Oportunidades a observar', r.oportunidades], ['Onde focar', r.foco], ['Conselho a seguir', r.conselho]];
        return '<h3 class="titulo-secao">Resumo da consulta</h3><dl class="resumo-portal">' + itens.map(function (x) {
          return '<dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd>';
        }).join('') + '</dl>';
      },
      ritual: function () {
        var b = estado.banhos;
        if (!b) {
          return '<section class="bloco-sintese"><h3>Seu ritual personalizado da virada</h3><p>A Astrogilda escolhe dois banhos de ervas para você, um de limpeza e renovação e outro de prosperidade e abertura de caminhos, a partir das suas cartas e dos seus números.</p>' +
            '<p><button type="button" class="btn-ouro btn-pequeno" data-preparar-banhos>Preparar meus banhos</button></p></section>';
        }
        return '<h3 class="titulo-secao">Seu ritual personalizado da virada</h3>' + [b.limpeza, b.prosperidade].map(function (x, i) {
          return '<section class="bloco-leitura bloco-banho"><p class="sobretitulo">' + (i === 0 ? 'Banho de limpeza e renovação' : 'Banho de prosperidade e abertura de caminhos') + '</p>' +
            '<h3>' + esc(x.titulo) + '</h3><p>' + esc(x.justificativa) + '</p>' +
            '<h4>Ingredientes</h4><ul>' + x.ingredientes.map(function (g) { return '<li><strong>' + esc(g.nome) + '</strong> — ' + esc(g.quantidade) + '<br><span class="sub">' + esc(g.significado) + (g.substituicoes && g.substituicoes.length ? ' Pode substituir por: ' + esc(g.substituicoes.join(' ou ')) + '.' : '') + '</span></li>'; }).join('') + '</ul>' +
            '<p class="sub">Água: ' + esc(x.agua) + '</p>' +
            '<h4>Modo de preparo</h4><ol>' + x.preparo.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>' +
            '<h4>Modo de utilização</h4><ol>' + x.uso.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>' +
            '<h4>Momento sugerido</h4><p>' + esc(x.momento) + '</p>' +
            '<h4>Mentalização</h4><p class="afirmacao">“' + esc(x.mentalizacao) + '”</p>' +
            '<h4>Cuidados e contraindicações</h4><ul class="cuidados">' + x.cuidados.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></section>';
        }).join('') + (b.provisorio ? '<p class="nota-responsabilidade">Modo de teste: há receitas ainda em revisão.</p>' : '');
      },
      cores: function () {
        var c = estado.cores;
        if (!c) {
          return '<section class="bloco-sintese"><h3>Suas cores de sorte</h3><p>A Astrogilda cruza as suas cartas, os seus números e o calendário chinês para escolher as cores da sua virada e do seu ano.</p>' +
            '<p><button type="button" class="btn-ouro btn-pequeno" data-preparar-cores>Descobrir minhas cores</button></p></section>';
        }
        var ficha = function (x, rotulo) {
          return '<section class="bloco-leitura bloco-cor"><div class="cor-cabeca"><span class="amostra" style="background:' + esc(x.hex) + '"></span><div><p class="sobretitulo">' + esc(rotulo) + '</p>' +
            '<h3>' + esc(x.nome) + ' <span class="tipo-relacao">' + esc(x.elementoNome) + '</span></h3><p class="sub">' + esc(x.tonalidade) + ' · ' + esc(x.hex) + ' · ' + esc(x.finalidadeNome) + '</p></div></div>' +
            '<h4>Por que esta cor foi escolhida para você</h4><p>' + esc(x.justificativa) + '</p>' +
            '<h4>O que ela representa</h4><p>' + esc(x.representa) + '</p>' +
            '<h4>Quando usar</h4><p>' + esc(x.quando) + '</p>' +
            '<h4>Como usar</h4><p>' + esc(x.usos.join(' · ')) + '</p>' +
            '<h4>' + (x.classificacao === 'principal' ? 'Por que é a principal' : 'Por que é complementar') + '</h4><p>' + esc(x.papel) + '</p></section>';
        };
        return '<h3 class="titulo-secao">Suas cores de sorte</h3>' +
          (c.calendario ? '<p class="sub">' + esc(c.calendario.nota) + '</p>' : '') +
          '<p class="sobretitulo">Para a passagem do ano</p>' + ficha(c.passagem.principal, 'Cor principal da virada') +
          c.passagem.complementares.map(function (x) { return ficha(x, 'Complementar da virada'); }).join('') +
          '<p>' + esc(c.passagem.complementam) + '</p>' +
          '<p class="sobretitulo">Para todo o ano</p><div class="paleta">' + c.paleta.map(function (x) { return '<span title="' + esc(x.nome) + '" style="background:' + esc(x.hex) + '"></span>'; }).join('') + '</div>' +
          c.paleta.map(function (x, i) { return ficha(x, i === 0 ? 'Cor predominante do ano' : 'Complementar do ano'); }).join('') +
          (c.combinacoes.length ? '<h4>Combinações por finalidade</h4><ul>' + c.combinacoes.map(function (cb) { return '<li><strong>' + esc(cb.finalidade) + ':</strong> ' + esc(cb.explicacao) + '</li>'; }).join('') + '</ul>' : '') +
          '<p class="nota-responsabilidade">' + esc(c.metodologia) + '</p>';
      },
      palavra: function () {
        return '<section class="bloco-palavra"><p class="sobretitulo">Sua palavra para ' + esc(it.transicao.anoNovo) + '</p><p class="palavra-ano">' + esc(it.palavraDoAno.palavra) + '</p>' + paragrafo(it.palavraDoAno.justificativa) + '</section>' +
          (it.afirmacao ? '<section class="bloco-palavra"><p class="sobretitulo">Sua afirmação</p><p class="afirmacao">“' + esc(it.afirmacao) + '”</p></section>' : '');
      },
      mensagem: function () {
        if (it.conselhoFinal) return '<section class="bloco-sintese"><h3>Conselho final da Astrogilda</h3>' + paragrafo(it.conselhoFinal) + '<p class="assinatura">Com carinho, Astrogilda.</p></section>';
        return '<section class="bloco-sintese"><h3>Mensagem final da Astrogilda</h3>' + paragrafo(it.mensagemFinal) + '</section>';
      },
      // ----- consultas comuns
      narrativa: function () {
        return it.narrativaCentral ? '<section class="bloco-sintese bloco-abertura"><h3>O fio da sua consulta</h3><p>' + esc(it.narrativaCentral) + '</p></section>' : '';
      },
      leituras: function () {
        return '<h3 class="titulo-secao">Carta a carta</h3>' + it.leituras.map(function (l) {
          return '<section class="bloco-leitura"><h3>' + esc(l.rotulo) + '</h3>' +
            '<p class="carta-nome"><button type="button" data-ampliar="' + esc(l.posicaoId) + '">' + nomeComOri(l) + '</button></p>' +
            '<p>' + esc(l.texto) + '</p></section>';
        }).join('');
      },
      trimestres: function () {
        if (!it.agrupamentos) return '';
        return '<h3 class="titulo-secao">Os trimestres</h3>' + it.agrupamentos.map(function (g) {
          return '<section class="bloco-leitura"><h3>' + esc(g.rotulo) + '</h3><p>' + esc(g.texto) + '</p></section>';
        }).join('');
      },
      combinacoes: function () {
        if (!it.combinacoes || !it.combinacoes.length) return '';
        return '<h3 class="titulo-secao">A alquimia das cartas</h3>' + it.combinacoes.map(function (c) {
          return '<section class="bloco-leitura"><h3>' + esc(c.cartas.join(' + ')) + (c.rotuloTipo ? ' <span class="tipo-relacao">' + esc(c.rotuloTipo) + '</span>' : '') + '</h3><p>' + esc(c.texto) + '</p></section>';
        }).join('');
      },
      numerologia: function () {
        return it.numerologia ? '<section class="bloco-leitura"><h3 class="titulo-secao">Seus números e a mesa</h3><p>' + esc(it.numerologia) + '</p></section>' : '';
      },
      sintese: function () {
        return '<section class="bloco-sintese"><h3>O que a mesa diz no conjunto</h3><p>' + esc(it.sintese) + '</p></section>';
      },
      conselho: function () {
        return '<section class="bloco-sintese"><h3>Conselho da Astrogilda</h3><p>' + esc(it.conselho) + '</p></section>';
      },
    };
    var html = secoes.map(function (s) { return blocos[s] ? blocos[s]() : ''; }).join('');
    if (it.responsabilidade) html += '<p class="nota-responsabilidade">' + esc(it.responsabilidade) + '</p>';
    var ehPortal = it.formato === 'portal-ano-novo';
    html += '<div class="acoes-painel">' +
      (ehPortal ? '<button type="button" class="btn-ouro" data-relatorio="a4" data-acao="ver">Ver meu relatório completo</button>' +
        '<button type="button" class="btn-linha" data-relatorio="a4" data-acao="baixar">Baixar relatório em PDF</button>' +
        '<button type="button" class="btn-linha" data-relatorio="a4" data-acao="imprimir">Imprimir relatório</button>' +
        '<button type="button" class="btn-linha" data-relatorio="termico" data-acao="baixar">Recibo para impressora térmica</button>' : '') +
      '<button type="button" class="' + (ehPortal ? 'btn-linha' : 'btn-ouro') + '" id="btnBaixarImagem">Baixar imagem da mesa</button>' +
      '<button type="button" class="btn-linha" id="btnGuardarLink">Guardar o link desta consulta</button>' +
      '<button type="button" class="btn-linha" id="btnVoltarMesa">Voltar à mesa completa</button></div>' +
      '<p id="avisoAcoes" class="sub" aria-live="polite"></p>';
    $('leituraConteudo').innerHTML = html;
    $('leituraConteudo').querySelectorAll('[data-voltar-mesa]').forEach(function (b) { b.addEventListener('click', voltarMesa); });
    $('leituraConteudo').querySelectorAll('[data-preparar-banhos]').forEach(function (b) { b.addEventListener('click', function () { prepararBanhos(); }); });
    $('leituraConteudo').querySelectorAll('[data-preparar-cores]').forEach(function (b) { b.addEventListener('click', function () { b.disabled = true; prepararCores().catch(function (e) { b.disabled = false; $('avisoAcoes').textContent = e.message; }); }); });
    $('leituraConteudo').querySelectorAll('[data-relatorio]').forEach(function (b) {
      b.addEventListener('click', function () { gerarRelatorio(b.dataset.relatorio, b, b.dataset.acao); });
    });
    $('btnGuardarLink').addEventListener('click', guardarLink);
    $('leituraConteudo').querySelectorAll('[data-ampliar]').forEach(function (b) {
      b.addEventListener('click', function () { abrirCarta(cartaPorPosicao(b.dataset.ampliar)); });
    });
    $('btnBaixarImagem').addEventListener('click', baixarImagem);
    $('btnVoltarMesa').addEventListener('click', voltarMesa);
  }

  // ------------------------------------------------------------------ banhos (Módulo 06)
  function carregarBanhos() {
    if (!estado.tiragem || !estado.interpretacao || estado.interpretacao.formato !== 'portal-ano-novo') return Promise.resolve(null);
    return api('/api/tarot/tiragens/' + encodeURIComponent(estado.tiragem.id) + '/banhos').then(function (j) {
      estado.banhos = j.banhos; return j.banhos;
    }).catch(function () { return null; });
  }

  /** Pergunta as restrições (que não são guardadas) e prepara os banhos. Resolve com os banhos. */
  function prepararBanhos() {
    return new Promise(function (resolve, reject) {
      var obterDados = estado.consulente ? Promise.resolve(estado.consulente) : pedirIdentificacao(true).then(function () { return estado.consulente; });
      obterDados.then(function (dados) {
        var modal = $('modalBanhos');
        var form = $('formBanhos');
        form.reset();
        $('errosBanhos').innerHTML = '';
        modal.classList.remove('oculto');
        form.onsubmit = function (ev) {
          ev.preventDefault();
          var botao = form.querySelector('button[type=submit]');
          botao.disabled = true;
          var restricoes = {
            alergiaFamilias: Array.prototype.map.call(form.querySelectorAll('input[name=familia]:checked'), function (i) { return i.value; }),
            peleSensivel: form.peleSensivel.checked, gestacaoOuAmamentacao: form.gestacaoOuAmamentacao.checked,
            peleLesionadaOuDermatite: form.peleLesionadaOuDermatite.checked, semContatoComPele: form.semContatoComPele.checked,
          };
          post('/api/tarot/tiragens/' + encodeURIComponent(estado.tiragem.id) + '/banhos', { nome: dados.nome, dataNascimento: dados.dataNascimento, restricoes: restricoes })
            .then(function (j) {
              estado.banhos = j.banhos;
              modal.classList.add('oculto');
              renderizarLeitura();
              resolve(j.banhos);
            })
            .catch(function (e) { $('errosBanhos').innerHTML = '<li>' + esc(e.message) + '</li>'; })
            .then(function () { botao.disabled = false; });
        };
      }).catch(reject);
    });
  }

  // ------------------------------------------------------------------ cores (Módulo 07)
  function carregarCores() {
    if (!estado.tiragem || !estado.interpretacao || estado.interpretacao.formato !== 'portal-ano-novo') return Promise.resolve(null);
    return api('/api/tarot/tiragens/' + encodeURIComponent(estado.tiragem.id) + '/cores').then(function (j) { estado.cores = j.cores; return j.cores; }).catch(function () { return null; });
  }
  function prepararCores() {
    var obterDados = estado.consulente ? Promise.resolve(estado.consulente) : pedirIdentificacao(true).then(function () { return estado.consulente; });
    return obterDados.then(function (dados) {
      return post('/api/tarot/tiragens/' + encodeURIComponent(estado.tiragem.id) + '/cores', { nome: dados.nome, dataNascimento: dados.dataNascimento });
    }).then(function (j) { estado.cores = j.cores; renderizarLeitura(); return j.cores; });
  }

  function linkDaConsulta() {
    return location.origin + location.pathname + '?tiragem=' + encodeURIComponent(estado.tiragem.id);
  }
  function guardarLink() {
    var url = linkDaConsulta();
    var ok = function () { $('avisoAcoes').textContent = 'Link copiado. Ao abrir de novo, a mesa e a leitura aparecem exatamente como agora.'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function () { $('avisoAcoes').textContent = url; });
    else $('avisoAcoes').textContent = url;
  }

  /**
   * O nome completo e a data não ficam no servidor: são enviados de novo só para montar ou abrir o PDF.
   * acao: 'ver' (abre em nova aba), 'baixar' ou 'imprimir'.
   */
  function gerarRelatorio(formato, botao, acao) {
    var janela = acao === 'ver' ? window.open('', '_blank') : null; // abre já no clique (evita bloqueio de pop-up)
    if (janela) janela.document.write('<p style="font-family:sans-serif;padding:24px">A Astrogilda está preparando o seu relatório…</p>');
    var precisaBanhos = formato !== 'termico' && estado.interpretacao.formato === 'portal-ano-novo' && !estado.banhos;
    var antes = (precisaBanhos ? carregarBanhos().then(function (b) { return b || prepararBanhos(); }) : Promise.resolve())
      .then(function () { return formato !== 'termico' && estado.interpretacao.formato === 'portal-ano-novo' && !estado.cores ? carregarCores().then(function (c) { return c || prepararCores(); }) : null; });
    var obterDados = antes.then(function () { return estado.consulente ? estado.consulente : pedirIdentificacao(true).then(function () { return estado.consulente; }); });
    return obterDados.then(function (dados) {
      botao.disabled = true;
      $('avisoAcoes').textContent = 'Preparando o seu relatório… isso leva alguns segundos.';
      return fetch('/api/tarot/tiragens/' + encodeURIComponent(estado.tiragem.id) + '/relatorio', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: dados.nome, dataNascimento: dados.dataNascimento, formato: formato, baixar: acao === 'baixar' }),
      });
    }).then(function (r) {
      if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { throw new Error(j.erro || (j.erros && j.erros.map(function (e) { return e.mensagem; }).join(' ')) || 'Não foi possível gerar o relatório.'); });
      var tipo = r.headers.get('X-Astrogilda-Relatorio');
      return r.blob().then(function (blob) { return { blob: blob, tipo: tipo }; });
    }).then(function (res) {
      var url = URL.createObjectURL(res.blob);
      if (acao === 'ver' && janela) {
        janela.location.href = url;
      } else if (acao === 'imprimir') {
        var quadro = document.createElement('iframe');
        quadro.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
        quadro.src = url;
        quadro.onload = function () { try { quadro.contentWindow.focus(); quadro.contentWindow.print(); } catch (e) { window.open(url, '_blank'); } };
        document.body.appendChild(quadro);
      } else {
        var a = document.createElement('a');
        a.href = url;
        a.download = formato === 'termico' ? 'astrogilda-portal-80mm.pdf' : 'Meu-Portal-Astrogilda.pdf';
        document.body.appendChild(a); a.click(); a.remove();
      }
      setTimeout(function () { URL.revokeObjectURL(url); }, 120000);
      $('avisoAcoes').textContent = res.tipo === 'provisorio'
        ? 'Relatório provisório (modo de teste): os banhos e as cores ainda não estão instalados.'
        : 'Relatório pronto. Ele fica guardado: você pode baixá-lo de novo em "Minhas consultas".';
    }).catch(function (e) {
      if (janela) janela.close();
      $('avisoAcoes').textContent = e.message;
    }).then(function () { botao.disabled = false; });
  }

  function abrirPerfil() {
    var p = estado.identificacao;
    var c = estado.consulente;
    var html;
    if (p) {
      html = '<dl class="perfil-lista">' +
        '<dt>Nome</dt><dd>' + esc(p.nome) + '</dd>' +
        '<dt>Nascimento</dt><dd>' + esc(p.dataNascimento) + '</dd>' +
        '<dt>Caminho de vida</dt><dd>' + esc(p.caminhoDeVida) + '</dd>' +
        '<dt>Ano pessoal ' + esc(p.anoPessoal.ano) + '</dt><dd>' + esc(p.anoPessoal.valor) + '</dd>' +
        '<dt>Arcano de nascimento</dt><dd>' + esc(p.arcanoNascimento) + '</dd>' +
        '<dt>Arcano de ' + esc(p.arcanoAnual.ano) + '</dt><dd>' + esc(p.arcanoAnual.nome) + '</dd></dl>';
    } else if (c) {
      html = '<dl class="perfil-lista"><dt>Nome</dt><dd>' + esc(c.nome) + '</dd><dt>Nascimento</dt><dd>' + esc(c.dataNascimento) + '</dd></dl>' +
        '<p class="sub">Os números aparecem assim que a leitura for preparada.</p>';
    } else {
      html = '<p class="sub">Os dados pessoais não ficam guardados com a mesa. Eles aparecem aqui durante a consulta.</p>';
    }
    if (estado.tiragem) html += '<p class="sub" style="margin-top:16px">Consulta de ' + esc(estado.tiragem.dataConsulta) + ' · ' + esc(estado.tiragem.mesa.rotulo) + '</p>';
    $('perfilConteudo').innerHTML = html;
    $('modalPerfil').classList.remove('oculto');
  }

  function buscarCarta(id) {
    if (estado.cacheCartas[id]) return Promise.resolve(estado.cacheCartas[id]);
    return api('/api/tarot/cartas/' + encodeURIComponent(id)).then(function (j) { estado.cacheCartas[id] = j.carta; return j.carta; });
  }

  function abrirCarta(c) {
    var img = $('imgAmpliada');
    img.src = c.imagem;
    img.alt = c.nome + (c.invertida ? ' (invertida)' : '');
    img.classList.toggle('invertida', c.invertida);
    $('posicaoAmpliada').textContent = c.rotulo;
    $('tituloCarta').textContent = c.nome;
    $('orientacaoAmpliada').textContent = c.invertida ? 'Posição invertida' : 'Posição normal';
    $('fichaAmpliada').innerHTML = '<p class="sub">Carregando…</p>';
    $('modalCarta').classList.remove('oculto');
    buscarCarta(c.cartaId).then(function (carta) {
      var f = carta.ficha;
      var leitura = estado.interpretacao && estado.interpretacao.leituras.filter(function (l) { return l.posicaoId === c.posicaoId; })[0];
      var html = '';
      if (leitura) html += '<h3>Na sua leitura</h3><p>' + esc(leitura.texto) + '</p>';
      html += '<h3>Arquétipo</h3><p>' + esc(f.arquetipo) + '</p>';
      html += '<h3>Simbolismo</h3><p>' + esc(f.simbolismo) + '</p>';
      html += c.invertida
        ? '<h3>Invertida, pode indicar</h3><ul>' + f.invertida.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'
        : '<h3>Significado</h3><p>' + esc(f.normal) + '</p>';
      html += '<h3>Conselho</h3><p>' + esc(f.conselhos) + '</p>';
      $('fichaAmpliada').innerHTML = html;
    }).catch(function () { $('fichaAmpliada').innerHTML = ''; });
  }

  // ------------------------------------------------------------------ imagem da composição final
  function carregarImagem(src) {
    return new Promise(function (resolve, reject) {
      var i = new Image();
      i.onload = function () { resolve(i); };
      i.onerror = reject;
      i.src = src;
    });
  }

  /** Composição vista de cima, fiel ao registro (posições, rotações e orientações). */
  function gerarImagemMesa() {
    var t = estado.tiragem;
    var esc2 = 2;
    var W = 1000 * esc2, Hm = 640 * esc2, rodape = 120;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = Hm + rodape;
    var ctx = cv.getContext('2d');
    var g = ctx.createRadialGradient(W * 0.45, Hm * 0.4, 50, W / 2, Hm / 2, W * 0.7);
    g.addColorStop(0, '#7a2a5a'); g.addColorStop(0.55, '#4e163b'); g.addColorStop(1, '#22071b');
    ctx.fillStyle = '#140910'; ctx.fillRect(0, 0, W, Hm + rodape);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hm);
    ctx.strokeStyle = '#d9b25e'; ctx.lineWidth = 4; ctx.strokeRect(24, 24, W - 48, Hm - 48);
    ctx.lineWidth = 1.5; ctx.setLineDash([4, 14]); ctx.strokeRect(46, 46, W - 92, Hm - 92); ctx.setLineDash([]);
    var w = t.mesa.larguraCarta * esc2, h = w * PROP;
    var ordem = t.cartas.slice().sort(function (a, b) { return a.camada - b.camada; });
    return Promise.all(ordem.map(function (c) { return carregarImagem(c.imagem); })).then(function (imgs) {
      ordem.forEach(function (c, i) {
        ctx.save();
        ctx.translate(c.x * esc2, c.y * esc2);
        ctx.rotate(((c.rot + (c.invertida ? 180 : 0)) * Math.PI) / 180);
        ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetX = c.invertida ? -8 : 8; ctx.shadowOffsetY = c.invertida ? -12 : 12;
        ctx.drawImage(imgs[i], -w / 2, -h / 2, w, h);
        ctx.restore();
      });
      // Números da ordem de revelação: por cima de todas as cartas, dentro da borda de cada uma.
      ordem.forEach(function (c) {
        var r = Math.max(14, w * 0.1);
        var deitada = Math.abs((((c.rot % 180) + 180) % 180) - 90) < 30;
        var bx = c.x * esc2 + (deitada ? h / 2 - r - 6 : 0);
        var by = c.y * esc2 + (deitada ? 0 : h / 2 - r - 6);
        ctx.beginPath();
        ctx.fillStyle = 'rgba(20,9,16,.88)';
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#d9b25e'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#f3d98b'; ctx.font = '600 ' + Math.round(r * 1.1) + 'px Manrope, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(c.ordemRevelacao), bx, by + 1);
      });
      ctx.fillStyle = '#f3d98b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '44px Marcellus, serif';
      ctx.fillText('ASTROGILDA', W / 2, Hm + 46);
      ctx.fillStyle = '#cdbba3'; ctx.font = 'italic 30px "Cormorant Garamond", serif';
      ctx.fillText(t.mesa.rotulo + ' · ' + t.dataConsulta, W / 2, Hm + 90);
      return cv.toDataURL('image/png');
    });
  }

  function enviarImagem() {
    return gerarImagemMesa().then(function (png) {
      estado.png = png;
      return post('/api/tarot/tiragens/' + estado.tiragem.id + '/imagem', { png: png }).catch(function () {});
    }).catch(function () {});
  }

  function baixarImagem() {
    (estado.png ? Promise.resolve(estado.png) : gerarImagemMesa()).then(function (png) {
      var a = document.createElement('a');
      a.href = png;
      a.download = 'astrogilda-mesa-' + estado.tiragem.dataConsulta.replace(/\//g, '-') + '.png';
      document.body.appendChild(a); a.click(); a.remove();
    });
  }

  // ------------------------------------------------------------------ interpretação
  function interpretar() {
    document.getElementById('palco').classList.add('lendo');
    falar('A Astrogilda está lendo a sua mesa… <em>respire com calma.</em>', []);
    var corpo = { tiragemId: estado.tiragem.id };
    if (estado.consulente) { corpo.nome = estado.consulente.nome; corpo.dataNascimento = estado.consulente.dataNascimento; }
    return post('/api/tarot/interpretar', corpo).then(function (j) {
      estado.interpretacao = j.interpretacao;
      estado.identificacao = j.identificacao || null;
      document.getElementById('palco').classList.remove('lendo');
      renderizarLeitura();
      carregarBanhos().then(function (b) { if (b) renderizarLeitura(); });
      carregarCores().then(function (c) { if (c) renderizarLeitura(); else if (estado.consulente) prepararCores().catch(function () {}); });
      $('btnLeitura').disabled = false;
      $('btnMesa').disabled = false;
      enviarImagem();
      abrirPainel();
    }).catch(function (e) {
      document.getElementById('palco').classList.remove('lendo');
      falar(esc(e.message), [{ rotulo: 'Tentar novamente', acao: interpretar }]);
    });
  }

  // ------------------------------------------------------------------ fluxos
  var PREPARACAO = [
    function (n) { return (n ? n + ', ' : '') + 'sente-se com calma. Respire fundo três vezes e pense no que você quer compreender. <em>As cartas falam com quem chega em paz.</em>'; },
    function (n) { return 'Boas-vindas à minha mesa' + (n ? ', ' + n : '') + '. Deixe o dia lá fora por um instante e traga para cá só a sua pergunta. <em>Quando sentir que é a hora, começamos.</em>'; },
    function (n) { return (n ? n + ', a' : 'A') + 's velas estão acesas e o baralho está à sua espera. Mentalize a sua questão com sinceridade. <em>O resto é com as cartas.</em>'; },
  ];

  function ritualCompleto() {
    var mesaId;
    return pedirIdentificacao().then(function (id) {
      mesaId = id;
      return api('/api/tarot/mesas/' + encodeURIComponent(mesaId));
    }).then(function (j) {
      estado.mesa = j.mesa;
      if (j.disponibilidade && j.disponibilidade.disponivel === false) {
        var erro = new Error(j.disponibilidade.motivo || 'Esta consulta não está disponível agora.');
        erro.indisponivel = true;
        throw erro;
      }
      desenharOrnamentos(j.mesa.formato, j.mesa.legendas);
      var texto = PREPARACAO[Math.floor(Math.random() * PREPARACAO.length)](primeiroNome());
      return aguardar(texto, 'Vamos começar');
    }).then(function () {
      $('baralho').classList.remove('oculto');
      posicionarBaralho('lateral', true);
      return posicionarBaralho('centro').then(function () {
        return aguardar('Este é o meu baralho: <em>78 cartas</em>, 22 Arcanos Maiores e 56 Menores. Vou embaralhá-las para você.', 'Embaralhar');
      });
    }).then(function () {
      falar('Embaralhando… <em>concentre-se na sua pergunta.</em>', []);
      return Promise.all([post('/api/tarot/preparar', { mesaId: mesaId, idConsulta: estado.idConsulta }), animarEmbaralhamento()]);
    }).then(function (res) {
      var prep = res[0];
      estado.idConsulta = prep.idConsulta;
      if (prep.status === 'concluida') return reabrir(prep.tiragemId, 'Esta consulta já teve as cartas sorteadas. Aqui está a sua mesa, exatamente como saiu.');
      return escolherCorte().then(function (escolha) {
        falar('Você escolheu o <em>monte ' + (escolha.monte + 1) + '</em>.', []);
        return Promise.all([post('/api/tarot/cortar', { tiragemId: prep.tiragemId, monte: escolha.monte }), juntarMontes(escolha)]);
      }).then(function (r2) {
        estado.tiragem = r2[0].tiragem;
        falar('Agora as cartas vão para a mesa, ainda fechadas.', []);
        return distribuir();
      }).then(function () {
        return posicionarBaralho('lateral');
      }).then(function () {
        return rodadaDeRevelacao();
      }).then(function () {
        $('btnMesa').disabled = false;
        return aguardar('Sua mesa está completa. <em>Toque em qualquer carta para ampliá-la.</em>', 'Ver minha leitura');
      }).then(interpretar);
    });
  }

  function reabrir(tiragemId, mensagem) {
    return api('/api/tarot/tiragens/' + encodeURIComponent(tiragemId)).then(function (j) {
      estado.tiragem = j.tiragem;
      estado.mesa = { larguraCarta: j.tiragem.mesa.larguraCarta, formato: j.tiragem.mesa.formato, legendas: j.tiragem.mesa.legendas };
      desenharOrnamentos(j.tiragem.mesa.formato, j.tiragem.mesa.legendas);
      $('baralho').classList.remove('oculto');
      posicionarBaralho('lateral', true);
      renderizarMesaCompleta();
      $('btnMesa').disabled = false;
      $('btnIdentificacao').disabled = false;
      if (j.interpretacao) {
        estado.interpretacao = j.interpretacao;
        renderizarLeitura();
        carregarBanhos().then(function (b) { if (b) renderizarLeitura(); });
        carregarCores().then(function (c) { if (c) renderizarLeitura(); });
        $('btnLeitura').disabled = false;
      }
      falar(esc(mensagem || ('Esta é a mesa da sua consulta de ' + j.tiragem.dataConsulta + ', exatamente como foi sorteada.')),
        [{ rotulo: j.interpretacao ? 'Ver minha leitura' : 'Preparar a leitura', acao: j.interpretacao ? abrirPainel : interpretar }]);
    });
  }

  // ------------------------------------------------------------------ início
  function iniciar() {
    document.querySelectorAll('[data-fechar]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-fechar');
        if (id === 'painelLeitura') voltarMesa(); else $(id).classList.add('oculto');
      });
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') ['modalCarta', 'modalPerfil', 'modalBanhos'].forEach(function (id) { $(id).classList.add('oculto'); });
    });
    $('btnLeitura').addEventListener('click', abrirPainel);
    $('btnMesa').addEventListener('click', voltarMesa);
    $('btnIdentificacao').addEventListener('click', abrirPerfil);
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(ajustarPalco, 120); });
    estado.consulente = ler('astrogilda.consulente');

    ajustarPalco().then(function () {
      var tiragem = params.get('tiragem');
      if (tiragem) return reabrir(tiragem);
      return api('/api/tarot/mesas').then(function (j) { estado.mesas = j.mesas; return ritualCompleto(); });
    }).catch(function (e) {
      if (e.indisponivel || e.status === 403) { falar(esc(e.message), []); return; }
      falar(esc(e.message || 'Algo saiu do lugar. Recarregue a página.'), [{ rotulo: 'Recarregar', acao: function () { location.reload(); } }]);
    });
  }

  // Exposto só para testes automatizados.
  window.__astrogilda = { estado: estado, matriz3d: matriz3d, aplicarH: aplicarH, gerarImagemMesa: gerarImagemMesa };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
}());
