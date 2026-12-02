'use strict';
const fs = require('fs');
const path = require('path');
const express = require('express');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const ExcelJS = require('exceljs');
const { db, parse } = require('../db');
const { getContent, saveContent, getSettings, saveSettings, coerceFields, str } = require('../content');
const { PAGES, getPage, SETTINGS_FIELDS, POST_FIELDS, EVENT_FIELDS, CUSTOM_FIELDS, CATEGORIES, LEVELS, LEVEL_MAP, F } = require('../schema');
const { csrfToken, verifyCsrf, requireAuth, upload, registerUpload, UPLOAD_DIR } = require('../middleware');
const { slugify } = require('../helpers');

const router = express.Router();
const COVER = [F.image('cover', 'Image de couverture')];
const STATUSES = [['nouveau', 'Nouveau'], ['contacte', 'Contacté'], ['rdv', 'Rendez-vous fixé'], ['inscrit', 'Inscrit'], ['sans-suite', 'Sans suite']];

// Données communes aux vues du back-office.
router.use((req, res, next) => {
  res.locals.csrf = csrfToken(req);
  res.locals.flash = req.session.flash; delete req.session.flash;
  res.locals.path = req.path;
  res.locals.adminUrl = req.baseUrl;
  next();
});
const flash = (req, msg, type = 'ok') => { req.session.flash = { msg, type }; };

