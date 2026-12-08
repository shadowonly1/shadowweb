import type { Lang } from "./config";

/**
 * Textes de l'expérience GHOST 001 (page d'accueil).
 * Les caractéristiques reprennent la fiche personnage fournie par le studio ; la collection physique
 * est présentée comme un concept : aucun prix, stock ni date n'est annoncé.
 */
export type GhostCopy = {
  scroll: string;
  chapters: { awaken: string; story: string; protector: string; collections: string; finale: string };
  awaken: { label: string; title: string; number: string; role: string; body: string };
  mask: { label: string; lines: string[]; specs: { name: string; detail: string }[] };
  reveal: { label: string; title: string; body: string };
  creation: { label: string; title: string; body: string };
  protector: { label: string; words: string[]; body: string };
  collections: {
    label: string;
    title: string;
    body: string;
    physical: { title: string; tag: string; items: string[] };
    digital: { title: string; tag: string; items: string[] };
    sheets: { src: string; alt: string; caption: string }[];
  };
  finale: { signature: string; cta: string; secondary: string };
  /** Voix off (anglais, film « Shadow — The Origin ») ; sous-titres dans la langue de la page */
  sound: { on: string; off: string; hint: string; lines: string[] };
  film: { label: string; soundOn: string; soundOff: string; skip: string; replay: string; scroll: string };
  footer: { eyebrow: string; title: string[]; body: string; replay: string; cta: string };
};

const fr: GhostCopy = {
  scroll: "Défiler pour réveiller GHOST",
  chapters: { awaken: "L'éveil", story: "Le récit", protector: "Le protecteur", collections: "Les collections", finale: "La signature" },
  awaken: {
    label: "Shadow présente",
    title: "GHOST",
    number: "001",
    role: "The Shadow Protector",
    body: "Né dans l'ombre de Shadow, GHOST veille sur chaque idée avant qu'elle ne voie la lumière.",
  },
  mask: {
    label: "Le masque Origin",
    lines: ["Observer.", "Analyser.", "Créer."],
    specs: [
      { name: "Masque Origin", detail: "Vision amplifiée" },
      { name: "Armure carbone", detail: "Ultra-légère" },
      { name: "Cape tactique", detail: "Flux dynamique" },
    ],
  },
  reveal: {
    label: "Chapitre — La révélation",
    title: "Dans l'ombre des machines, un gardien se lève.",
    body: "Là où personne ne regarde, quelque chose prend forme.",
  },
  creation: {
    label: "Chapitre — La création",
    title: "L'idée devient lumière.",
    body: "Le design lui donne un sens. Le code lui donne la vie. L'intelligence, une autre dimension.",
  },
  protector: {
    label: "Chapitre — Le protecteur",
    words: ["Observer", "Analyser", "Créer"],
    body: "Au-dessus de la ville, il garde ce qui n'existe pas encore.",
  },
  collections: {
    label: "GHOST 001 · L'écosystème",
    title: "Un personnage, deux mondes.",
    body: "GHOST existe en physique et en numérique. La collection physique est un concept en développement.",
    physical: {
      title: "Physique",
      tag: "Concept",
      items: ["Figurine de 30 cm", "Socle signature", "Boîte exclusive", "Certificat d'authenticité"],
    },
    digital: {
      title: "Numérique",
      tag: "Univers",
      items: ["Le film « Shadow — The Origin »", "La fiche personnage GHOST 001", "Cette expérience interactive"],
    },
    sheets: [
      { src: "/ghost/planche.jpg", alt: "Planche GHOST 001 : masque, épaulière, figurine et coffret collector, avec le logo officiel Shadow", caption: "Planche collector · concept" },
      { src: "/ghost/fiche.jpg", alt: "Fiche personnage GHOST 001 : vues de face, de profil, de dos et poses", caption: "Fiche personnage" },
    ],
  },
  finale: { signature: "BORN IN THE DARK. BUILT TO CREATE.", cta: "Démarrer un projet", secondary: "Voir les réalisations" },
  sound: {
    on: "Son activé",
    off: "Activer le son",
    hint: "Voix off et ambiance sonore, sous-titrées",
    lines: [
      "Avant la lumière… il y avait l'ombre. Et dans l'ombre… quelque chose s'est éveillé.",
      "Invisible. Silencieux. Il attendait son heure.",
      "Du silence, il a appris à façonner la lumière. Design. Code. Intelligence.",
      "Il veille sur tout ce qu'il construit.",
      "C'est ici que tout commence.",
      "Shadow. Né dans l'ombre. Construit pour créer.",
    ],
  },
  film: {
    label: "Film « Shadow — The Origin »",
    soundOn: "Activer le son",
    soundOff: "Couper le son",
    skip: "Passer",
    replay: "Revoir le film",
    scroll: "Défiler pour découvrir Shadow",
  },
  footer: {
    eyebrow: "GHOST 001 · The Shadow Protector",
    title: ["GHOST veille.", "Votre idée aussi."],
    body: "Chaque projet commence dans l'ombre. Nous l'amenons à la lumière.",
    replay: "Revoir le film",
    cta: "Démarrer un projet",
  },
};

