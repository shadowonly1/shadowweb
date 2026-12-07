# Guide d'utilisation — Shadow CMS

Adresse : `https://votre-domaine/admin` · Sessions de 8 heures · Après 5 mots de passe erronés, le compte est bloqué 15 minutes.

## Rôles

| Rôle | Peut… |
| --- | --- |
| **Super Admin** | Tout : contenus, prospects, utilisateurs, paramètres, journal d'activité, suppression de prospects |
| **Editor** | Projets, services, articles, témoignages, médias, traductions, SEO |
| **Manager** | Tableau de bord et prospects (statuts, notes, export) |

Le menu n'affiche que les sections autorisées, et le serveur refuse toute action hors du rôle.

## Publier un projet (étude de cas)

1. *Projets → + Nouveau projet*.
2. Onglet **Français** (obligatoire) : titre, résumé, puis les sections de l'étude de cas (contexte, problématique, objectifs, approche, solution, résultats). Le slug se génère depuis le titre si vous le laissez vide.
3. Onglet **English** : même chose. Laissez le titre vide si la traduction n'est pas prête ; un point rouge le signale.
4. **Visuels** : image principale + galerie (flèches ← → pour l'ordre).
5. **Publication** : catégorie, « Mettre en avant » (apparaît dans *Selected Works* et le collage du hero), « Projet confidentiel » (jamais affiché publiquement).
6. **Informations** : nom du client — cochez « Publication du nom autorisée » uniquement avec l'accord du client ; sinon « Client confidentiel » est affiché.
7. *Enregistrer*, puis **Aperçu FR / EN** pour relire, puis **Publier**.

Règles éditoriales : pas de chiffre ni de résultat non vérifié ; les projets de démonstration gardent la case « Contenu de démonstration ».

Dépublier repasse le projet en brouillon (retiré du site immédiatement) ; Archiver le retire du site en le conservant ; Supprimer est définitif.

## Services

Six services sont fournis. L'ordre de la liste est celui du site (flèches ↑ ↓). Pour chaque langue : accroche, présentation, besoins couverts et livrables (un élément par ligne), approche (Markdown).

## Articles (Journal)

- Éditeur Markdown avec onglet **Aperçu** (rendu identique au site).
- **Publication programmée** : statut « Publié / programmé » + date future → l'article apparaît automatiquement à cette date (heure de Dakar).
- Catégories : bloc à droite de la liste des articles.

## Prospects

- Chaque demande du formulaire crée un prospect au statut **New** (et un email de notification si Resend est configuré).
- Statuts : New → Contacted → Qualified → Proposal Sent → Won / Lost. Chaque changement est historisé.
- **Notes internes** : comptes rendus d'appel, prochaines étapes (jamais visibles du prospect).
- Pièces jointes : cliquer génère un lien sécurisé valable 5 minutes (chaque consultation est journalisée).
- **Exporter (CSV)** : respecte les filtres en cours ; s'ouvre dans Excel (séparateur « ; »).
- **Supprimer** (Super Admin) : efface toutes les données du prospect, à utiliser notamment pour une demande de suppression.
- Les prospects inactifs au-delà de la durée de conservation (*Paramètres*) sont purgés automatiquement chaque nuit.

## Témoignages

Un témoignage ne peut être **publié** que si la case « Accord écrit du client obtenu » est cochée (la validation est horodatée et attribuée). L'organisation n'est affichée que si « Afficher l'organisation » est coché. Tant qu'aucun témoignage n'est publié, la section est masquée sur le site.

## Médias

- Glisser ou choisir des fichiers (JPG, PNG, WEBP, AVIF, GIF, MP4, WEBM, PDF).
- Renseigner le **texte alternatif** FR et EN des images informatives (accessibilité et SEO).
- Supprimer un média le retire des contenus qui l'utilisent.

## Traductions

- **Traductions manquantes** : liste des projets, services et articles incomplets, avec lien direct.
- **Textes du site** : textes de l'accueil, du studio, du fondateur et des pages légales en FR et EN. Un champ vide reprend le texte par défaut (affiché en gris). Les pages légales acceptent le Markdown ; complétez les mentions `[à compléter]`.

## SEO

- Pages fixes (accueil, studio…) : titre (≤ 70 caractères), description (≤ 170), image de partage, noindex.
- Projets, services et articles : bloc **SEO** dans chaque formulaire (par défaut : titre et résumé).
- La colonne de droite liste les contenus publiés sans description SEO.

## Paramètres (Super Admin)

- **État des services** : vérifie Cloudinary, l'envoi d'emails et la purge automatique.
- Coordonnées (l'email de réception des demandes n'est jamais affiché), WhatsApp (vide = bouton masqué), réseaux sociaux.
- Identité : logo officiel et déclinaison approuvée pour fond sombre.
- Formulaire : téléphone obligatoire ou non, fourchettes de budget et délais (FR / EN).
- Technologies affichées sur l'accueil.
- Mesure d'audience : Plausible / Umami (sans cookie) ou GA4 (bannière de consentement automatique).
- **Afficher le contenu de démonstration** : à décocher dès que les projets réels sont en ligne.

## Utilisateurs et sécurité

- Créer un compte avec un mot de passe provisoire (12 caractères min., majuscule, minuscule, chiffre) transmis par un canal sûr ; l'utilisateur le change dans *Mon compte*.
- Désactiver un compte coupe son accès immédiatement.
- Il reste toujours au moins un Super Admin actif.
- *Journal d'activité* : connexions (réussies, échouées, bloquées), publications, modifications, exports, suppressions.
