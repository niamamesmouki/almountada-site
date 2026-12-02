'use strict';
/*
 * Groupe Scolaire Al Mountada — site web bilingue FR/AR et back-office.
 * Démarrage : `npm start` (ou via Docker, voir README.md).
 */
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const compression = require('compression');

const { db, DATA_DIR } = require('./src/db');
const { UPLOAD_DIR } = require('./src/middleware');
const { seed } = require('./src/seed');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const PROD = process.env.NODE_ENV === 'production';

// Secret de session : variable d’environnement, sinon généré une fois et conservé dans data/.
function sessionSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  const f = path.join(DATA_DIR, '.session-secret');
  if (!fs.existsSync(f)) fs.writeFileSync(f, crypto.randomBytes(48).toString('hex'), { mode: 0o600 });
  return fs.readFileSync(f, 'utf8').trim();
}

// Sessions stockées dans SQLite (survivent aux redémarrages).
class SqliteStore extends session.Store {
  constructor() {
    super();
    db.exec('CREATE TABLE IF NOT EXISTS sessions (sid TEXT PRIMARY KEY, sess TEXT NOT NULL, expires INTEGER NOT NULL)');
    this.getStmt = db.prepare('SELECT sess FROM sessions WHERE sid = ? AND expires > ?');
    this.setStmt = db.prepare('INSERT INTO sessions (sid, sess, expires) VALUES (?, ?, ?) ON CONFLICT(sid) DO UPDATE SET sess = excluded.sess, expires = excluded.expires');
    this.delStmt = db.prepare('DELETE FROM sessions WHERE sid = ?');
    setInterval(() => db.prepare('DELETE FROM sessions WHERE expires <= ?').run(Date.now()), 3600e3).unref();
  }
  get(sid, cb) { try { const r = this.getStmt.get(sid, Date.now()); cb(null, r ? JSON.parse(r.sess) : null); } catch (e) { cb(e); } }
  set(sid, sess, cb) { try { const exp = sess.cookie && sess.cookie.expires ? new Date(sess.cookie.expires).getTime() : Date.now() + 864e5; this.setStmt.run(sid, JSON.stringify(sess), exp); cb && cb(null); } catch (e) { cb && cb(e); } }
  destroy(sid, cb) { try { this.delStmt.run(sid); cb && cb(null); } catch (e) { cb && cb(e); } }
  touch(sid, sess, cb) { this.set(sid, sess, cb); }
}

seed();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      'default-src': ["'self'"],
      'script-src': ["'self'"],
      'style-src': ["'self'", "'unsafe-inline'"],
      'img-src': ["'self'", 'data:', 'blob:', 'https:'],
      'media-src': ["'self'"],
      'frame-src': ['https://www.google.com', 'https://maps.google.com', 'https://www.youtube-nocookie.com', 'https://player.vimeo.com'],
      'font-src': ["'self'"],
      'form-action': ["'self'"],
      'upgrade-insecure-requests': PROD ? [] : null,
    },
  },
  crossOriginEmbedderPolicy: false,
}));
app.use(compression());
app.use(express.urlencoded({ extended: true, limit: '5mb', parameterLimit: 20000 }));

// Fichiers statiques
const week = PROD ? '7d' : 0;
app.use('/css', express.static(path.join(__dirname, 'public/css'), { maxAge: week }));
app.use('/js', express.static(path.join(__dirname, 'public/js'), { maxAge: week }));
app.use('/img', express.static(path.join(__dirname, 'public/img'), { maxAge: week }));
app.use('/fonts', express.static(path.join(__dirname, 'node_modules/@fontsource/baloo-bhaijaan-2/files'), { maxAge: '30d' }));
app.use('/vendor/quill', express.static(path.join(__dirname, 'node_modules/quill/dist'), { maxAge: '30d' }));
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: week }));
app.get('/favicon.ico', (req, res) => res.sendFile(path.join(__dirname, 'public/img/favicon/favicon.ico')));

app.use(session({
  store: new SqliteStore(),
  name: 'almountada.sid',
  secret: sessionSecret(),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: PROD && process.env.COOKIE_SECURE !== 'false', maxAge: 8 * 3600e3 },
}));

app.use('/admin', require('./src/routes/admin'));
app.use('/', require('./src/routes/public'));

// Erreurs
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  console.error(err);
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).send('Fichier trop volumineux.');
  res.status(500).send('Une erreur est survenue.');
});

app.listen(PORT, () => console.log(`Al Mountada : site démarré sur http://localhost:${PORT}`));
