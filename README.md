# Site web du Groupe Scolaire Al Mountada (FR / AR)

Site institutionnel bilingue (français et arabe), avec un back-office complet.

- **Pages** : Accueil, À propos, Maternelle & Primaire, Collège, Lycée, Actualités (blog), Agenda, Contact (avec 3 cartes Google Maps) et Pré-inscription.
- **Back-office** (`/admin`) :
  - textes FR/AR, images, vidéos, liens, ordre et visibilité de chaque section ;
  - méta-titres, méta-descriptions et image de partage de chaque page ;
  - blog, agenda, pages libres et médiathèque ;
  - adresses et réseaux sociaux ;
  - pré-inscriptions avec suivi, filtres et **export Excel** ;
  - comptes administrateurs.
- **Technique** : Node.js 22 + Express, base SQLite (un seul fichier `data/almountada.db`) et fichiers téléversés dans `uploads/`.
- **SEO** : rendu côté serveur, `sitemap.xml`, `robots.txt`, balises hreflang FR/AR, Open Graph et données structurées « School ».

---

## 1. Installation sur un VPS Hostinger (méthode recommandée : Docker)

### Prérequis
- Un VPS Hostinger sous **Ubuntu 22.04 ou 24.04**. Le modèle « Ubuntu 24.04 with Docker » convient parfaitement.
- Un nom de domaine (ex. `almountada.ma`), avec deux **enregistrements A** qui pointent vers l'adresse IP du VPS :
  - `@` vers l'IP du VPS ;
  - `www` vers l'IP du VPS.
  - Ces enregistrements se créent dans hPanel > Domaines > DNS.

### Étapes

1. **Se connecter au VPS**, depuis le Terminal de hPanel ou en SSH :
   ```bash
   ssh root@IP_DU_VPS
   ```

2. **Installer Docker** (inutile si le modèle Docker est déjà installé) :
   ```bash
   curl -fsSL https://get.docker.com | sh
   ```

3. **Envoyer le site sur le serveur.** Depuis votre ordinateur :
   ```bash
   scp almountada-site.zip root@IP_DU_VPS:/opt/
   ```
   Puis, sur le VPS :
   ```bash
   cd /opt && apt-get install -y unzip && unzip almountada-site.zip && cd almountada-site
   ```

4. **Configurer** :
   ```bash
   cp .env.example .env
   nano .env
   ```
   Renseignez au minimum :
   - `DOMAIN` et `SITE_URL` ;
   - `ADMIN_EMAIL` et `ADMIN_PASSWORD` ;
   - `SESSION_SECRET` : générez-le avec `openssl rand -hex 32`.

5. **Démarrer** :
   ```bash
   docker compose up -d --build
   ```
   Le certificat HTTPS est obtenu automatiquement en une minute environ.

6. **Ouvrir** `https://votre-domaine/admin` et vous connecter avec l'e-mail et le mot de passe définis dans `.env`.
   Ensuite, dans **Comptes et mot de passe**, changez le mot de passe.

> Pare-feu : si le pare-feu de hPanel est activé, autorisez les ports **80** et **443**.

### Commandes utiles
| Action | Commande |
|---|---|
| Voir les journaux | `docker compose logs -f app` |
| Redémarrer | `docker compose restart` |
| Arrêter | `docker compose down` |
| Mettre à jour le code | remplacer les fichiers (sauf `data/`, `uploads/`, `.env`) puis `docker compose up -d --build` |

---

## 2. Installation sans Docker (Node.js + Nginx)

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && apt-get install -y nodejs build-essential nginx
cd /opt/almountada-site && npm ci --omit=dev
cp .env.example .env && nano .env
npm i -g pm2 && pm2 start ecosystem.config.js && pm2 save && pm2 startup
```

Configurez ensuite Nginx en reverse proxy vers `http://127.0.0.1:3000` :
- ajoutez `client_max_body_size 120M;` ;
- ajoutez `proxy_set_header X-Forwarded-Proto $scheme;`.

Puis activez le HTTPS avec `certbot --nginx`.

---

## 3. Sauvegardes

Tout le contenu du site se trouve dans deux dossiers : **`data/`** (la base de données) et **`uploads/`** (les images, vidéos et PDF).

Pour sauvegarder :
```bash
sh scripts-sauvegarde.sh
```
Les archives sont rangées dans `sauvegardes/` et conservées 30 jours.

Pour planifier une sauvegarde chaque nuit :
```bash
crontab -e
# ajouter : 0 3 * * * cd /opt/almountada-site && sh scripts-sauvegarde.sh
```
Pensez à copier régulièrement ces sauvegardes hors du serveur. Les sauvegardes automatiques du VPS Hostinger sont aussi recommandées.

---

## 4. Utiliser le back-office

| Menu | Ce que vous pouvez faire |
|---|---|
| **Pages du site** | Modifier chaque section de chaque page en FR et en AR : textes, images, vidéos, boutons, ordre, visible ou masqué, méta-titre et méta-description. La section « Sections supplémentaires » permet d'ajouter des blocs libres sur n'importe quelle page. |
| **Actualités (blog)** | Créer des articles (texte enrichi, vidéo, galerie photos, catégorie par cycle), en brouillon ou publiés, avec leur propre SEO. |
| **Agenda** | Créer des événements (date, heure, lieu, vidéo). Ils passent automatiquement dans « Événements passés » une fois la date dépassée. |
| **Pages libres** | Créer de nouvelles pages (ex. « Règlement intérieur ») et les ajouter au menu. |
| **Médiathèque** | Téléverser des images, vidéos MP4 ou PDF. Un fichier téléversé apparaît ensuite dans la liste de suggestions de chaque champ image ou vidéo. |
| **Pré-inscriptions** | Consulter les demandes, les filtrer (établissement, niveau, statut, dates), suivre chaque famille (statut et note interne) et **télécharger en Excel** (les filtres actifs sont appliqués à l'export). |
| **Réglages généraux** | Adresses, téléphones, e-mails et cartes Google Maps des 3 établissements ; réseaux sociaux ; texte du pied de page ; e-mails qui reçoivent une alerte à chaque nouvelle demande (nécessite la configuration SMTP dans `.env`). |

**Vidéos** : collez simplement un lien YouTube ou Vimeo, ou téléversez un fichier MP4.

**Cartes** : le champ « Adresse pour la carte Google Maps » accepte une adresse ou des coordonnées GPS au format `33.5731,-7.5898`. Les coordonnées sont plus précises.

**Liens internes** : écrivez `/contact`, `/pre-inscription`, etc. La langue (`/fr` ou `/ar`) est ajoutée automatiquement.

---

## 5. Structure du projet

```
server.js              démarrage du serveur
src/schema.js          définition des pages, sections et champs (textes par défaut)
src/routes/public.js   pages publiques FR/AR, formulaire de pré-inscription
src/routes/admin.js    back-office
views/                 gabarits (site et back-office)
public/                CSS, JS, logos, favicons, images par défaut
data/                  base de données SQLite (créée au démarrage)
uploads/               fichiers téléversés
```
