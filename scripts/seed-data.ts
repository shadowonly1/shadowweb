/**
 * Contenus initiaux.
 *  - SERVICES : les six expertises définies dans le cahier des charges (contenu réel, modifiable dans le CMS).
 *  - DEMO_* : contenus de démonstration, tous marqués isDemo = true et badgés « Démo » sur le site.
 *    À remplacer par des projets réels publiables avant la mise en production.
 */

type Tr<T> = { fr: T; en: T };

export type SeedService = {
  key: string;
  icon: string;
  technologies: string[];
  t: Tr<{ title: string; slug: string; tagline: string; description: string; needs: string[]; approach: string; deliverables: string[] }>;
};

export const SERVICES: SeedService[] = [
  {
    key: "branding",
    icon: "branding",
    technologies: ["Adobe Illustrator", "Adobe Photoshop", "Adobe InDesign", "Figma"],
    t: {
      fr: {
        title: "Branding & Design graphique",
        slug: "branding-design-graphique",
        tagline: "Des identités visuelles qui se reconnaissent au premier regard.",
        description: "Identité visuelle, logo, charte graphique, supports de communication et création graphique : nous donnons à votre marque une image cohérente, distinctive et durable.",
        needs: ["Créer ou moderniser une identité de marque", "Disposer d'une charte graphique claire et applicable", "Produire des supports print et digitaux cohérents", "Lancer un produit, un événement ou une campagne"],
        approach: "Nous partons de votre positionnement, de vos publics et de votre environnement concurrentiel. Les pistes créatives sont présentées, argumentées puis affinées avec vous, jusqu'à une **identité complète et documentée**, prête à être déployée par vos équipes et vos prestataires.",
        deliverables: ["Logo et déclinaisons", "Charte graphique", "Palette et typographies", "Papeterie", "Kits réseaux sociaux", "Supports print", "Visuels de campagne"],
      },
      en: {
        title: "Branding & Graphic Design",
        slug: "branding-graphic-design",
        tagline: "Visual identities people recognise at first glance.",
        description: "Visual identity, logo, brand guidelines, communication materials and graphic design: we give your brand a consistent, distinctive and lasting image.",
        needs: ["Create or refresh a brand identity", "Have clear, usable brand guidelines", "Produce consistent print and digital materials", "Launch a product, event or campaign"],
        approach: "We start from your positioning, audiences and competitive landscape. Creative directions are presented, explained and refined with you until you have a **complete, documented identity** ready for your teams and partners to roll out.",
        deliverables: ["Logo and variants", "Brand guidelines", "Colour palette and typography", "Stationery", "Social media kits", "Print materials", "Campaign visuals"],
      },
    },
  },
  {
    key: "web",
    icon: "web",
    technologies: ["Next.js", "React", "TypeScript", "Laravel", "Node.js", "PostgreSQL", "WordPress", "Tailwind CSS"],
    t: {
      fr: {
        title: "Développement web",
        slug: "developpement-web",
        tagline: "Des sites et plateformes rapides, sûrs et faciles à faire évoluer.",
        description: "Sites vitrines, plateformes web, e-commerce et applications métier : nous concevons et développons des produits web performants, accessibles et administrables.",
        needs: ["Lancer ou refondre un site institutionnel", "Vendre en ligne", "Digitaliser un processus métier", "Créer un espace client ou une plateforme sur mesure"],
        approach: "Architecture claire, code typé et testé, performance mesurée et sécurité intégrée dès la conception. Chaque livraison est **documentée** et accompagnée d'un back-office pensé pour vos équipes.",
        deliverables: ["Site vitrine", "Plateforme web sur mesure", "Boutique e-commerce", "Back-office / CMS", "Intégrations API", "Documentation technique"],
      },
      en: {
        title: "Web Development",
        slug: "web-development",
        tagline: "Fast, secure websites and platforms that are easy to evolve.",
        description: "Corporate websites, web platforms, e-commerce and business applications: we design and build high-performing, accessible and manageable web products.",
        needs: ["Launch or rebuild a corporate website", "Sell online", "Digitise a business process", "Build a client portal or custom platform"],
        approach: "Clear architecture, typed and tested code, measured performance and security built in from day one. Every delivery is **documented** and comes with a back office designed for your team.",
        deliverables: ["Corporate website", "Custom web platform", "E-commerce store", "Back office / CMS", "API integrations", "Technical documentation"],
      },
    },
  },
  {
    key: "mobile",
    icon: "mobile",
    technologies: ["Flutter", "Firebase", "Node.js", "Express.js", "PostgreSQL"],
    t: {
      fr: {
        title: "Développement mobile",
        slug: "developpement-mobile",
        tagline: "Des applications Android et iOS pensées pour l'usage réel.",
        description: "Applications mobiles Android et iOS, solutions multiplateformes : de la conception des parcours à la publication sur les stores.",
        needs: ["Créer une application grand public", "Équiper des équipes terrain", "Prolonger une plateforme web sur mobile", "Proposer paiement, géolocalisation ou notifications"],
        approach: "Nous privilégions les technologies multiplateformes pour maîtriser coûts et délais, sans compromis sur la fluidité. Prototypes testés tôt, versions régulières et **accompagnement à la publication** sur Google Play et l'App Store.",
        deliverables: ["Application Android / iOS", "Prototype interactif", "API et back-office", "Publication sur les stores", "Notifications push"],
      },
      en: {
        title: "Mobile Development",
        slug: "mobile-development",
        tagline: "Android and iOS apps designed for real-world use.",
        description: "Android and iOS mobile apps and cross-platform solutions: from journey design to store release.",
        needs: ["Build a consumer app", "Equip field teams", "Extend a web platform to mobile", "Offer payments, geolocation or notifications"],
        approach: "We favour cross-platform technology to control cost and timelines without compromising smoothness. Early-tested prototypes, regular releases and **support through publication** on Google Play and the App Store.",
        deliverables: ["Android / iOS app", "Interactive prototype", "API and back office", "Store publication", "Push notifications"],
      },
    },
  },
  {
    key: "software",
    icon: "software",
    technologies: ["Next.js", "Express.js", "Laravel", "PostgreSQL", "Redis", "Docker"],
    t: {
      fr: {
        title: "Logiciels & SaaS",
        slug: "logiciels-saas",
        tagline: "Des outils métier qui font gagner du temps, chaque jour.",
        description: "Logiciels métier, outils de gestion, plateformes et produits SaaS conçus autour de vos processus et de vos utilisateurs.",
        needs: ["Remplacer des tableurs par un outil fiable", "Centraliser des données dispersées", "Suivre une activité en temps réel", "Lancer un produit SaaS"],
        approach: "Nous modélisons vos processus avant d'écrire la première ligne de code. Les droits d'accès, la traçabilité et la sauvegarde des données sont traités comme des **exigences de base**, pas comme des options.",
        deliverables: ["Application de gestion", "Tableaux de bord", "Gestion des rôles et permissions", "Exports et rapports", "Produit SaaS multi-clients"],
      },
      en: {
        title: "Software & SaaS",
        slug: "software-saas",
        tagline: "Business tools that save time, every day.",
        description: "Business software, management tools, platforms and SaaS products built around your processes and your users.",
        needs: ["Replace spreadsheets with a reliable tool", "Centralise scattered data", "Track activity in real time", "Launch a SaaS product"],
        approach: "We model your processes before writing the first line of code. Access rights, audit trails and data backups are treated as **baseline requirements**, not options.",
        deliverables: ["Management application", "Dashboards", "Roles and permissions", "Exports and reports", "Multi-tenant SaaS product"],
      },
    },
  },
  {
    key: "uiux",
    icon: "uiux",
    technologies: ["Figma", "Adobe XD", "Design systems", "Prototypage"],
    t: {
      fr: {
        title: "Design UI/UX",
        slug: "design-ui-ux",
        tagline: "Des interfaces claires, utiles et agréables à utiliser.",
        description: "Recherche, architecture de l'information, wireframes, prototypes et interfaces : nous concevons des expériences centrées sur vos utilisateurs.",
        needs: ["Clarifier un parcours complexe", "Moderniser une interface existante", "Valider une idée avant développement", "Unifier plusieurs produits avec un design system"],
        approach: "Entretiens, analyse de l'existant, wireframes puis prototypes interactifs testés avec de vrais utilisateurs. Les maquettes livrées sont **directement exploitables** par les équipes de développement.",
        deliverables: ["Audit UX", "Architecture de l'information", "Wireframes", "Prototype interactif", "Maquettes haute fidélité", "Design system"],
      },
      en: {
        title: "UI/UX Design",
        slug: "ui-ux-design",
        tagline: "Clear, useful interfaces people enjoy using.",
        description: "Research, information architecture, wireframes, prototypes and interfaces: we design experiences centred on your users.",
        needs: ["Clarify a complex journey", "Modernise an existing interface", "Validate an idea before development", "Unify several products with a design system"],
        approach: "Interviews, review of what exists, wireframes then interactive prototypes tested with real users. Delivered designs are **ready to use** by development teams.",
        deliverables: ["UX audit", "Information architecture", "Wireframes", "Interactive prototype", "High-fidelity mockups", "Design system"],
      },
    },
  },
  {
    key: "ai",
    icon: "ai",
    technologies: ["Python", "API d'IA générative", "Automatisation", "Node.js"],
    t: {
      fr: {
        title: "IA & Innovation numérique",
        slug: "ia-innovation-numerique",
        tagline: "Mettre l'intelligence artificielle au service de vos opérations.",
        description: "Automatisation, intégration d'IA et conception de solutions numériques innovantes, appliquées à des besoins concrets.",
        needs: ["Automatiser des tâches répétitives", "Exploiter vos documents et données", "Ajouter un assistant à un produit existant", "Explorer une idée innovante par un prototype"],
        approach: "Nous identifions d'abord les cas d'usage où l'IA apporte une valeur mesurable, puis nous construisons des prototypes rapides avant toute industrialisation. Confidentialité des données et **contrôle humain** restent au cœur de chaque solution.",
        deliverables: ["Atelier de cadrage", "Prototype / preuve de concept", "Intégration IA dans vos outils", "Automatisations", "Documentation et formation"],
      },
      en: {
        title: "AI & Digital Innovation",
        slug: "ai-digital-innovation",
        tagline: "Putting artificial intelligence to work for your operations.",
        description: "Automation, AI integration and innovative digital solutions, applied to concrete needs.",
        needs: ["Automate repetitive tasks", "Make use of your documents and data", "Add an assistant to an existing product", "Explore an innovative idea through a prototype"],
        approach: "We first identify use cases where AI brings measurable value, then build quick prototypes before any scale-up. Data confidentiality and **human oversight** stay at the heart of every solution.",
        deliverables: ["Scoping workshop", "Prototype / proof of concept", "AI integration in your tools", "Automations", "Documentation and training"],
      },
    },
  },
];

