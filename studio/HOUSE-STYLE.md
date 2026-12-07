# Shadow Design — House Style

> **Statut : VALIDÉE v1.0 — approuvée par Elimane le 2026-12-04.**
> Toute production (visuel, vidéo, son, post) suit ce document. Toute modification passe par une nouvelle validation.
> Source : extrait du site (`src/app/globals.css`, `src/i18n/dictionaries/fr.ts`), des logos (`public/brand/`) et du film existant (`media/social/`).

---

## 1. Identité

| | |
|---|---|
| **Nom** | Shadow Design |
| **Ce que c'est** | Studio créatif et technologique : branding, UI/UX, web & mobile, logiciels sur mesure, agents IA |
| **Base** | Dakar — « Créé à Dakar. Livré partout. » |
| **Signature** | *Born in the dark. Built to create.* / *Né dans l'ombre. Construit pour créer.* |
| **Manifeste** | We Design. We Build. We Innovate. |
| **Baseline logo** | Design in code, art in pixels |
| **Idée centrale** | L'ombre n'est pas l'opposé de la lumière, c'est son origine. Chaque contenu raconte un passage **de l'ombre à la lumière**. |
| **3 piliers** | **DESIGN** (branding, print, UI/UX) · **DEV** (web, mobile, logiciels) · **AI** (agents, automatisation, data) |

---

## 2. Couleurs

| Rôle | Nom | Hex | Part dans un visuel |
|---|---|---|---|
| Fond principal | Night | `#090C0D` | ~60 % |
| Fond vidéo/social | Void | `#030506` | (remplace Night en vidéo) |
| Fond profond | Deep | `#142326` | dégradés, cartes |
| Secondaire | Petrol | `#26474E` | ~25 % |
| Lumière froide | Electric | `#2F6F78` | halos, reflets |
| Lumière vive | Sky | `#5FB3BA` | lignes, particules |
| **Accent signature** | **Gold** | **`#E5C700`** | **5–10 % max** |
| Gold clair | Gold 2 | `#F2D84A` | survols, éclats |
| Texte | Ice | `#F5F7FA` | titres, sous-titres |
| Texte secondaire | Mist | `#A9C4C6` | légendes, labels |

**Règles**
- Le **gold est la lumière** : un seul point d'accent gold par visuel (un mot, une ligne, le logo).
- Pas de blanc pur en grand aplat, pas de fond clair sauf exception validée.
- Dégradés autorisés : Night → Deep → Petrol. Jamais de dégradé arc-en-ciel.

---

## 3. Typographies

| Usage | Police | Style |
|---|---|---|
| Logotype & mots monumentaux (DESIGN / DEV / AI) | **Orbitron** | Capitales, très espacées (tracking +0.3 em) |
| Titres | **Space Grotesk** | Gras, tracking −0.02 em |
| Texte, sous-titres vidéo, légendes | **Poppins** | Regular/Medium, mot-clé en gold |
| Citations éditoriales | **Cormorant Garamond** | Italique, 500 |
| Labels techniques (« 01 — SHADOW ») | **JetBrains Mono** | Capitales, petite taille, Mist ou Gold |

Maximum **3 polices par visuel**.

---

## 4. Logo

**Versions** (`public/brand/`)
- `shadow-logo-petrol.png` — horizontale : symbole gold + wordmark Ice sur Petrol → **version par défaut des réseaux**.
- `shadow-design-logo.png` — verticale complète avec baseline → print, documents, fonds clairs.
- `shadow-mark.png` / `shadow-design-mark.png` — symbole seul → avatar, filigrane, favicon.

**Règles**
- Sur fond sombre : symbole **Gold** + wordmark **Ice**. Sur fond clair : version verticale Petrol + Gold.
- Zone de protection = largeur du jambage vertical du « D » tout autour.
- Taille minimum : symbole 24 px, logo horizontal 120 px de large.
- Vidéo : le logo apparaît **dans la dernière seconde**, centré, sur fond Void, avec la signature dessous.

