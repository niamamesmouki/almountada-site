'use strict';
// Lecture / écriture du contenu des pages et des réglages, fusionné avec les valeurs par défaut du schéma.
const sanitizeHtml = require('sanitize-html');
const { db } = require('./db');
const { PAGES, SETTINGS_FIELDS, getPage } = require('./schema');

const clone = (v) => JSON.parse(JSON.stringify(v));

function fieldDefaults(fields) {
  const out = {};
  for (const f of fields) out[f.key] = clone(f.default);
  return out;
}

function mergeFields(fields, stored) {
  const out = {};
  for (const f of fields) {
    const has = stored && Object.prototype.hasOwnProperty.call(stored, f.key);
    if (!has) { out[f.key] = clone(f.default); continue; }
    const v = stored[f.key];
    if (f.type === 'list') {
      out[f.key] = Array.isArray(v) ? v.map((item) => mergeFields(f.fields, item)) : clone(f.default);
    } else {
      out[f.key] = v;
    }
  }
  return out;
}

function pageDefaults(page) {
  const sections = {};
  page.sections.forEach((s, i) => {
    sections[s.key] = { visible: s.visible !== false, order: i + 1, fields: fieldDefaults(s.fields) };
  });
  return { menu: clone(page.menu), seo: { title: clone(page.seo.title), description: clone(page.seo.description), image: '' }, sections };
}

function getContent(pageKey) {
  const page = getPage(pageKey);
  if (!page) return null;
  const row = db.prepare('SELECT data FROM content WHERE page_key = ?').get(pageKey);
  const def = pageDefaults(page);
  if (!row) return def;
  const stored = JSON.parse(row.data);
  const sections = {};
  page.sections.forEach((s, i) => {
    const st = stored.sections && stored.sections[s.key];
    sections[s.key] = st
      ? { visible: st.visible !== false, order: Number(st.order) || i + 1, fields: mergeFields(s.fields, st.fields) }
      : def.sections[s.key];
  });
  return {
    menu: stored.menu || def.menu,
    seo: { ...def.seo, ...(stored.seo || {}) },
    sections,
  };
}

function saveContent(pageKey, data) {
  db.prepare(`INSERT INTO content (page_key, data, updated_at) VALUES (?, ?, datetime('now'))
    ON CONFLICT(page_key) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`).run(pageKey, JSON.stringify(data));
}

// Sections triées et visibles, prêtes pour l’affichage.
function orderedSections(page, content) {
  return page.sections
    .map((s) => ({ key: s.key, ...content.sections[s.key] }))
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);
}

function getSettings() {
  const row = db.prepare("SELECT data FROM settings WHERE key = 'site'").get();
  return mergeFields(SETTINGS_FIELDS, row ? JSON.parse(row.data) : {});
}
function saveSettings(data) {
  db.prepare(`INSERT INTO settings (key, data) VALUES ('site', ?) ON CONFLICT(key) DO UPDATE SET data = excluded.data`).run(JSON.stringify(data));
}

// ───────── Nettoyage des données envoyées par le back-office ─────────
const RICH_OPTIONS = {
  allowedTags: ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'a', 'ul', 'ol', 'li', 'h2', 'h3', 'blockquote', 'img', 'span'],
  allowedAttributes: { a: ['href', 'target', 'rel'], img: ['src', 'alt'], span: ['class'], p: ['class'], li: ['class'] },
  allowedClasses: { p: ['ql-align-center', 'ql-align-right', 'ql-direction-rtl'], li: ['ql-indent-1'], span: [] },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  transformTags: { a: sanitizeHtml.simpleTransform('a', { rel: 'noopener' }) },
};
const cleanRich = (html) => sanitizeHtml(String(html || ''), RICH_OPTIONS);
const str = (v, max = 5000) => String(v == null ? '' : v).trim().slice(0, max);
const bi = (v, max) => ({ fr: str(v && v.fr, max), ar: str(v && v.ar, max) });
const toArray = (v) => {
  if (Array.isArray(v)) return v;
  if (v && typeof v === 'object') return Object.keys(v).sort((a, b) => Number(a) - Number(b)).map((k) => v[k]);
  return [];
};
const cleanLink = (v) => {
  const s = str(v, 500);
  if (!s) return '';
  if (/^(https?:\/\/|\/|mailto:|tel:|#)/i.test(s)) return s;
  return '';
};

function coerceFields(fields, input, current) {
  const out = {};
  input = input || {};
  for (const f of fields) {
    const v = input[f.key];
    const cur = current ? current[f.key] : undefined;
    switch (f.type) {
      case 'text': out[f.key] = bi(v, 500); break;
      case 'textarea': out[f.key] = bi(v, 5000); break;
      case 'richtext': out[f.key] = { fr: cleanRich(v && v.fr), ar: cleanRich(v && v.ar) }; break;
      case 'image': out[f.key] = { src: cleanLink(v && v.src), alt: bi(v && v.alt, 300) }; break;
      case 'video': out[f.key] = { url: cleanLink(v && v.url) }; break;
      case 'link': out[f.key] = cleanLink(v); break;
      case 'number': { const n = parseInt(v, 10); out[f.key] = Number.isFinite(n) ? Math.max(0, Math.min(n, 50)) : f.default; break; }
      case 'select': out[f.key] = f.options.some((o) => o.value === v) ? v : f.default; break;
      case 'list': out[f.key] = toArray(v).map((item, i) => coerceFields(f.fields, item, cur && cur[i])); break;
      default: out[f.key] = cur;
    }
  }
  return out;
}

module.exports = {
  getContent, saveContent, orderedSections, getSettings, saveSettings, coerceFields, cleanRich, str, bi, cleanLink, pageDefaults, PAGES,
};
