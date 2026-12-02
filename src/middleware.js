'use strict';
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { db } = require('./db');

// ───────── Protection CSRF : un jeton par session, vérifié sur chaque envoi de formulaire ─────────
function csrfToken(req) {
  if (!req.session.csrf) req.session.csrf = crypto.randomBytes(24).toString('hex');
  return req.session.csrf;
}
function verifyCsrf(req, res, next) {
  const sent = (req.body && req.body._csrf) || req.get('x-csrf-token');
  const ok = sent && req.session.csrf && sent.length === req.session.csrf.length &&
    crypto.timingSafeEqual(Buffer.from(sent), Buffer.from(req.session.csrf));
  if (!ok) return res.status(403).send('Session expirée ou formulaire invalide. Rechargez la page et réessayez.');
  next();
}

// ───────── Authentification du back-office ─────────
function requireAuth(req, res, next) {
  if (req.session.userId) {
    const user = db.prepare('SELECT id, email, name FROM users WHERE id = ?').get(req.session.userId);
    if (user) { res.locals.user = user; return next(); }
  }
  req.session.returnTo = req.originalUrl;
  return res.redirect('/admin/login');
}

// ───────── Téléversement de fichiers (images, vidéos) ─────────
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
const ALLOWED = {
  'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif', 'image/svg+xml': '.svg',
  'video/mp4': '.mp4', 'video/webm': '.webm', 'application/pdf': '.pdf',
};
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const d = new Date();
    const sub = `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}`;
    const dir = path.join(UPLOAD_DIR, sub);
    fs.mkdirSync(dir, { recursive: true });
    file._sub = sub;
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const base = path.basename(file.originalname, path.extname(file.originalname))
      .normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'fichier';
    cb(null, `${base}-${crypto.randomBytes(4).toString('hex')}${ALLOWED[file.mimetype]}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: (Number(process.env.MAX_UPLOAD_MB) || 100) * 1024 * 1024, files: 40 },
  fileFilter: (req, file, cb) => cb(null, Boolean(ALLOWED[file.mimetype])),
});

// Enregistre un fichier téléversé dans la médiathèque et renvoie son chemin public.
function registerUpload(file) {
  const publicPath = `/uploads/${file._sub}/${file.filename}`;
  db.prepare('INSERT OR IGNORE INTO media (path, original_name, mime, size) VALUES (?, ?, ?, ?)')
    .run(publicPath, file.originalname.slice(0, 200), file.mimetype, file.size);
  return publicPath;
}

module.exports = { csrfToken, verifyCsrf, requireAuth, upload, registerUpload, UPLOAD_DIR };
