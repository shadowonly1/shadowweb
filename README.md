# Shadow Design — site officiel & Shadow CMS

**We Design. We Build. We Innovate.**
Site bilingue (FR / EN) du studio créatif et technologique **Shadow Design** (fondateur & CEO : Elimane BA), avec portfolio, journal, formulaire de projet et **Shadow CMS**, l'espace d'administration privé.

Direction artistique : *Cinematic Digital Experience* (bleu nuit, lumières bleues, collages de réalisations, grandes typographies), dans le respect du logo officiel.

---

## Sommaire

1. [Fonctionnalités](#fonctionnalités)
2. [Stack technique](#stack-technique)
3. [Démarrage en local](#démarrage-en-local)
4. [Variables d'environnement](#variables-denvironnement)
5. [Scripts](#scripts)
6. [Structure du projet](#structure-du-projet)
7. [Écarts et choix par rapport au cahier des charges](#écarts-et-choix-par-rapport-au-cahier-des-charges)
8. [Avant la mise en production](#avant-la-mise-en-production)
9. [Documentation complémentaire](#documentation-complémentaire)

---

## Fonctionnalités

**Site public (FR / EN)**

- Accueil cinématique : hero « WE DESIGN. WE BUILD. WE INNOVATE. », collage des projets mis en avant, expertises, Selected Works, process en 5 étapes, technologies, fondateur, témoignages (uniquement validés), CTA.
- Studio, Services (liste + 6 pages détaillées), Projets (portfolio filtrable + études de cas avec galerie plein écran), Journal (articles, catégories), Contact (formulaire de projet, coordonnées, WhatsApp), pages légales.
- URL localisées : `/fr/projets` ↔ `/en/projects`, `/fr/journal` ↔ `/en/insights`, slugs traduits pour chaque contenu ; le sélecteur de langue ouvre la page équivalente, avec repli vers la liste si la traduction manque.
- Motion design : révélations progressives, parallaxe, transitions de page, survols, menu mobile animé, défilement fluide (Lenis) — tout est désactivé si `prefers-reduced-motion`.
- SEO : métadonnées uniques, canoniques, `hreflang` (fr, en, x-default), Open Graph / Twitter, `sitemap.xml`, `robots.txt`, données structurées (ProfessionalService, Service, CreativeWork, BlogPosting, BreadcrumbList).
- Mesure d'audience au choix : Plausible ou Umami (sans cookie) ou GA4 (chargé seulement après consentement).

**Formulaire de projet**

Validation client + serveur (Zod), pot de miel, délai minimal de saisie, limitation de fréquence (5 demandes/heure/IP, IP anonymisée), pièces jointes contrôlées (3 fichiers, 4 Mo, extension + type MIME + signature binaire) et stockées en **privé**, enregistrement du prospect + historique, notification à l'administrateur et confirmation au prospect (Resend), message de confirmation sans donnée sensible.

**Shadow CMS (`/admin`)**

| Module | Contenu |
| --- | --- |
| Tableau de bord | Demandes (nouvelles, du mois, gagnées), contenus publiés, témoignages à valider, activité récente |
| Projets | Création, édition FR/EN, aperçu (draft mode), publication, dépublication, archivage, suppression confirmée, mise en avant, confidentialité, galerie ordonnée |
| Services | Édition FR/EN, ordre d'affichage, icône, visuel, statut |
| Articles | Éditeur Markdown avec aperçu, catégories, brouillons, publication programmée, SEO |
| Prospects | Recherche, filtres, statuts (New → Won/Lost), notes internes, historique, pièces jointes (liens signés 5 min), export CSV, suppression (droit à l'effacement) |
| Témoignages | Publication possible uniquement avec « accord écrit du client obtenu » (validation horodatée) |
| Médias | Téléversement direct vers Cloudinary (signé), textes alternatifs FR/EN, dossiers, suppression |
| Traductions | Traductions manquantes + textes institutionnels du site (accueil, studio, fondateur, pages légales) |
| SEO | Titres, descriptions, image de partage, noindex des pages fixes ; contenus sans description |
| Utilisateurs | Comptes et rôles (Super Admin, Editor, Manager) ; impossible de supprimer le dernier Super Admin |
| Paramètres | Coordonnées, réseaux, logo, fondateur, formulaire, technologies, analytics, contenu démo, durée de conservation |
| Journal d'activité | Traçabilité des connexions, publications, modifications, exports, suppressions |

Les permissions sont **vérifiées côté serveur** sur chaque page, Server Action et route ; masquer un bouton n'est jamais une mesure de sécurité.

## Stack technique

| Couche | Choix |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) · React 19 · TypeScript 5 |
| Styles | Tailwind CSS 4 (design system dans `src/app/globals.css`) |
| Animations | GSAP + ScrollTrigger (chargés en différé), Framer Motion (portfolio, galerie), Lenis, animations CSS pour le hero |
| Données | PostgreSQL (Neon) · **Drizzle ORM** + migrations SQL versionnées |
| Validation | Zod 4 |
| Authentification | Auth.js v5 (identifiants + JWT, sessions de 8 h, rôle relu en base à chaque requête) |
| Emails | Resend |
| Médias | Cloudinary (publics) + Cloudinary `authenticated` (pièces jointes privées) |
| Hébergement | Vercel (cron quotidien de purge inclus) — compatible serveur Node.js |
| Polices | Space Grotesk, Inter, JetBrains Mono (auto-hébergées via Fontsource) |

## Démarrage en local

Prérequis : **Node.js 20.9+** (22 recommandé) et une base PostgreSQL (Neon gratuit, ou Docker).

```bash
# 1. Dépendances
npm install

# 2. Base de données locale (optionnel si vous utilisez Neon)
docker compose up -d          # PostgreSQL sur localhost:5432

# 3. Configuration
cp .env.example .env          # puis renseigner DATABASE_URL, DIRECT_URL, AUTH_SECRET, SEED_ADMIN_*
#    Avec Docker : DATABASE_URL="postgresql://shadow:shadow@localhost:5432/shadow"

# 4. Schéma + données initiales
npm run db:migrate
npm run db:seed

# 5. Lancer
npm run dev                   # http://localhost:3000  ·  CMS : http://localhost:3000/admin
```

Sans Cloudinary, les médias et pièces jointes sont stockés sur le disque (`storage/`) — pratique en développement. En production sur Vercel, Cloudinary est obligatoire (le système de fichiers n'y est pas persistant).

## Variables d'environnement

Toutes sont documentées dans [`.env.example`](./.env.example). Aucun secret n'est exposé au navigateur (seule `NEXT_PUBLIC_SITE_URL` est publique).

| Variable | Rôle | Obligatoire |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | URL publique (SEO, sitemap, emails) | Oui |
| `DATABASE_URL` / `DIRECT_URL` | Neon : URL « pooled » / URL directe (migrations) | Oui |
| `AUTH_SECRET` | Secret Auth.js (`openssl rand -base64 32`) | Oui |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_NAME`, `SEED_ADMIN_PASSWORD` | Premier compte Super Admin | Au seed |
| `SEED_DEMO_CONTENT` | `true` = projets/articles de démonstration | Au seed |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER` | Médias et pièces jointes | En production |
| `RESEND_API_KEY`, `EMAIL_FROM` | Notifications et confirmations | Recommandé |
| `ADMIN_NOTIFICATION_EMAIL` | Destinataire de secours des demandes | Non |
| `IP_HASH_SALT` | Sel d'anonymisation des IP | Recommandé |
| `CRON_SECRET` | Protection du cron de purge | En production |

## Scripts

| Commande | Effet |
| --- | --- |
| `npm run dev` / `build` / `start` | Développement / build / production |
| `npm run typecheck` | Génère les types de routes puis vérifie TypeScript |
| `npm test` | Tests unitaires (Vitest) |
| `npm run smoke -- https://votre-domaine` | Vérification rapide des routes FR/EN, sitemap, robots, hreflang |
| `npm run db:generate` | Génère une migration après modification de `src/db/schema.ts` |
| `npm run db:migrate` | Applique les migrations |
| `npm run db:seed` | Compte admin, services, catégories, démo (idempotent) |
| `npm run db:backup` / `db:restore` | Sauvegarde / restauration logique JSON |
| `npm run db:studio` | Explorateur de base (Drizzle Studio) |

## Structure du projet

```
src/
  app/
    (site)/[lang]/…      Site public bilingue (accueil, studio, services, projects, insights, contact, légal)
    admin/               Shadow CMS (login + (panel)/… modules) et routes privées (pièces jointes, export CSV)
    api/                 Auth.js, aperçu (draft mode), cron de purge
    media-files/         Médias locaux (mode sans Cloudinary)
    sitemap.ts, robots.ts, icon.png
  components/
    site/                Composants du site (Header, Footer, ProjectCard, ContactForm, Gallery…)
    admin/               Composants du CMS (formulaires, médiathèque, sélecteur de médias…)
    motion/              Animations (Reveal, Parallax, HeroTitle, SmoothScroll)
  db/                    Schéma Drizzle + connexion
  i18n/                  Routage FR/EN, dictionnaires, textes institutionnels par défaut
  lib/                   Utilitaires, validation, contrôle des fichiers
  server/                Accès données, sécurité (guard, permissions, rate limit), stockage, emails, SEO, Server Actions
  proxy.ts               Routage des langues (ex-middleware)
drizzle/                 Migrations SQL versionnées
scripts/                 migrate, seed, backup, restore, smoke
tests/                   Tests unitaires
docs/                    Déploiement, sauvegarde, guide du CMS, rapport de vérification
```

## Écarts et choix par rapport au cahier des charges

- **ORM : Drizzle au lieu de Prisma.** Choix validé pendant la réalisation. Même rôle (accès typé + migrations), sans moteur binaire : démarrages à froid plus rapides sur Vercel, et projet intégralement compilé et testé contre une vraie base PostgreSQL pendant le développement.
- **Logo sur fond sombre.** Le logo officiel n'est ni recoloré ni redessiné : sur le site sombre, il est posé sur une plaque claire. Dès qu'une déclinaison approuvée pour fond sombre existe, il suffit de la sélectionner dans *Paramètres → Identité*.
- **Contenus de démonstration.** Sept projets et deux articles fictifs (marques inventées) sont fournis pour présenter la mise en page. Ils portent un badge « Démo », sont exclus du sitemap et marqués `noindex`. Aucun témoignage, client, chiffre ou résultat fictif n'est présenté comme réel.
- **Textes institutionnels.** Rédigés à partir du cahier des charges et modifiables sans code (*Traductions → Textes du site*). Les pages légales contiennent des champs `[à compléter]` (raison sociale, NINEA, RCCM, hébergeur…).
- **Espace client** : hors périmètre, comme prévu au §19.2.

## Avant la mise en production

1. Remplacer les contenus de démonstration par des projets réels, puis décocher *Paramètres → Afficher le contenu de démonstration*.
2. Compléter les pages légales et les coordonnées (email, téléphone, WhatsApp, réseaux).
3. Ajouter la photo professionnelle d'Elimane BA (*Paramètres → Fondateur*).
4. Configurer Cloudinary, Resend (domaine d'envoi vérifié) et `CRON_SECRET`.
5. Changer le mot de passe du compte Super Admin créé par le seed.
6. Choisir l'outil d'analytics.

## Documentation complémentaire

- [docs/DEPLOIEMENT.md](./docs/DEPLOIEMENT.md) — mise en production Vercel + Neon + Cloudinary + Resend, domaine, alternative serveur Node.js
- [docs/SAUVEGARDE.md](./docs/SAUVEGARDE.md) — sauvegardes et restauration (procédure testée)
- [docs/GUIDE-CMS.md](./docs/GUIDE-CMS.md) — guide d'utilisation de Shadow CMS
- [docs/RAPPORT-VERIFICATION.md](./docs/RAPPORT-VERIFICATION.md) — tests réalisés, mesures Lighthouse, critères de recette