export const CATEGORIES = [
  { nameFr: "Méthode", nameEn: "Method", slugFr: "methode", slugEn: "method" },
  { nameFr: "Design", nameEn: "Design", slugFr: "design", slugEn: "design" },
  { nameFr: "Technologie", nameEn: "Technology", slugFr: "technologie", slugEn: "technology" },
];

type DemoProject = {
  category: "WEB" | "MOBILE" | "BRANDING" | "GRAPHIC" | "SOFTWARE" | "UIUX" | "INNOVATION";
  cover: string;
  gallery: string[];
  featured: boolean;
  year: number;
  technologies: string[];
  services: string[];
  t: Tr<{ title: string; slug: string; summary: string; context: string; challenge: string; objectives: string; approach: string; solution: string }>;
};

const demoNote = {
  fr: "\n\n> Contenu de démonstration — ce projet fictif illustre la mise en page des études de cas.",
  en: "\n\n> Demo content — this fictional project illustrates the case-study layout.",
};

export const DEMO_PROJECTS: DemoProject[] = [
  {
    category: "BRANDING",
    cover: "branding-coffee",
    gallery: ["branding-coffee-2"],
    featured: true,
    year: 2026,
    technologies: ["Adobe Illustrator", "Adobe Photoshop", "Figma"],
    services: ["branding"],
    t: {
      fr: {
        title: "Kora Roasters — identité de marque",
        slug: "kora-roasters-identite",
        summary: "Création de l'identité visuelle d'une torréfaction artisanale fictive : logo, palette, typographies et packaging.",
        context: "Kora Roasters est une marque fictive de café torréfié localement, utilisée ici pour illustrer une étude de cas de branding." + demoNote.fr,
        challenge: "Se distinguer dans un rayon saturé tout en exprimant l'origine et le caractère artisanal du produit.",
        objectives: "- Créer un emblème mémorable\n- Définir une palette chaleureuse et premium\n- Décliner l'identité sur le packaging et les réseaux sociaux",
        approach: "Trois pistes créatives explorées autour du grain, du feu et du voyage, puis affinées autour d'un emblème simple et lisible à petite taille.",
        solution: "Un système d'identité complet : emblème, logotype, palette, typographies, gabarits d'étiquettes et kit réseaux sociaux.",
      },
      en: {
        title: "Kora Roasters — brand identity",
        slug: "kora-roasters-identity",
        summary: "Visual identity for a fictional craft coffee roaster: logo, palette, typography and packaging.",
        context: "Kora Roasters is a fictional locally roasted coffee brand, used here to illustrate a branding case study." + demoNote.en,
        challenge: "Stand out on a crowded shelf while expressing the product's origin and craft character.",
        objectives: "- Create a memorable emblem\n- Define a warm, premium palette\n- Roll the identity out across packaging and social media",
        approach: "Three creative directions explored around the bean, fire and travel, then refined into a simple emblem that reads well at small sizes.",
        solution: "A complete identity system: emblem, wordmark, palette, typography, label templates and a social media kit.",
      },
    },
  },
  {
    category: "WEB",
    cover: "web-ecommerce",
    gallery: ["web-ecommerce-2"],
    featured: true,
    year: 2026,
    technologies: ["Next.js", "TypeScript", "PostgreSQL", "Tailwind CSS"],
    services: ["web", "uiux"],
    t: {
      fr: {
        title: "Teranga Market — plateforme e-commerce",
        slug: "teranga-market-ecommerce",
        summary: "Une boutique en ligne rapide et bilingue pour une marketplace fictive de produits artisanaux.",
        context: "Teranga Market est une marketplace fictive réunissant des artisans, imaginée pour illustrer un projet de développement web." + demoNote.fr,
        challenge: "Offrir une expérience d'achat fluide sur mobile avec des connexions parfois instables.",
        objectives: "- Catalogue bilingue administrable\n- Parcours d'achat en trois étapes\n- Back-office simple pour les vendeurs",
        approach: "Rendu serveur, images optimisées et parcours d'achat réduit à l'essentiel, conçus d'abord pour le mobile.",
        solution: "Une plateforme Next.js avec catalogue, panier, gestion des commandes et tableau de bord vendeur.",
      },
      en: {
        title: "Teranga Market — e-commerce platform",
        slug: "teranga-market-ecommerce",
        summary: "A fast, bilingual online store for a fictional marketplace of craft products.",
        context: "Teranga Market is a fictional marketplace bringing artisans together, imagined to illustrate a web development project." + demoNote.en,
        challenge: "Deliver a smooth mobile shopping experience on sometimes unstable connections.",
        objectives: "- Manageable bilingual catalogue\n- Three-step checkout\n- Simple back office for sellers",
        approach: "Server rendering, optimised images and a checkout trimmed to the essentials, designed mobile-first.",
        solution: "A Next.js platform with catalogue, cart, order management and a seller dashboard.",
      },
    },
  },
  {
    category: "MOBILE",
    cover: "mobile-delivery",
    gallery: ["mobile-delivery-2"],
    featured: true,
    year: 2025,
    technologies: ["Flutter", "Firebase", "Node.js"],
    services: ["mobile"],
    t: {
      fr: {
        title: "Yobbal — application de livraison",
        slug: "yobbal-application-livraison",
        summary: "Application mobile fictive de livraison urbaine avec suivi en temps réel et paiement mobile.",
        context: "Yobbal est un service de livraison fictif, utilisé pour présenter un projet d'application mobile." + demoNote.fr,
        challenge: "Rendre le suivi d'une course compréhensible en un coup d'œil, pour le client comme pour le livreur.",
        objectives: "- Commande en moins d'une minute\n- Suivi en temps réel\n- Application livreur dédiée",
        approach: "Prototype interactif testé avec des utilisateurs, puis développement Flutter pour Android et iOS à partir d'une base de code unique.",
        solution: "Deux applications (client et livreur) connectées à une API commune et à un back-office de supervision.",
      },
      en: {
        title: "Yobbal — delivery app",
        slug: "yobbal-delivery-app",
        summary: "Fictional urban delivery app with real-time tracking and mobile payment.",
        context: "Yobbal is a fictional delivery service used to showcase a mobile app project." + demoNote.en,
        challenge: "Make delivery tracking understandable at a glance, for both customer and courier.",
        objectives: "- Order in under a minute\n- Real-time tracking\n- Dedicated courier app",
        approach: "Interactive prototype tested with users, then Flutter development for Android and iOS from a single codebase.",
        solution: "Two apps (customer and courier) connected to a shared API and a supervision back office.",
      },
    },
  },
  {
    category: "SOFTWARE",
    cover: "software-erp",
    gallery: ["software-erp-2"],
    featured: true,
    year: 2025,
    technologies: ["Next.js", "Express.js", "PostgreSQL", "Redis"],
    services: ["software"],
    t: {
      fr: {
        title: "Atlas — logiciel de gestion des opérations",
        slug: "atlas-logiciel-gestion",
        summary: "Outil métier fictif centralisant stocks, interventions et indicateurs dans un tableau de bord unique.",
        context: "Atlas est un logiciel de gestion fictif imaginé pour illustrer un projet Logiciels & SaaS." + demoNote.fr,
        challenge: "Remplacer une multitude de tableurs par une source de vérité unique, avec des droits d'accès précis.",
        objectives: "- Centraliser les données\n- Tracer chaque modification\n- Produire des rapports en un clic",
        approach: "Ateliers de modélisation des processus, puis livraisons itératives par module, validées avec les utilisateurs clés.",
        solution: "Une application web avec gestion des rôles, journal d'activité, tableaux de bord et exports.",
      },
      en: {
        title: "Atlas — operations management software",
        slug: "atlas-operations-software",
        summary: "Fictional business tool bringing stock, field work and KPIs together in a single dashboard.",
        context: "Atlas is fictional management software imagined to illustrate a Software & SaaS project." + demoNote.en,
        challenge: "Replace a sprawl of spreadsheets with a single source of truth and precise access rights.",
        objectives: "- Centralise data\n- Track every change\n- Produce reports in one click",
        approach: "Process modelling workshops, then iterative module-by-module delivery validated with key users.",
        solution: "A web application with role management, activity log, dashboards and exports.",
      },
    },
  },
  {
    category: "UIUX",
    cover: "uiux-design-system",
    gallery: [],
    featured: false,
    year: 2026,
    technologies: ["Figma", "Design tokens"],
    services: ["uiux"],
    t: {
      fr: {
        title: "Nova — design system",
        slug: "nova-design-system",
        summary: "Un design system fictif unifiant les interfaces web et mobile d'une même organisation.",
        context: "Nova est un design system fictif présenté pour illustrer un projet UI/UX." + demoNote.fr,
        challenge: "Harmoniser des interfaces conçues séparément, sans freiner les équipes.",
        objectives: "- Bibliothèque de composants\n- Règles d'accessibilité\n- Documentation partagée",
        approach: "Inventaire des interfaces existantes, définition des fondations (couleurs, typographies, espacements) puis des composants.",
        solution: "Une bibliothèque Figma documentée et ses équivalents en code, avec des règles d'usage claires.",
      },
      en: {
        title: "Nova — design system",
        slug: "nova-design-system",
        summary: "A fictional design system unifying an organisation's web and mobile interfaces.",
        context: "Nova is a fictional design system shown to illustrate a UI/UX project." + demoNote.en,
        challenge: "Harmonise separately designed interfaces without slowing teams down.",
        objectives: "- Component library\n- Accessibility rules\n- Shared documentation",
        approach: "Inventory of existing interfaces, definition of foundations (colour, type, spacing), then components.",
        solution: "A documented Figma library with matching code components and clear usage rules.",
      },
    },
  },
  {
    category: "GRAPHIC",
    cover: "graphic-social",
    gallery: [],
    featured: false,
    year: 2026,
    technologies: ["Adobe Photoshop", "Adobe Illustrator"],
    services: ["branding"],
    t: {
      fr: {
        title: "Campagne de lancement — réseaux sociaux",
        slug: "campagne-lancement-reseaux-sociaux",
        summary: "Série de visuels fictifs pour le lancement d'un service financier mobile.",
        context: "Campagne fictive réalisée pour illustrer un projet de design graphique." + demoNote.fr,
        challenge: "Expliquer un service en un seul visuel, lisible en quelques secondes sur mobile.",
        objectives: "- Gamme de visuels cohérente\n- Messages courts et clairs\n- Déclinaisons multi-formats",
        approach: "Direction artistique immersive : fonds bleu nuit, lumière, mises en scène 3D et typographie forte.",
        solution: "Une vingtaine de visuels déclinés en formats carré, story et bannière.",
      },
      en: {
        title: "Launch campaign — social media",
        slug: "launch-campaign-social-media",
        summary: "A fictional series of visuals for the launch of a mobile financial service.",
        context: "Fictional campaign produced to illustrate a graphic design project." + demoNote.en,
        challenge: "Explain a service in a single visual, readable in seconds on mobile.",
        objectives: "- Consistent set of visuals\n- Short, clear messages\n- Multi-format variants",
        approach: "Immersive art direction: midnight blue backgrounds, light, 3D staging and bold typography.",
        solution: "Around twenty visuals in square, story and banner formats.",
      },
    },
  },
  {
    category: "INNOVATION",
    cover: "ai-assistant",
    gallery: [],
    featured: true,
    year: 2026,
    technologies: ["Python", "Next.js", "API d'IA générative"],
    services: ["ai"],
    t: {
      fr: {
        title: "Sabar — assistant IA métier",
        slug: "sabar-assistant-ia",
        summary: "Assistant conversationnel fictif qui répond aux questions des équipes à partir de leur documentation interne.",
        context: "Sabar est un assistant fictif présenté pour illustrer un projet IA & Innovation." + demoNote.fr,
        challenge: "Retrouver rapidement une information fiable dans des centaines de documents.",
        objectives: "- Réponses sourcées\n- Respect des droits d'accès\n- Interface simple",
        approach: "Preuve de concept sur un périmètre restreint, évaluation de la qualité des réponses, puis extension progressive.",
        solution: "Un assistant intégré à l'intranet, citant ses sources et respectant les droits de chaque utilisateur.",
      },
      en: {
        title: "Sabar — business AI assistant",
        slug: "sabar-ai-assistant",
        summary: "Fictional conversational assistant answering team questions from their internal documentation.",
        context: "Sabar is a fictional assistant shown to illustrate an AI & Innovation project." + demoNote.en,
        challenge: "Quickly find reliable information across hundreds of documents.",
        objectives: "- Sourced answers\n- Respect access rights\n- Simple interface",
        approach: "Proof of concept on a narrow scope, answer-quality evaluation, then gradual extension.",
        solution: "An assistant embedded in the intranet that cites its sources and respects each user's permissions.",
      },
    },
  },
];

