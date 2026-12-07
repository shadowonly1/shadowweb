# Sauvegarde et restauration

Trois niveaux complémentaires sont prévus. Les sauvegardes contiennent des **données personnelles** (prospects) : les stocker chiffrées, hors du dépôt Git, avec un accès restreint.

## 1. Neon — restauration à un instant T (recommandé en production)

- Neon conserve l'historique des écritures (durée selon l'offre : vérifier *Settings → Storage → History retention* dans la console Neon).
- En cas d'incident : console Neon → *Branches* → **Restore** à l'horodatage voulu, ou création d'une branche à cet instant pour vérifier les données avant de basculer.
- Bonne pratique : avant toute opération risquée (migration, import), créer une branche Neon de sauvegarde.

## 2. Sauvegarde logique JSON (incluse dans le projet)

Ne nécessite aucun outil PostgreSQL, fonctionne sur n'importe quel poste avec Node.js.

```bash
# Sauvegarde (écrit backups/shadow-AAAA-MM-JJTHH-MM-SS.json)
DATABASE_URL="…" npm run db:backup

# Restauration dans une base VIDE
DATABASE_URL="<base cible>" DIRECT_URL="<base cible>" npm run db:migrate
DATABASE_URL="<base cible>" DIRECT_URL="<base cible>" npm run db:restore -- backups/shadow-….json
```

- La restauration se fait dans une transaction : en cas d'erreur, rien n'est écrit.
- Elle refuse une base qui contient déjà des données ; `--force` vide d'abord les tables (à n'utiliser qu'en connaissance de cause).
- Les compteurs de limitation de fréquence ne sont pas sauvegardés (données temporaires).

**Procédure testée** (voir `RAPPORT-VERIFICATION.md`) : sauvegarde d'une base contenant comptes, projets, traductions, prospects, notes et journal → restauration dans une base neuve migrée → nombres de lignes identiques pour toutes les tables et empreinte MD5 des slugs identique ; une seconde restauration sur la base non vide est bien refusée.

Fréquence conseillée : hebdomadaire, plus avant chaque mise en production importante. Exemple de tâche planifiée (poste ou serveur d'administration) :

```bash
0 2 * * 1 cd /chemin/shadow-design && DATABASE_URL="…" npm run db:backup -- /chemin/securise/backups
```

## 3. pg_dump (outil standard PostgreSQL)

```bash
pg_dump "$DIRECT_URL" --format=custom --no-owner --file=shadow-$(date +%F).dump
pg_restore --no-owner --dbname="<base cible vide>" shadow-AAAA-MM-JJ.dump
```

Utiliser une version de `pg_dump` égale ou supérieure à celle du serveur Neon.

## 4. Fichiers

- **Cloudinary** : les médias sont hébergés par Cloudinary (redondance assurée par le service). Pour une copie locale, utiliser l'export de la médiathèque Cloudinary ou son API d'archivage (`generate_archive`) sur le dossier `CLOUDINARY_FOLDER`.
- **Serveur Node.js sans Cloudinary** : sauvegarder le dossier `storage/` (médias publics et pièces jointes privées) en même temps que la base.

## 5. Test de restauration périodique

Une fois par trimestre :

1. Créer une base de test (branche Neon vide ou base locale).
2. Y restaurer la dernière sauvegarde (`db:migrate` puis `db:restore`).
3. Lancer le site sur cette base (`npm run dev`) et vérifier : connexion au CMS, projets publiés, prospects.
4. Consigner la date et le résultat.
