'use strict';
const { UI, fmtDate } = require('./i18n');
const { LEVEL_MAP, CATEGORIES } = require('./schema');

const escAttr = (s) => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function slugify(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
}

// Lien d’une vidéo YouTube / Vimeo / fichier → HTML d’intégration.
function videoEmbed(url, title) {
  if (!url) return '';
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}" title="${escAttr(title || 'Vidéo')}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return `<div class="video"><iframe src="https://player.vimeo.com/video/${vm[1]}" title="${escAttr(title || 'Vidéo')}" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen></iframe></div>`;
  if (/\.(mp4|webm)(\?|$)/i.test(url)) return `<div class="video"><video src="${escAttr(url)}" controls preload="metadata"></video></div>`;
  return '';
}

function mapEmbed(query) {
  const q = encodeURIComponent(query || '');
  return `https://www.google.com/maps?q=${q}&output=embed`;
}
function mapLink(query) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query || '')}`;
}

function viewHelpers(lang) {
  const ui = UI[lang];
  const tr = (v) => {
    if (v == null) return '';
    if (typeof v === 'string') return v;
    return v[lang] || v.fr || '';
  };
  // Lien interne → préfixé par la langue ; lien externe ou fichier → inchangé.
  const href = (link) => {
    if (!link) return '#';
    if (/^\/(uploads|img|fonts|css|js)\//.test(link)) return link;
    if (link.startsWith('/')) return `/${lang}${link === '/' ? '' : link}`;
    return link;
  };
  return {
    lang, dir: lang === 'ar' ? 'rtl' : 'ltr', other: lang === 'ar' ? 'fr' : 'ar', ui, tr, href,
    date: (d, o) => fmtDate(d, lang, o),
    day: (d) => fmtDate(d, lang, { day: '2-digit' }),
    month: (d) => fmtDate(d, lang, { month: 'short' }),
    videoEmbed, mapEmbed, mapLink, escAttr,
    levelLabel: (v) => (LEVEL_MAP[v] ? LEVEL_MAP[v][lang] : v),
    catLabel: (v) => { const c = CATEGORIES.find((x) => x.value === v); return c ? c.label[lang] : ''; },
    hl: (title, word) => {
      // Met en valeur un mot du titre (échappé).
      const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const t = esc(title); const w = esc(word);
      if (!w || !t.includes(w)) return t;
      return t.replace(w, `<span class="hl">${w}</span>`);
    },
  };
}

module.exports = { viewHelpers, slugify, videoEmbed, mapEmbed };