**Interdits** : recolorer, déformer, ajouter ombre portée / contour / 3D, poser sur une image chargée sans voile sombre, retaper « SHADOW » dans une autre police, supprimer la barre du « A ».

---

## 5. Ton de voix

- **Image directrice** : ombre → lumière. Mots de la maison : *ombre, lumière, naître, forger, construire, révéler*.
- **Phrases courtes.** Rythme de manifeste. Une idée par phrase.
- **Vouvoiement** en français. Bilingue FR / EN (FR en premier).
- **Concret** : ce qu'on fait, pour qui, avec quel résultat. Aucune promesse non tenable (valeur « Transparence » du studio).
- **Fierté locale sans folklore** : Dakar comme base, le monde comme terrain.

| ✅ On écrit | ❌ On n'écrit pas |
|---|---|
| « Votre idée attend dans l'ombre. » | « La meilleure agence du Sénégal !!! » |
| « Nous transformons l'imagination en infrastructure. » | « Solutions innovantes et disruptives 360° » |
| « Livré en 6 semaines » (si vrai) | Chiffres, prix, avis ou clients inventés |

Emojis : 0 à 1 par post, jamais dans les titres.

---

## 6. Style visuel & photo

- **Low-key cinématique** : image à 70–80 % sombre, **une seule source de lumière** (teal ou gold).
- Matières : grain fin, poussière lumineuse, particules, reflets sur verre et écrans.
- Sujets : vrais écrans de projets, mains au travail, formes géométriques (triangles, prismes), circuits lumineux, Dakar la nuit.
- Mise en page : collages et tirages photo inclinés (style « polaroid » du site), filets gold fins.
- Personnes : vraies, naturelles, éclairées latéralement. Pas de poignée de main stock.

**À éviter** : violet/rose néon cyberpunk, dégradé SaaS bleu-blanc, mockups 3D plastiques, robots humanoïdes clichés pour « IA », fonds blancs lumineux.

---

## 7. Motion

- Courbe : `cubic-bezier(0.22, 1, 0.36, 1)` — entrées lentes, arrêt doux.
- Révélations : la lumière **naît** du noir (flare, étincelle), le texte apparaît mot par mot.
- Titres : un seul mot monumental en Orbitron (DESIGN / DEV / AI), label mono au-dessus.
- Sous-titres : Poppins, centrés en bas de la zone sûre, mot-clé en gold.
- Pas de transitions gadget (glitch, spin, zoom rebond).
- Formats : **6 s** stories, **15 s** feed, logo dans la dernière seconde.

---

## 8. Son

- Ambiance : drone sombre + textures numériques (bips discrets), montée vers un impact au logo.
- Impacts sur les coupes, jamais plus forts que la voix.
- Musique **~12 LU sous la voix**, mix final **−14 LUFS**, crête ≤ −1 dBTP.
- Même famille sonore sur toutes les vidéos (référence : `media/social/out/shadow-story-final.mp4`).

---

## 9. Formats

| Format | Taille | Usage |
|---|---|---|
| Carré | 1080 × 1080 | posts feed |
| Vertical | 1080 × 1920 | stories, reels, TikTok — zone sûre : haut 200, bas 300, côtés 80 px |
| Portrait | 1080 × 1350 | feed Instagram / LinkedIn |
| Horizontal | 1920 × 1080 | site, YouTube, X, LinkedIn |

---

## 10. Do's & don'ts express

**Do**
1. Partir du noir, faire naître la lumière.
2. Un seul accent gold.
3. Montrer du vrai travail du studio.
4. Finir chaque vidéo sur le logo + signature.
5. Toujours FR + EN.

**Don't**
1. Inventer un client, un chiffre, un prix ou un témoignage.
2. Fonds clairs, couleurs hors palette.
3. Plus de 3 polices.
4. Déformer ou recolorer le logo.
5. Publier quoi que ce soit sans validation.