// Place le chemin d’un fichier téléversé dans le corps du formulaire, à l’emplacement indiqué par le nom du champ fichier.
function setByPath(obj, name, value) {
  const keys = name.replace(/\]/g, '').split('[');
  let cur = obj;
  keys.forEach((k, i) => {
    if (i === keys.length - 1) { cur[k] = value; return; }
    if (cur[k] == null || typeof cur[k] !== 'object') cur[k] = {};
    cur = cur[k];
  });
}
function applyUploads(req) {
  (req.files || []).forEach((file) => {
    if (!file.fieldname.startsWith('file::')) return;
    const target = file.fieldname.slice(6);
    const publicPath = registerUpload(file);
    setByPath(req.body, target, publicPath);
  });
}
const mediaList = () => db.prepare('SELECT * FROM media ORDER BY id DESC').all();
const uniqueSlug = (table, wanted, id) => {
  let base = slugify(wanted) || `${table}-${Date.now()}`;
  let slug = base; let n = 2;
  while (db.prepare(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`).get(slug, id || 0)) slug = `${base}-${n++}`;
  return slug;
};
const validDate = (d) => (/^\d{4}-\d{2}-\d{2}$/.test(d || '') ? d : '');
const validTime = (t) => (/^\d{2}:\d{2}$/.test(t || '') ? t : '');

// ───────── Connexion ─────────
const loginLimiter = rateLimit({ windowMs: 15 * 60e3, limit: 10, standardHeaders: true, legacyHeaders: false, message: 'Trop de tentatives. Réessayez dans 15 minutes.' });

router.get('/login', (req, res) => res.render('admin/login', { error: null, email: '' }));
router.post('/login', loginLimiter, verifyCsrf, (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !bcrypt.compareSync(String(req.body.password || ''), user.password_hash)) {
    return res.status(401).render('admin/login', { error: 'Identifiant ou mot de passe incorrect.', email });
  }
  const returnTo = req.session.returnTo && req.session.returnTo.startsWith('/admin') ? req.session.returnTo : '/admin';
  req.session.regenerate((err) => {
    if (err) return res.status(500).send('Erreur de session.');
    req.session.userId = user.id;
    res.redirect(returnTo);
  });
});
router.post('/logout', verifyCsrf, (req, res) => req.session.destroy(() => res.redirect('/admin/login')));

router.use(requireAuth);
router.use((req, res, next) => {
  res.locals.newRegs = db.prepare("SELECT COUNT(*) AS n FROM registrations WHERE status = 'nouveau'").get().n;
  next();
});

// ───────── Tableau de bord ─────────
router.get('/', (req, res) => {
  const stats = {
    regs: db.prepare('SELECT COUNT(*) AS n FROM registrations').get().n,
    posts: db.prepare("SELECT COUNT(*) AS n FROM posts WHERE status = 'published'").get().n,
    events: db.prepare("SELECT COUNT(*) AS n FROM events WHERE status = 'published' AND start_date >= date('now')").get().n,
    media: db.prepare('SELECT COUNT(*) AS n FROM media').get().n,
  };
  const latest = db.prepare('SELECT * FROM registrations ORDER BY id DESC LIMIT 6').all();
  res.render('admin/dashboard', { stats, latest, levelLabel: (v) => (LEVEL_MAP[v] ? LEVEL_MAP[v].fr : v) });
});

// ───────── Pages du site (contenu structuré) ─────────
router.get('/pages', (req, res) => res.render('admin/pages', { pages: PAGES }));

router.get('/pages/:key', (req, res, next) => {
  const page = getPage(req.params.key);
  if (!page) return next();
  res.render('admin/page-edit', { page, content: getContent(page.key), media: mediaList() });
});

router.post('/pages/:key', upload.any(), verifyCsrf, (req, res, next) => {
  const page = getPage(req.params.key);
  if (!page) return next();
  applyUploads(req);
  const b = req.body; const current = getContent(page.key);
  const data = {
    menu: { fr: str(b.menu && b.menu.fr, 60), ar: str(b.menu && b.menu.ar, 60) },
    seo: { title: { fr: str(b.seo && b.seo.title && b.seo.title.fr, 200), ar: str(b.seo && b.seo.title && b.seo.title.ar, 200) },
      description: { fr: str(b.seo && b.seo.description && b.seo.description.fr, 400), ar: str(b.seo && b.seo.description && b.seo.description.ar, 400) },
      image: coerceFields([F.image('image', '')], { image: b.seo && b.seo.image }).image.src },
    sections: {},
  };
  page.sections.forEach((s, i) => {
    const sb = (b.s && b.s[s.key]) || {};
    data.sections[s.key] = {
      visible: sb.visible === 'on',
      order: parseInt(sb.order, 10) || i + 1,
      fields: coerceFields(s.fields, sb.f, current.sections[s.key].fields),
    };
  });
  saveContent(page.key, data);
  flash(req, `Page « ${page.label} » enregistrée.`);
  res.redirect(`/admin/pages/${page.key}`);
});

// ───────── Réglages généraux ─────────
router.get('/settings', (req, res) => res.render('admin/settings', { fields: SETTINGS_FIELDS, values: getSettings(), media: mediaList() }));
router.post('/settings', upload.any(), verifyCsrf, (req, res) => {
  applyUploads(req);
  saveSettings(coerceFields(SETTINGS_FIELDS, req.body.f, getSettings()));
  flash(req, 'Réglages enregistrés.');
  res.redirect('/admin/settings');
});

// ───────── Contenus dynamiques : articles, événements, pages libres ─────────
const KINDS = {
  posts: { table: 'posts', label: 'Actualités', single: 'article', fields: POST_FIELDS, view: 'post' },
  events: { table: 'events', label: 'Agenda', single: 'événement', fields: EVENT_FIELDS, view: 'event' },
  custom: { table: 'pages', label: 'Pages libres', single: 'page', fields: CUSTOM_FIELDS, view: 'custom' },
};

Object.entries(KINDS).forEach(([kind, K]) => {
  router.get(`/${kind}`, (req, res) => {
    const order = kind === 'events' ? 'start_date DESC' : kind === 'posts' ? 'published_at DESC, id DESC' : 'menu_order, id';
    const rows = db.prepare(`SELECT * FROM ${K.table} ORDER BY ${order}`).all().map(parse);
    res.render('admin/list', { kind, K, rows, categories: CATEGORIES });
  });

  const edit = (req, res, item) => res.render('admin/item-edit', {
    kind, K, item, fields: K.fields, cover: COVER, categories: CATEGORIES, media: mediaList(),
  });
  router.get(`/${kind}/new`, (req, res) => edit(req, res, null));
  router.get(`/${kind}/:id`, (req, res, next) => {
    const item = parse(db.prepare(`SELECT * FROM ${K.table} WHERE id = ?`).get(req.params.id));
    if (!item) return next();
    edit(req, res, item);
  });

  router.post(`/${kind}/:id`, upload.any(), verifyCsrf, (req, res) => {
    applyUploads(req);
    const b = req.body;
    const id = req.params.id === 'new' ? null : Number(req.params.id);
    const existing = id ? parse(db.prepare(`SELECT * FROM ${K.table} WHERE id = ?`).get(id)) : null;
    const data = coerceFields(K.fields, b.f, existing && existing.data);
    if (!data.title.fr && !data.title.ar) {
      flash(req, 'Le titre est obligatoire (en français ou en arabe).', 'err');
      return res.redirect(`/admin/${kind}/${id || 'new'}`);
    }
    const cover = coerceFields(COVER, b.f).cover.src;
    const slug = uniqueSlug(K.table, b.slug || data.title.fr || data.title.ar, id);
    const status = b.status === 'published' ? 'published' : 'draft';
    const category = CATEGORIES.some((c) => c.value === b.category) ? b.category : 'general';
    const json = JSON.stringify(data);
    let newId = id;
    if (kind === 'posts') {
      const date = validDate(b.published_at) || new Date().toISOString().slice(0, 10);
      if (id) db.prepare("UPDATE posts SET slug=?, category=?, status=?, published_at=?, cover=?, data=?, updated_at=datetime('now') WHERE id=?").run(slug, category, status, date, cover, json, id);
      else newId = db.prepare('INSERT INTO posts (slug, category, status, published_at, cover, data) VALUES (?, ?, ?, ?, ?, ?)').run(slug, category, status, date, cover, json).lastInsertRowid;
    } else if (kind === 'events') {
      const start = validDate(b.start_date);
      if (!start) { flash(req, 'La date de début est obligatoire.', 'err'); return res.redirect(`/admin/${kind}/${id || 'new'}`); }
      const end = validDate(b.end_date); const time = validTime(b.start_time);
      if (id) db.prepare("UPDATE events SET slug=?, category=?, status=?, start_date=?, end_date=?, start_time=?, cover=?, data=?, updated_at=datetime('now') WHERE id=?").run(slug, category, status, start, end, time, cover, json, id);
      else newId = db.prepare('INSERT INTO events (slug, category, status, start_date, end_date, start_time, cover, data) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(slug, category, status, start, end, time, cover, json).lastInsertRowid;
    } else {
      const inMenu = b.in_menu === 'on' ? 1 : 0; const mo = parseInt(b.menu_order, 10) || 0;
      if (id) db.prepare("UPDATE pages SET slug=?, status=?, in_menu=?, menu_order=?, cover=?, data=?, updated_at=datetime('now') WHERE id=?").run(slug, status, inMenu, mo, cover, json, id);
      else newId = db.prepare('INSERT INTO pages (slug, status, in_menu, menu_order, cover, data) VALUES (?, ?, ?, ?, ?, ?)').run(slug, status, inMenu, mo, cover, json).lastInsertRowid;
    }
    flash(req, `${K.single.charAt(0).toUpperCase() + K.single.slice(1)} enregistré${K.single === 'page' ? 'e' : ''}.`);
    res.redirect(`/admin/${kind}/${newId}`);
  });

  router.post(`/${kind}/:id/delete`, verifyCsrf, (req, res) => {
    db.prepare(`DELETE FROM ${K.table} WHERE id = ?`).run(req.params.id);
    flash(req, 'Élément supprimé.');
    res.redirect(`/admin/${kind}`);
  });
});

// ───────── Médiathèque ─────────
router.get('/media', (req, res) => res.render('admin/media', { media: mediaList() }));
router.post('/media', upload.array('files', 30), verifyCsrf, (req, res) => {
  (req.files || []).forEach(registerUpload);
  flash(req, `${(req.files || []).length} fichier(s) ajouté(s).`);
  res.redirect('/admin/media');
});
router.post('/media/:id/delete', verifyCsrf, (req, res) => {
  const m = db.prepare('SELECT * FROM media WHERE id = ?').get(req.params.id);
  if (m) {
    const file = path.join(UPLOAD_DIR, m.path.replace(/^\/uploads\//, ''));
    if (file.startsWith(UPLOAD_DIR)) fs.rm(file, { force: true }, () => {});
    db.prepare('DELETE FROM media WHERE id = ?').run(m.id);
  }
  flash(req, 'Fichier supprimé. Vérifiez qu’il n’était plus utilisé sur le site.');
  res.redirect('/admin/media');
});

// ───────── Pré-inscriptions ─────────
function regFilter(q) {
  const where = []; const args = [];
  if (STATUSES.some(([v]) => v === q.status)) { where.push('status = ?'); args.push(q.status); }
  if (LEVEL_MAP[q.level]) { where.push('level = ?'); args.push(q.level); }
  if (['0', '1', '2'].includes(q.site)) {
    const lv = Object.keys(LEVEL_MAP).filter((k) => String(LEVEL_MAP[k].site) === q.site);
    where.push(`level IN (${lv.map(() => '?').join(',')})`); args.push(...lv);
  }
  if (q.q) { where.push('(full_name LIKE ? OR email LIKE ? OR phone LIKE ?)'); const like = `%${String(q.q).slice(0, 80)}%`; args.push(like, like, like); }
  if (validDate(q.from)) { where.push('date(created_at) >= ?'); args.push(q.from); }
  if (validDate(q.to)) { where.push('date(created_at) <= ?'); args.push(q.to); }
  return { sql: where.length ? `WHERE ${where.join(' AND ')}` : '', args };
}
const siteName = (lv) => ['Maternelle & Primaire', 'Collège', 'Lycée'][LEVEL_MAP[lv] ? LEVEL_MAP[lv].site : 0];

router.get('/registrations', (req, res) => {
  const f = regFilter(req.query);
  const pageNum = Math.max(1, parseInt(req.query.page, 10) || 1);
  const total = db.prepare(`SELECT COUNT(*) AS n FROM registrations ${f.sql}`).get(...f.args).n;
  const rows = db.prepare(`SELECT * FROM registrations ${f.sql} ORDER BY id DESC LIMIT 50 OFFSET ?`).all(...f.args, (pageNum - 1) * 50);
  res.render('admin/registrations', {
    rows, total, pageNum, pages: Math.max(1, Math.ceil(total / 50)), q: req.query, STATUSES, LEVELS,
    levelLabel: (v) => (LEVEL_MAP[v] ? LEVEL_MAP[v].fr : v), siteName, qs: new URLSearchParams({ ...req.query, page: '' }).toString(),
  });
});

router.get('/registrations/export.xlsx', async (req, res) => {
  const f = regFilter(req.query);
  const rows = db.prepare(`SELECT * FROM registrations ${f.sql} ORDER BY id DESC`).all(...f.args);
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Groupe Scolaire Al Mountada';
  const ws = wb.addWorksheet('Pré-inscriptions', { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = [
    { header: 'N°', key: 'id', width: 7 }, { header: 'Date de la demande', key: 'date', width: 20 },
    { header: 'Nom complet du parent', key: 'name', width: 28 }, { header: 'E-mail', key: 'email', width: 30 },
    { header: 'Téléphone', key: 'phone', width: 17 }, { header: 'Âge de l’enfant', key: 'age', width: 15 },
    { header: 'Niveau souhaité', key: 'level', width: 26 }, { header: 'Établissement', key: 'site', width: 22 },
    { header: 'Message', key: 'message', width: 40 }, { header: 'Langue', key: 'lang', width: 9 },
    { header: 'Statut', key: 'status', width: 16 }, { header: 'Note interne', key: 'note', width: 30 },
  ];
  rows.forEach((r) => ws.addRow({
    id: r.id, date: new Date(`${r.created_at.replace(' ', 'T')}Z`), name: r.full_name, email: r.email, phone: r.phone,
    age: r.child_age, level: LEVEL_MAP[r.level] ? LEVEL_MAP[r.level].fr : r.level, site: siteName(r.level), message: r.message,
    lang: r.lang.toUpperCase(), status: (STATUSES.find(([v]) => v === r.status) || [, r.status])[1], note: r.note,
  }));
  ws.getColumn('date').numFmt = 'dd/mm/yyyy hh:mm';
  const head = ws.getRow(1);
  head.font = { bold: true, color: { argb: 'FFFFF8EC' } };
  head.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0E2A47' } };
  head.alignment = { vertical: 'middle' }; head.height = 24;
  ws.autoFilter = { from: 'A1', to: 'L1' };
  ws.eachRow((row, n) => { if (n > 1) row.alignment = { vertical: 'top', wrapText: true }; });
  const name = `preinscriptions-al-mountada-${new Date().toISOString().slice(0, 10)}.xlsx`;
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
  await wb.xlsx.write(res);
  res.end();
});

router.post('/registrations/:id', verifyCsrf, (req, res) => {
  const status = STATUSES.some(([v]) => v === req.body.status) ? req.body.status : 'nouveau';
  db.prepare('UPDATE registrations SET status = ?, note = ? WHERE id = ?').run(status, str(req.body.note, 1000), req.params.id);
  flash(req, `Demande n° ${req.params.id} mise à jour.`);
  res.redirect(`/admin/registrations?${new URLSearchParams(req.body.back || '').toString()}`);
});
router.post('/registrations/:id/delete', verifyCsrf, (req, res) => {
  db.prepare('DELETE FROM registrations WHERE id = ?').run(req.params.id);
  flash(req, 'Demande supprimée.');
  res.redirect('/admin/registrations');
});

// ───────── Comptes ─────────
router.get('/account', (req, res) => res.render('admin/account', { users: db.prepare('SELECT id, email, name, created_at FROM users ORDER BY id').all() }));
router.post('/account/password', verifyCsrf, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.session.userId);
  const { current, next: pwd, confirm } = req.body;
  if (!bcrypt.compareSync(String(current || ''), user.password_hash)) { flash(req, 'Mot de passe actuel incorrect.', 'err'); return res.redirect('/admin/account'); }
  if (String(pwd || '').length < 10 || pwd !== confirm) { flash(req, 'Le nouveau mot de passe doit faire au moins 10 caractères et être confirmé.', 'err'); return res.redirect('/admin/account'); }
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(bcrypt.hashSync(pwd, 12), user.id);
  flash(req, 'Mot de passe modifié.');
  res.redirect('/admin/account');
});
router.post('/account/users', verifyCsrf, (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const pwd = String(req.body.password || '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || pwd.length < 10) { flash(req, 'E-mail valide et mot de passe d’au moins 10 caractères requis.', 'err'); return res.redirect('/admin/account'); }
  try {
    db.prepare('INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)').run(email, str(req.body.name, 80), bcrypt.hashSync(pwd, 12));
    flash(req, `Compte ${email} créé.`);
  } catch (e) { flash(req, 'Ce compte existe déjà.', 'err'); }
  res.redirect('/admin/account');
});
router.post('/account/users/:id/delete', verifyCsrf, (req, res) => {
  if (Number(req.params.id) === req.session.userId) { flash(req, 'Vous ne pouvez pas supprimer votre propre compte.', 'err'); return res.redirect('/admin/account'); }
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  flash(req, 'Compte supprimé.');
  res.redirect('/admin/account');
});

module.exports = router;
