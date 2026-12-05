/**
 * ASTROGILDA 2.0 — esconde no menu as modalidades desativadas.
 *
 * Como usar: nos cartões/botões do menu, acrescente o atributo data-modalidade, por exemplo
 *   <a class="card" href="/saju" data-modalidade="saju">…</a>
 *   <a class="card" href="/iching" data-modalidade="iching">…</a>
 * e inclua no final da página:
 *   <script src="/js/modalidades-ativas.js"></script>
 *
 * Enquanto a resposta do servidor não chega, Saju e I Ching já ficam ocultos (padrão seguro).
 */
(function () {
  var PADRAO_OCULTAS = ['saju', 'iching'];

  function aplicar(inativas) {
    var els = document.querySelectorAll('[data-modalidade]');
    for (var i = 0; i < els.length; i += 1) {
      var id = els[i].getAttribute('data-modalidade');
      els[i].style.display = inativas.indexOf(id) >= 0 ? 'none' : '';
    }
  }

  function iniciar() {
    aplicar(PADRAO_OCULTAS);
    if (!window.fetch) return;
    fetch('/api/modalidades', { credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (dados) {
        if (!dados || !dados.modalidades) return;
        var inativas = dados.modalidades.filter(function (m) { return !m.ativa; }).map(function (m) { return m.id; });
        aplicar(inativas);
      })
      .catch(function () { /* mantém o padrão seguro */ });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
}());
