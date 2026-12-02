'use strict';
// Données initiales : compte administrateur et premier article (lancement de la nouvelle identité).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { db, DATA_DIR } = require('./db');

function seed() {
  const users = db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
  if (users === 0) {
    const email = (process.env.ADMIN_EMAIL || 'admin@almountada.ma').toLowerCase();
    let password = process.env.ADMIN_PASSWORD;
    if (!password) {
      password = crypto.randomBytes(9).toString('base64url');
      fs.writeFileSync(path.join(DATA_DIR, 'MOT-DE-PASSE-ADMIN.txt'), `Identifiant : ${email}\nMot de passe : ${password}\n\nChangez ce mot de passe dès la première connexion, puis supprimez ce fichier.\n`, { mode: 0o600 });
      console.log(`Compte administrateur créé : ${email} — mot de passe enregistré dans data/MOT-DE-PASSE-ADMIN.txt`);
    }
    db.prepare('INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)').run(email, 'Administrateur', bcrypt.hashSync(password, 12));
  }

  const posts = db.prepare('SELECT COUNT(*) AS n FROM posts').get().n;
  if (posts === 0) {
    const data = {
      title: { fr: 'Une nouvelle identité. Une ambition qui grandit.', ar: 'هويةٌ جديدة. وطموحٌ يكبر.' },
      excerpt: {
        fr: 'Depuis 2004, une conviction guide notre école. Aujourd’hui, Al Mountada ouvre un nouveau chapitre de son histoire, et son identité visuelle évolue avec elle.',
        ar: 'منذ 2004، تُوجّه مدرستَنا قناعةٌ راسخة. واليوم، تفتح المنتدى فصلًا جديدًا من تاريخها، وتتطوّر هويتها البصرية معها.',
      },
      body: {
        fr: '<p>Depuis 2004, le Groupe Scolaire Al Mountada porte une conviction profonde : l’école ne doit pas seulement préparer les enfants à réussir leurs examens, mais à réussir leur vie.</p><p>Du primaire à l’ouverture du collège en 2007, puis à la création du lycée en 2013, notre école a grandi avec ses élèves, portée par la confiance de générations de familles.</p><p>Aujourd’hui, nous ouvrons un nouveau chapitre : préserver nos fondamentaux, faire évoluer notre projet éducatif et mieux préparer nos élèves aux défis de demain.</p><p>Notre identité visuelle évolue à son tour. Elle exprime ce que nous sommes : une école enracinée dans ses valeurs, exigeante dans sa mission, proche des familles et ouverte sur demain.</p><p><strong>Notre identité évolue. Notre engagement demeure.</strong></p>',
        ar: '<p>منذ 2004، تحمل مجموعة مدارس المنتدى قناعةً راسخة: لا ينبغي للمدرسة أن تُعِدّ الأطفال للنجاح في امتحاناتهم فحسب، بل للنجاح في حياتهم.</p><p>من التعليم الابتدائي، إلى افتتاح السلك الإعدادي سنة 2007، ثم إحداث السلك الثانوي سنة 2013، كبرت مدرستنا مع تلاميذها، بفضل ثقة أجيالٍ من الأسر.</p><p>واليوم، نفتح فصلًا جديدًا: نحافظ على ثوابتنا، ونطوّر مشروعنا التربوي، ونُعِدّ تلاميذنا بشكلٍ أفضل لتحدّيات الغد.</p><p>وتتطوّر هويتنا البصرية بدورها، لتُعبّر عمّا نحن عليه: مدرسةٌ متجذّرة في قيمها، متطلّبة في رسالتها، قريبة من الأسر، ومنفتحة على الغد.</p><p><strong>هويّتنا تتطوّر. والتزامنا ثابت.</strong></p>',
      },
      seo_title: { fr: '', ar: '' },
      seo_description: { fr: '', ar: '' },
    };
    db.prepare("INSERT INTO posts (slug, category, status, published_at, cover, data) VALUES (?, 'general', 'published', date('now'), ?, ?)")
      .run('nouvelle-identite', '/img/og-default.png', JSON.stringify(data));
  }
}

module.exports = { seed };