const en: GhostCopy = {
  scroll: "Scroll to wake GHOST",
  chapters: { awaken: "The awakening", story: "The story", protector: "The protector", collections: "The collections", finale: "The signature" },
  awaken: {
    label: "Shadow presents",
    title: "GHOST",
    number: "001",
    role: "The Shadow Protector",
    body: "Born in the shadow of Shadow, GHOST watches over every idea before it reaches the light.",
  },
  mask: {
    label: "The Origin mask",
    lines: ["Observe.", "Analyse.", "Create."],
    specs: [
      { name: "Origin mask", detail: "Amplified vision" },
      { name: "Carbon armour", detail: "Ultra-light" },
      { name: "Tactical cape", detail: "Dynamic flow" },
    ],
  },
  reveal: {
    label: "Chapter — The reveal",
    title: "In the shadow of the machines, a guardian rises.",
    body: "Where no one is looking, something takes shape.",
  },
  creation: {
    label: "Chapter — The creation",
    title: "The idea becomes light.",
    body: "Design gives it meaning. Code gives it life. Intelligence, another dimension.",
  },
  protector: {
    label: "Chapter — The protector",
    words: ["Observe", "Analyse", "Create"],
    body: "Above the city, he guards what does not exist yet.",
  },
  collections: {
    label: "GHOST 001 · The ecosystem",
    title: "One character, two worlds.",
    body: "GHOST lives in physical and digital form. The physical collection is a concept in development.",
    physical: {
      title: "Physical",
      tag: "Concept",
      items: ["30 cm figure", "Signature base", "Exclusive box", "Certificate of authenticity"],
    },
    digital: {
      title: "Digital",
      tag: "Universe",
      items: ["The film “Shadow — The Origin”", "The GHOST 001 character sheet", "This interactive experience"],
    },
    sheets: [
      { src: "/ghost/planche.jpg", alt: "GHOST 001 board: mask, shoulder plate, figure and collector box, with the official Shadow logo", caption: "Collector board · concept" },
      { src: "/ghost/fiche.jpg", alt: "GHOST 001 character sheet: front, side and back views and poses", caption: "Character sheet" },
    ],
  },
  finale: { signature: "BORN IN THE DARK. BUILT TO CREATE.", cta: "Start a project", secondary: "See our work" },
  sound: {
    on: "Sound on",
    off: "Turn sound on",
    hint: "Voice-over and ambient sound, subtitled",
    lines: [
      "Before the light… there was the dark. And in the dark… something woke.",
      "Unseen. Unheard. Waiting for its moment.",
      "From silence, it learned to shape light. Design. Code. Intelligence.",
      "It watches over everything it builds.",
      "This is where it begins.",
      "Shadow. Born in the dark. Built to create.",
    ],
  },
  film: {
    label: "Film “Shadow — The Origin”",
    soundOn: "Turn sound on",
    soundOff: "Mute",
    skip: "Skip",
    replay: "Watch the film again",
    scroll: "Scroll to discover Shadow",
  },
  footer: {
    eyebrow: "GHOST 001 · The Shadow Protector",
    title: ["GHOST is watching.", "So is your idea."],
    body: "Every project begins in the dark. We bring it into the light.",
    replay: "Watch the film again",
    cta: "Start a project",
  },
};

export const getGhost = (lang: Lang) => (lang === "fr" ? fr : en);
