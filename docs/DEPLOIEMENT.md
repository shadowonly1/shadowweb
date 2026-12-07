# Mise en production

Cible recommandée : **Vercel + Neon (PostgreSQL) + Cloudinary + Resend**. Une alternative serveur Node.js est décrite en fin de document.

## 1. Base de données — Neon

1. Créer un projet sur neon.tech (région la plus proche de l'hébergement Vercel, ex. `eu-central-1` / Francfort).
2. Créer une base `shadow`.
3. Récupérer deux chaînes de connexion :
   - **Pooled** (hôte contenant `-pooler`) → `DATABASE_URL`
   - **Direct** → `DIRECT_URL` (utilisée pour les migrations et le seed)
4. Activer la conservation de l'historique (restauration à un instant T) — voir `SAUVEGARDE.md`.

## 2. Médias — Cloudinary

1. Créer un compte, noter `Cloud name`, `API key`, `API secret` (Settings → API Keys).
2. Aucun preset n'est nécessaire : les téléversements du CMS sont **signés par le serveur** et limités aux formats JPG, PNG, WEBP, AVIF, GIF, MP4, WEBM, PDF.
3. Les pièces jointes des prospects sont stockées en mode `authenticated` (non publiques) ; le CMS génère des liens signés valables 5 minutes.

## 3. Emails — Resend

1. Créer un compte, ajouter et **vérifier le domaine** d'envoi (enregistrements DNS fournis par Resend).
2. Créer une clé API → `RESEND_API_KEY`.
3. `EMAIL_FROM="Shadow Design <hello@votre-domaine>"`.
4. L'adresse qui reçoit les demandes se règle dans *Shadow CMS → Paramètres → Coordonnées* (repli : `ADMIN_NOTIFICATION_EMAIL`).

Sans Resend, le site fonctionne : les demandes sont enregistrées dans le CMS, mais aucun email n'est envoyé.

## 4. Vercel

1. Pousser le code sur un dépôt Git **privé** (le fichier `.env` est ignoré).
2. Importer le dépôt dans Vercel. Le fichier `vercel.json` définit :
   - la commande de build `npm run vercel-build` (migrations puis `next build`) ;
   - le cron quotidien `GET /api/cron/purge-leads` (03:00 UTC).
3. Renseigner les variables d'environnement (Production **et** Preview) :

```
NEXT_PUBLIC_SITE_URL=https://www.votre-domaine
DATABASE_URL=…            (pooled)
DIRECT_URL=…              (direct)
AUTH_SECRET=…             (openssl rand -base64 32)
CLOUDINARY_CLOUD_NAME=…
CLOUDINARY_API_KEY=…
CLOUDINARY_API_SECRET=…
CLOUDINARY_FOLDER=shadow-design
RESEND_API_KEY=…
EMAIL_FROM=Shadow Design <hello@votre-domaine>
IP_HASH_SALT=…            (openssl rand -hex 16)
CRON_SECRET=…             (openssl rand -hex 24)
```

4. Déployer. Le premier build crée les tables.
5. Créer le compte Super Admin et les contenus initiaux depuis votre poste, avec les URL Neon de production :

```bash
DATABASE_URL="…" DIRECT_URL="…" SEED_ADMIN_EMAIL="…" SEED_ADMIN_PASSWORD="…" SEED_DEMO_CONTENT=false npm run db:seed
```

   `SEED_DEMO_CONTENT=false` évite d'injecter la démonstration en production (conseillé si vos projets réels sont prêts).

## 5. Domaine et SSL

1. Vercel → Project → Settings → Domains : ajouter `votre-domaine` et `www.votre-domaine`.
2. Chez le registrar : enregistrements indiqués par Vercel (A `76.76.21.21` pour l'apex et CNAME `cname.vercel-dns.com` pour `www`, à confirmer dans l'interface Vercel).
3. Le certificat SSL est émis automatiquement.
4. Mettre à jour `NEXT_PUBLIC_SITE_URL`, puis redéployer.
5. Déclarer le site dans Google Search Console et soumettre `https://www.votre-domaine/sitemap.xml`.

## 6. Contrôles après déploiement

```bash
npm run smoke -- https://www.votre-domaine
```

Puis manuellement :

- [ ] Connexion à `/admin`, changement du mot de passe initial (*Mon compte*).
- [ ] *Paramètres → État des services* : base, Cloudinary, emails et purge au vert.
- [ ] Envoi d'une demande test depuis `/fr/contact` → prospect visible dans le CMS, email reçu.
- [ ] Téléversement d'une image dans *Médias*.
- [ ] Désactivation du contenu de démonstration une fois les projets réels publiés.

## 7. Mises à jour

- Modification du schéma : éditer `src/db/schema.ts` → `npm run db:generate` → commiter le dossier `drizzle/` → déployer (les migrations s'appliquent au build).
- Dépendances : `npm outdated`, mettre à jour, puis `npm run typecheck && npm test && npm run build` avant de pousser.

## Alternative : serveur Node.js (VPS)

```bash
# Sur le serveur (Node 22, PostgreSQL 15+, Nginx)
git clone <dépôt> shadow-design && cd shadow-design
npm ci
cp .env.example .env   # renseigner les variables ; AUTH_TRUST_HOST=true
npm run db:migrate && npm run db:seed
npm run build
npm start -- -p 3000   # à superviser avec systemd ou pm2
```

- Placer Nginx en reverse proxy (HTTPS via Let's Encrypt) et transmettre `X-Forwarded-For`.
- Sans Cloudinary, les fichiers sont stockés dans `storage/` : inclure ce dossier dans les sauvegardes.
- Remplacer le cron Vercel par une tâche système :
  `0 3 * * * curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://votre-domaine/api/cron/purge-leads`
