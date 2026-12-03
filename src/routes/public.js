'use strict';
const express = require('express');
const rateLimit = require('express-rate-limit');
const { db, parse } = require('../db');
const { getContent, orderedSections, getSettings } = require('../content');
const { getPage, MENU, LEVELS, LEVEL_MAP, CATEGORIES } = require('../schema');
const { viewHelpers } = require('../helpers');
const { csrfToken, verifyCsrf } = require('../middleware');
const { notifyRegistration } = require('../mailer');

const router = express.Router();
const LANGS = ['fr', 'ar'];
const PER_PAGE = 9;
const today = () => new Date().toISOString().slice(0, 10);

const siteUrl = (req) => (process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');

// Données communes à toutes les pages publiques.
function common(req, res, next) {
  const lang = req.params.lang;
  if (!LANGS.includes(lang)) return next('route');
  const h = viewHelpers(lang);
  const settings = getSettings();
  const menuLabel = (key) => getContent(key).menu;
  const customMenu = db.prepare("SELECT slug, data FROM pages WHERE status = 'published' AND in_menu = 1 ORDER BY menu_order, id").all()
    .map((p) => ({ slug: p.slug, title: JSON.parse(p.data).title }));
  // Chemin courant sans la langue, pour le sélecteur FR/AR et les balises hreflang.
  const rest = req.originalUrl.replace(/^\/(fr|ar)/, '').split('?')[0] || '';
  Object.assign(res.locals, h, {
    settings, rest, base: siteUrl(req),
    nav: {
      home: menuLabel('home'), about: menuLabel('about'), blog: menuLabel('blog'), agenda: menuLabel('agenda'), contact: menuLabel('contact'),
      cycles: [
        { label: menuLabel('cycle_primaire'), link: '/cycles/maternelle-primaire', color: 'yellow' },
        { label: menuLabel('cycle_college'), link: '/cycles/college', color: 'orange' },
        { label: menuLabel('cycle_lycee'), link: '/cycles/lycee', color: 'sky' },
      ],
      custom: customMenu,
    },
    current: rest,
  });
  next();
}

function seoFor(res, content, override = {}) {
  const { tr, settings } = res.locals;
  return {
    title: tr(override.title) || tr(content && content.seo.title) || tr(settings.site_name),
    description: tr(override.description) || tr(content && content.seo.description) || '',
    image: override.image || (content && content.seo.image) || (settings.og_image && settings.og_image.src) || '/img/og-default.png',
    type: override.type || 'website',
  };
}

function renderPage(res, view, pageKey, extra = {}) {
  const page = getPage(pageKey);
  const content = getContent(pageKey);
  res.render(view, {
    ...extra,
    page, content, sections: orderedSections(page, content),
    seo: seoFor(res, content, extra.seo),
  });
}

const postRow = (r) => (r ? parse(r) : null);
const publishedPosts = (limit, category) => {
  const rows = category
    ? db.prepare("SELECT * FROM posts WHERE status = 'published' AND published_at <= ? AND category = ? ORDER BY published_at DESC, id DESC LIMIT ?").all(today(), category, limit)
    : db.prepare("SELECT * FROM posts WHERE status = 'published' AND published_at <= ? ORDER BY published_at DESC, id DESC LIMIT ?").all(today(), limit);
  return rows.map(postRow);
};
const upcomingEvents = (limit) => db.prepare(`SELECT * FROM events WHERE status = 'published'
  AND (CASE WHEN end_date != '' THEN end_date ELSE start_date END) >= ? ORDER BY start_date, start_time LIMIT ?`).all(today(), limit).map(postRow);

// ───────── Redirections et fichiers techniques ─────────
router.get('/', (req, res) => {
  const ar = /^ar\b/i.test(req.get('accept-language') || '');
  res.redirect(302, ar ? '/ar' : '/fr');
});

router.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nDisallow: /admin\n\nSitemap: ${siteUrl(req)}/sitemap.xml\n`);
});

router.get('/sitemap.xml', (req, res) => {
  const base = siteUrl(req);
  const paths = ['', '/a-propos', '/cycles/maternelle-primaire', '/cycles/college', '/cycles/lycee', '/actualites', '/agenda', '/contact', '/pre-inscription'];
  db.prepare("SELECT slug FROM posts WHERE status = 'published' AND published_at <= ?").all(today()).forEach((p) => paths.push(`/actualites/${p.slug}`));
  db.prepare("SELECT slug FROM events WHERE status = 'published'").all().forEach((e) => paths.push(`/agenda/${e.slug}`));
  db.prepare("SELECT slug FROM pages WHERE status = 'published'").all().forEach((p) => paths.push(`/p/${p.slug}`));
  const urls = paths.map((p) => LANGS.map((l) => `<url><loc>${base}/${l}${p}</loc>${LANGS.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${base}/${x}${p}"/>`).join('')}</url>`).join('')).join('');
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>`);
});

// ───────── Pages ─────────
router.get('/:lang', common, (req, res) => {
  const c = getContent('home');
  const ev = c.sections.events.fields; const nw = c.sections.news.fields;
  renderPage(res, 'home', 'home', { events: upcomingEvents(ev.count || 3), posts: publishedPosts(nw.count || 3) });
});

router.get('/:lang/a-propos', common, (req, res) => renderPage(res, 'about', 'about'));

const CYCLES = { 'maternelle-primaire': 'cycle_primaire', college: 'cycle_college', lycee: 'cycle_lycee' };
router.get('/:lang/cycles/:cycle', common, (req, res, next) => {
  const key = CYCLES[req.params.cycle];
  if (!key) return next();
  const page = getPage(key);
  const c = getContent(key);
  renderPage(res, 'cycle', key, { posts: publishedPosts(c.sections.news.fields.count || 3, page.category), cycleSlug: req.params.cycle });
});

router.get('/:lang/actualites', common, (req, res) => {
  const cat = CATEGORIES.some((c) => c.value === req.query.cat) ? req.query.cat : '';
  const pageNum = Math.max(1, parseInt(req.query.page, 10) || 1);
  const where = `status = 'published' AND published_at <= ?${cat ? ' AND category = ?' : ''}`;
  const args = cat ? [today(), cat] : [today()];
  const total = db.prepare(`SELECT COUNT(*) AS n FROM posts WHERE ${where}`).get(...args).n;
  const rows = db.prepare(`SELECT * FROM posts WHERE ${where} ORDER BY published_at DESC, id DESC LIMIT ? OFFSET ?`).all(...args, PER_PAGE, (pageNum - 1) * PER_PAGE).map(postRow);
  renderPage(res, 'blog', 'blog', { posts: rows, cat, categories: CATEGORIES, pageNum, pages: Math.max(1, Math.ceil(total / PER_PAGE)) });
});

router.get('/:lang/actualites/:slug', common, (req, res, next) => {
  const post = postRow(db.prepare("SELECT * FROM posts WHERE slug = ? AND status = 'published' AND published_at <= ?").get(req.params.slug, today()));
  if (!post) return next();
  const related = db.prepare("SELECT * FROM posts WHERE status = 'published' AND published_at <= ? AND id != ? ORDER BY (category = ?) DESC, published_at DESC LIMIT 3")
    .all(today(), post.id, post.category).map(postRow);
  const d = post.data;
  renderPage(res, 'post', 'blog', {
    post, related,
    seo: { title: d.seo_title && (d.seo_title[res.locals.lang] || d.seo_title.fr) ? d.seo_title : d.title, description: d.seo_description && (d.seo_description[res.locals.lang] || d.seo_description.fr) ? d.seo_description : d.excerpt, image: post.cover, type: 'article' },
  });
});

router.get('/:lang/agenda', common, (req, res) => {
  const upcoming = db.prepare(`SELECT * FROM events WHERE status = 'published' AND (CASE WHEN end_date != '' THEN end_date ELSE start_date END) >= ? ORDER BY start_date, start_time`).all(today()).map(postRow);
  const past = db.prepare(`SELECT * FROM events WHERE status = 'published' AND (CASE WHEN end_date != '' THEN end_date ELSE start_date END) < ? ORDER BY start_date DESC LIMIT 12`).all(today()).map(postRow);
  renderPage(res, 'agenda', 'agenda', { upcoming, past });
});

router.get('/:lang/agenda/:slug', common, (req, res, next) => {
  const ev = postRow(db.prepare("SELECT * FROM events WHERE slug = ? AND status = 'published'").get(req.params.slug));
  if (!ev) return next();
  const d = ev.data;
  renderPage(res, 'event', 'agenda', {
    ev, isPast: (ev.end_date || ev.start_date) < today(),
    seo: { title: d.seo_title && (d.seo_title[res.locals.lang] || d.seo_title.fr) ? d.seo_title : d.title, description: d.seo_description && (d.seo_description[res.locals.lang] || d.seo_description.fr) ? d.seo_description : d.summary, image: ev.cover, type: 'article' },
  });
});

router.get('/:lang/contact', common, (req, res) => renderPage(res, 'contact', 'contact'));

// ───────── Pré-inscription ─────────
const regLimiter = rateLimit({ windowMs: 15 * 60e3, limit: 10, standardHeaders: true, legacyHeaders: false, message: 'Trop de demandes. Merci de réessayer plus tard.' });

router.get('/:lang/pre-inscription', common, (req, res) => {
  renderPage(res, 'preinscription', 'preinscription', {
    levels: LEVELS, values: { level: LEVEL_MAP[req.query.niveau] ? req.query.niveau : '' }, errors: {}, ok: req.query.ok === '1', csrf: csrfToken(req),
  });
});

router.post('/:lang/pre-inscription', regLimiter, common, verifyCsrf, (req, res) => {
  const { ui, lang } = res.locals;
  const b = req.body;
  const v = {
    full_name: String(b.full_name || '').trim().slice(0, 150),
    email: String(b.email || '').trim().toLowerCase().slice(0, 150),
    phone: String(b.phone || '').trim().slice(0, 30),
    child_age: parseInt(b.child_age, 10),
    level: String(b.level || ''),
    message: String(b.message || '').trim().slice(0, 1500),
    consent: b.consent === 'on',
    website: String(b.website || ''), // champ piège anti-robots (invisible)
  };
  const errors = {};
  if (v.full_name.length < 3) errors.full_name = ui.errName;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) errors.email = ui.errEmail;
  if (!/^[+0-9 ().-]{8,20}$/.test(v.phone) || v.phone.replace(/\D/g, '').length < 8) errors.phone = ui.errPhone;
  if (!Number.isInteger(v.child_age) || v.child_age < 2 || v.child_age > 20) errors.child_age = ui.errAge;
  if (!LEVEL_MAP[v.level]) errors.level = ui.errLevel;
  if (!v.consent) errors.consent = ui.errConsent;

  if (v.website) return res.redirect(`/${lang}/pre-inscription?ok=1`); // robot : on fait semblant
  if (Object.keys(errors).length) {
    return renderPage(res.status(422), 'preinscription', 'preinscription', { levels: LEVELS, values: v, errors, ok: false, csrf: csrfToken(req) });
  }
  const info = db.prepare('INSERT INTO registrations (full_name, email, phone, child_age, level, message, lang) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(v.full_name, v.email, v.phone, v.child_age, v.level, v.message, lang);
  notifyRegistration({ id: info.lastInsertRowid, ...v, levelLabel: LEVEL_MAP[v.level].fr, settings: res.locals.settings }).catch((e) => console.error('E-mail de notification non envoyé :', e.message));
  res.redirect(`/${lang}/pre-inscription?ok=1#formulaire`);
});

// ───────── Pages libres ─────────
router.get('/:lang/p/:slug', common, (req, res, next) => {
  const p = postRow(db.prepare("SELECT * FROM pages WHERE slug = ? AND status = 'published'").get(req.params.slug));
  if (!p) return next();
  const d = p.data;
  res.render('custom', {
    custom: p,
    seo: seoFor(res, null, { title: d.seo_title && (d.seo_title[res.locals.lang] || d.seo_title.fr) ? d.seo_title : d.title, description: d.seo_description, image: p.cover }),
  });
});

// ───────── 404 ─────────
router.use('/:lang', common, (req, res, next) => {
  if (!res.locals.ui) return next();
  res.status(404).render('404', { seo: { title: res.locals.ui.notFound, description: '', image: '/img/og-default.png', type: 'website' } });
});
router.use((req, res) => res.redirect(302, '/fr'));

module.exports = router;