export const DEMO_ARTICLES: { category: string; cover: string; daysAgo: number; t: Tr<{ title: string; slug: string; excerpt: string; content: string }> }[] = [
  {
    category: "methode",
    cover: "article-design-code",
    daysAgo: 6,
    t: {
      fr: {
        title: "Pourquoi le design et le code doivent avancer ensemble",
        slug: "design-et-code-ensemble",
        excerpt: "Séparer la conception et le développement crée des allers-retours coûteux. Voici comment nous les faisons travailler de concert.",
        content: `## Le problème des projets « en relais »

Dans beaucoup de projets, le design est terminé avant que le développement ne commence. Sur le papier, c'est rassurant. En pratique, les contraintes techniques apparaissent trop tard et les maquettes doivent être reprises.

## Notre approche

- **Des designers qui comprennent le code**, et des développeurs impliqués dès les premières maquettes.
- **Un design system partagé** : les mêmes composants existent dans les maquettes et dans le code.
- **Des prototypes réels** plutôt que des images statiques, pour tester tôt les interactions.

## Ce que vous y gagnez

Moins d'allers-retours, des délais plus fiables et un produit final fidèle à l'intention de départ.

> Article de démonstration — à remplacer par vos propres publications.`,
      },
      en: {
        title: "Why design and code should move together",
        slug: "design-and-code-together",
        excerpt: "Separating design from development creates costly back-and-forth. Here's how we make them work in concert.",
        content: `## The relay-race problem

In many projects, design is finished before development begins. On paper, that feels safe. In practice, technical constraints show up too late and designs have to be reworked.

## Our approach

- **Designers who understand code**, and developers involved from the first mockups.
- **A shared design system**: the same components exist in design files and in code.
- **Real prototypes** rather than static images, to test interactions early.

## What you gain

Fewer iterations, more reliable timelines and a final product true to the original intent.

> Demo article — replace with your own publications.`,
      },
    },
  },
  {
    category: "methode",
    cover: "article-brief",
    daysAgo: 20,
    t: {
      fr: {
        title: "Préparer un brief de projet numérique efficace",
        slug: "preparer-brief-projet-numerique",
        excerpt: "Objectifs, publics, contraintes, budget : les informations qui permettent de démarrer un projet sur de bonnes bases.",
        content: `## 1. Les objectifs

Que doit changer le projet ? Plus de demandes, un processus plus rapide, une image plus moderne ? Un objectif clair guide toutes les décisions.

## 2. Les publics

Qui utilisera le produit, dans quel contexte, sur quel appareil ?

## 3. Les contraintes

Délais, budget indicatif, outils existants à conserver, exigences de sécurité ou de conformité.

## 4. Les références

Des exemples que vous aimez — ou non — valent souvent mieux qu'une longue description.

> Article de démonstration — à remplacer par vos propres publications.`,
      },
      en: {
        title: "How to write an effective digital project brief",
        slug: "effective-digital-project-brief",
        excerpt: "Goals, audiences, constraints, budget: the information that gets a project off to a good start.",
        content: `## 1. Goals

What should the project change? More enquiries, a faster process, a more modern image? A clear goal guides every decision.

## 2. Audiences

Who will use the product, in what context, on which device?

## 3. Constraints

Timelines, indicative budget, existing tools to keep, security or compliance requirements.

## 4. References

Examples you like — or don't — are often worth more than a long description.

> Demo article — replace with your own publications.`,
      },
    },
  },
];
