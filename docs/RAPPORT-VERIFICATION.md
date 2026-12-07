# Rapport de vérification — v1.0 (21 novembre 2026)

Environnement de test : build de production (`next build` + `next start`), Node.js 22, PostgreSQL 18 local, navigateur Chrome (Playwright) en 1440 × 900 et 390 × 844. Cloudinary et Resend **n'étaient pas configurés** : les fichiers ont été stockés en mode local et les emails ignorés proprement (voir « Limites »).

## 1. Build et tests automatisés

| Contrôle | Résultat |
| --- | --- |
| `npm run typecheck` (TypeScript strict) | ✓ aucune erreur |
| `npm run build` (Next.js 16, Turbopack) | ✓ pages publiques prérendues (SSG + ISR 5 min), détails en ISR à la demande |
| `npm test` (Vitest) — 22 tests | ✓ routage bilingue, normalisation des chemins, validation du formulaire, slugs, mots de passe, permissions par rôle, contrôle des pièces jointes (signature binaire, extension, nombre, taille) |
| `npm run smoke` — 26 contrôles | ✓ routes FR/EN, redirections, 404, sitemap (30 URL, démo exclue), robots, hreflang |
| Migrations + seed (deux exécutions) | ✓ idempotent |

## 2. Parcours vérifiés dans le navigateur

| Parcours | Résultat |
| --- | --- |
| 16 pages publiques FR/EN (dont slugs traduits et 404) | ✓ statut attendu, **0 erreur console**, canonique + hreflang fr/en/x-default, sélecteur de langue vers la page équivalente |
| Formulaire : saisie invalide | ✓ message global + erreurs par champ, focus sur le message, **saisie conservée** |
| Formulaire : demande valide avec PDF | ✓ prospect créé (statut New, consentement horodaté, service et budget, IP anonymisée), pièce jointe stockée en privé, historique « Demande reçue » |
| Accès `/admin/*` sans session | ✓ redirection vers la connexion |
| Prospect : statut + note + historique | ✓ |
| Pièce jointe (Super Admin) | ✓ téléchargement 200 `application/pdf`, consultation journalisée |
| Export CSV | ✓ |
| Médiathèque : téléversement | ✓ (mode local) |
| Projet : création FR/EN + image, publication | ✓ pages publiques FR et EN en 200 |
| Projet : dépublication | ✓ page publique en 404 immédiatement, statut du formulaire synchronisé |
| Projet : slug en double / champ invalide | ✓ refus avec message, saisie conservée |
| Création des comptes Editor et Manager | ✓ |
| Manager | ✓ Prospects accessibles · Projets et Utilisateurs refusés · export 200 |
| Editor | ✓ Projets accessibles · Prospects et Paramètres refusés · export **403** |
| Connexion : mots de passe erronés | ✓ message générique, puis blocage « Trop de tentatives » après 5 échecs |
| Menu mobile | ✓ ouverture animée, fermeture par Échap, piège de focus |
| `prefers-reduced-motion: reduce` | ✓ aucune animation, contenu visible d'emblée, défilement natif |
| Mouvement normal | ✓ défilement fluide actif, révélations au défilement |

## 3. Performance, accessibilité, SEO (Lighthouse 12, profil mobile simulé 4G lente)

| Page | Perf. | Access. | Bonnes prat. | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| /fr | 83 | 100 | 100 | 100 | 3.5 s | 330 ms | 0 |
| /en/studio | 91 | 100 | 100 | 100 | 3.0 s | 190 ms | 0.002 |
| /fr/services/developpement-web | 92 | 100 | 100 | 100 | 3.2 s | 60 ms | 0 |
| /fr/projets | 91 | 100 | 100 | 100 | 3.3 s | 110 ms | 0.002 |
| /fr/projets/kora-roasters-identite | 91 | 100 | 100 | 69* | 3.3 s | 40 ms | 0 |
| /fr/journal/design-et-code-ensemble | 93 | 100 | 100 | 69* | 3.1 s | 70 ms | 0 |
| /en/contact | 93 | 100 | 100 | 100 | 3.0 s | 40 ms | 0.001 |

Accueil en profil **desktop** : performance 99, LCP 0,9 s.

\* SEO 69 sur ces deux pages = `noindex` **volontaire** des contenus de démonstration. Les vrais projets et articles sont indexables.

L'accueil mobile (83) reste sous l'objectif de 90 : c'est la page la plus riche (collage de visuels, animations). Optimisations déjà appliquées : hero animé en CSS pur, GSAP et Lenis chargés après le premier affichage, animation d'entrée uniquement sous la ligne de flottaison, Framer Motion limité au portfolio et à la galerie. Mesures réalisées en local, sans CDN : elles sont à refaire en production (Vercel Edge + images Cloudinary optimisées), comme prévu au §13.1.

Corrections faites pendant la recette : erreur d'hydratation sur les URL françaises réécrites, statut de formulaire désynchronisé après publication, connexions réussies comptées dans la limite de tentatives, médias locaux non servis en production, saut de niveau de titres, bouton d'en-tête visible sur mobile.

## 4. Sauvegarde et restauration

Sauvegarde JSON d'une base peuplée (3 comptes, 8 projets, 16 traductions, prospects, notes, 29 entrées de journal) → restauration dans une base neuve migrée → **nombres de lignes identiques** et **empreinte MD5 des slugs identique**. Une seconde restauration sur la base non vide est refusée comme prévu.

## 5. Critères de recette (§18 du cahier des charges)

| N° | Critère | Statut |
| --- | --- | --- |
| 1 | Pages publiques accessibles | ✓ Vérifié (FR et EN) |
| 2 | Logo correctement intégré | ✓ Fond sombre : plaque claire, sans recoloration · fond clair : connexion CMS |
| 3 | Responsive | ✓ Vérifié en mobile (390 px) et desktop (1440 px) · tablette à contrôler visuellement |
| 4 | Animations fluides et accessibles | ✓ Clavier, Échap, réduction des animations · tactile : défilement natif |
| 5 | Projets administrables | ✓ Créer, modifier, publier, dépublier (archivage : même mécanisme) |
| 6 | Traductions opérationnelles | ✓ Pages équivalentes et slugs traduits |
| 7 | Le formulaire crée un lead | ✓ Vérifié en base |
| 8 | Notifications envoyées | ◐ Code prêt et repli vérifié · **à tester avec la clé Resend de production** |
| 9 | Rôles respectés | ✓ Vérifié pour les 3 profils, côté serveur |
| 10 | Médias sécurisés | ✓ Formats, taille, signature binaire, accès privé (mode local) · **Cloudinary à tester avec les clés réelles** |
| 11 | SEO technique | ✓ Sitemap, robots, métadonnées, hreflang, données structurées |
| 12 | Restauration documentée | ✓ Procédure écrite et testée |

## 6. Limites connues

- Emails (Resend) et stockage Cloudinary non testés en conditions réelles faute de clés ; à valider après configuration (*Paramètres → État des services*, puis une demande test).
- Mesures Lighthouse locales, à refaire en production.
- Vérification visuelle sur tablette, Safari et Firefox à faire pendant la recette du CEO (testé ici avec Chrome).
