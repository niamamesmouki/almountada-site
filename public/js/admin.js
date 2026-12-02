/* Back-office Al Mountada : éditeurs de texte riche, listes répétables, médias, confirmations. */
(function () {
  'use strict';

  var TOOLBAR = [[{ header: [2, 3, false] }], ['bold', 'italic', 'underline'], [{ list: 'ordered' }, { list: 'bullet' }], [{ align: [] }], ['link', 'blockquote'], ['clean']];

  // Éditeurs de texte riche (Quill) synchronisés avec un <textarea> caché
  function initRich(root) {
    if (!window.Quill) return;
    root.querySelectorAll('.rte').forEach(function (el) {
      if (el.dataset.ready || el.closest('template')) return;
      el.dataset.ready = '1';
      var src = el.previousElementSibling;
      var q = new Quill(el, { theme: 'snow', modules: { toolbar: TOOLBAR } });
      if (src.value) q.setContents(q.clipboard.convert({ html: src.value }), 'silent');
      var sync = function () { src.value = q.getText().trim() ? q.root.innerHTML : ''; };
      q.on('text-change', sync);
      el._sync = sync;
    });
  }

  // Aperçu immédiat des images
  function initMedia(root) {
    root.querySelectorAll('.media-field').forEach(function (box) {
      if (box.dataset.ready) return;
      box.dataset.ready = '1';
      var thumb = box.querySelector('.thumb');
      var input = box.querySelector('.src-input');
      var file = box.querySelector('input[type=file]');
      var show = function (url) { thumb.innerHTML = url ? '<img alt="" src="' + url.replace(/"/g, '') + '">' : '<span>Aucune image</span>'; };
      input.addEventListener('change', function () { show(input.value); });
      file.addEventListener('change', function () { if (file.files[0]) show(URL.createObjectURL(file.files[0])); });
      box.querySelector('.clear-media').addEventListener('click', function () { input.value = ''; file.value = ''; show(''); });
    });
  }

  // Compteurs de caractères (méta-titres, méta-descriptions)
  function initCount(root) {
    root.querySelectorAll('.count').forEach(function (el) {
      if (el.dataset.ready) return;
      el.dataset.ready = '1';
      var info = document.createElement('small');
      info.className = 'count-info';
      el.insertAdjacentElement('afterend', info);
      var max = +el.dataset.max;
      var up = function () { info.textContent = el.value.length + ' / ' + max; info.classList.toggle('over', el.value.length > max); };
      el.addEventListener('input', up); up();
    });
  }

  // Listes répétables : chaque liste garde le préfixe de son modèle (data-tpl) et son préfixe actuel (data-prefix)
  document.querySelectorAll('.list').forEach(function (l) { l.dataset.tpl = l.dataset.prefix; });

  function renameWithin(scope, from, to) {
    scope.querySelectorAll('[name]').forEach(function (el) {
      var n = el.name, file = n.indexOf('file::') === 0;
      if (file) n = n.slice(6);
      if (n.indexOf(from) === 0) el.name = (file ? 'file::' : '') + to + n.slice(from.length);
    });
    scope.querySelectorAll('.list').forEach(function (l) {
      if (l.dataset.prefix.indexOf(from) === 0) l.dataset.prefix = to + l.dataset.prefix.slice(from.length);
    });
  }

  var counter = 0;
  function addItem(list) {
    var tpl = list.querySelector(':scope > template');
    var frag = tpl.content.cloneNode(true);
    var item = frag.querySelector('.list-item');
    var tmp = list.dataset.prefix + '[n' + (++counter) + ']';
    item.querySelectorAll('.list').forEach(function (l) { l.dataset.tpl = l.dataset.prefix; });
    renameWithin(item, list.dataset.tpl + '[__I__]', tmp);
    list.insertBefore(item, tpl);
    initAll(item);
    var first = item.querySelector('input[type=text],textarea:not([hidden])');
    if (first) first.focus();
  }

  function reindex(list) {
    var items = list.querySelectorAll(':scope > .list-item');
    items.forEach(function (item, i) {
      var first = item.querySelector('[name]');
      if (first) {
        var n = first.name.replace(/^file::/, '');
        var rest = n.slice(list.dataset.prefix.length);
        var oldBase = list.dataset.prefix + rest.slice(0, rest.indexOf(']') + 1);
        renameWithin(item, oldBase, list.dataset.prefix + '[' + i + ']');
      }
      var idx = item.querySelector('.idx'); if (idx) idx.textContent = i + 1;
    });
    items.forEach(function (item) {
      item.querySelectorAll('.list').forEach(function (sub) { if (sub.parentElement.closest('.list') === list) reindex(sub); });
    });
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('.add-item')) { addItem(t.closest('.list')); return; }
    var item = t.closest('.list-item');
    if (!item) {
      var copy = t.closest('.copy');
      if (copy) { navigator.clipboard.writeText(copy.dataset.copy).then(function () { copy.textContent = 'Lien copié ✓'; setTimeout(function () { copy.textContent = 'Copier le lien'; }, 1500); }); }
      return;
    }
    if (t.closest('.remove')) { if (confirm('Supprimer cet élément ?')) item.remove(); }
    else if (t.closest('.up') && item.previousElementSibling && item.previousElementSibling.classList.contains('list-item')) item.parentNode.insertBefore(item, item.previousElementSibling);
    else if (t.closest('.down') && item.nextElementSibling && item.nextElementSibling.classList.contains('list-item')) item.parentNode.insertBefore(item.nextElementSibling, item);
  });

  // Avant l'envoi : synchroniser les éditeurs et renuméroter les listes dans l'ordre affiché
  document.querySelectorAll('form.editor').forEach(function (form) {
    form.addEventListener('submit', function () {
      form.querySelectorAll('.rte').forEach(function (el) { if (el._sync) el._sync(); });
      form.querySelectorAll('.list').forEach(function (l) { if (!l.parentElement.closest('.list')) reindex(l); });
      form.querySelectorAll('button[type=submit]').forEach(function (b) { b.disabled = true; b.textContent = 'Enregistrement…'; });
    });
    var dirty = false;
    form.addEventListener('input', function () { dirty = true; });
    form.addEventListener('submit', function () { dirty = false; });
    window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
  });

  document.querySelectorAll('form[data-confirm]').forEach(function (f) {
    f.addEventListener('submit', function (e) { if (!confirm(f.dataset.confirm)) e.preventDefault(); });
  });

  function initAll(root) { initRich(root); initMedia(root); initCount(root); }
  initAll(document);
})();
