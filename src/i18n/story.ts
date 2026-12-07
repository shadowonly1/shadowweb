import type { Lang } from "./config";

/** L'histoire de SHADOW — texte fondateur de la marque (page Studio). */
export type Story = {
  meta: string;
  eyebrow: string;
  title: string;
  intro: string;
  origin: { label: string; lead: string; body: string[]; nameWord: string; nameMeaning: string; nameBody: string[]; closing: string };
  philosophy: { label: string; signature: string; translation: string; body: string[]; quote: string; closing: string[] };
  universes: { label: string; title: string; intro: string; items: { key: "design" | "dev" | "ai"; name: string; motto: string; role: string; body: string[]; domains: string[]; triad: string; color: string }[] };
  identity: { label: string; title: string; intro: string; colors: { name: string; hex: string; meaning: string; dark?: boolean }[]; closing: string; body: string };
  principles: { label: string; items: { title: string; body: string }[]; closing: string };
  ambition: { label: string; title: string; body: string[]; flow: { design: string; dev: string; ai: string; caption: string }; closing: string };
  vision: { label: string; body: string[]; quote: string };
  manifesto: { label: string; lines: string[]; we: string; signature: string };
  outro: { tagline: string; line: string };
};

const fr: Story = {
  meta: "L'histoire de SHADOW : une vision née dans l'ombre, trois univers — Design, Dev et AI — et une seule signature : Born in the dark. Built to create.",
  eyebrow: "Notre histoire",
  title: "L'histoire d'une vision née dans l'ombre.",
  intro: "Born in the dark. Built to create.",
  origin: {
    label: "01 — L'origine",
    lead: "SHADOW est né d'une passion pour la création, la technologie et l'innovation.",
    body: [
      "À l'origine, il y a une vision : celle de construire un univers où le design, le développement informatique et l'intelligence artificielle ne sont pas des disciplines séparées, mais des forces capables de se compléter pour donner naissance à quelque chose de plus grand.",
      "Dans un monde où le numérique occupe une place de plus en plus importante, SHADOW porte une conviction : chaque idée mérite d'être explorée, chaque vision mérite d'être concrétisée et chaque problème peut devenir une occasion d'innover.",
    ],
    nameWord: "Shadow",
    nameMeaning: "/ˈʃædəʊ/ — « ombre » en anglais",
    nameBody: [
      "Le nom n'a pas été choisi au hasard. Il représente le mystère, la discrétion, la profondeur et cette force invisible qui existe derrière chaque création.",
      "L'ombre symbolise aussi le travail qui se fait loin des regards : la réflexion, la recherche, les essais, les erreurs, les longues heures de conception et de développement qui précèdent chaque réalisation.",
    ],
    closing: "Une marque qui ne cherche pas simplement à être visible, mais à produire un travail qui laisse une véritable empreinte.",
  },
  philosophy: {
    label: "02 — La philosophie",
    signature: "Born in the Dark. Built to Create.",
    translation: "Né dans l'obscurité, conçu pour créer.",
    body: [
      "L'obscurité représente le point de départ, le territoire des idées, de l'imagination et de la réflexion. C'est dans cet espace que naissent les concepts, que se construisent les visions et que prennent forme les projets.",
      "Mais SHADOW ne considère pas l'ombre comme une limite. Elle est au contraire un espace de possibilités.",
    ],
    quote: "Créer, c'est transformer l'invisible en visible. C'est donner une forme à une idée, une fonction à un concept et une solution à un besoin.",
    closing: [
      "SHADOW croit que la créativité doit rencontrer la technologie, que la technologie doit répondre à des besoins réels et que l'innovation doit permettre d'aller plus loin.",
      "SHADOW ne cherche pas simplement à suivre l'évolution du monde numérique. Son ambition est de participer à sa transformation.",
    ],
  },
  universes: {
    label: "03 — Trois univers",
    title: "Trois univers, une seule vision.",
    intro: "Chacun possède sa spécialité, son approche et ses propres domaines d'expertise. Ensemble, ils forment un écosystème créatif et technologique.",
    items: [
      {
        key: "design",
        name: "Shadow Design",
        motto: "The Art of Darkness.",
        role: "L'expression créative de la marque",
        body: [
          "L'univers où les idées prennent une dimension visuelle. Chaque couleur, chaque forme, chaque typographie et chaque détail participent à raconter une histoire et à construire une identité.",
          "Le design ne consiste pas uniquement à rendre quelque chose beau. Il doit transmettre un message, provoquer une émotion, faciliter une expérience et donner du sens à chaque création.",
        ],
        domains: ["Création graphique", "Branding", "Identité visuelle", "Direction artistique", "UI/UX", "Interfaces", "Communication digitale"],
        triad: "Créer une identité. Donner une forme aux idées. Marquer les esprits.",
        color: "229,199,0",
      },
      {
        key: "dev",
        name: "Shadow Dev",
        motto: "The Power Behind the Code.",
        role: "La dimension technique et l'ingénierie",
        body: [
          "L'univers où les idées deviennent des solutions fonctionnelles, où les concepts se transforment en applications et où les besoins deviennent des projets numériques concrets.",
          "Une démarche fondée sur la réflexion, la précision et la performance. Pour SHADOW DEV, le code n'est pas une suite d'instructions : c'est un moyen de transformer une vision en réalité.",
        ],
        domains: ["Web", "Mobile", "Logiciels", "Plateformes", "Systèmes de gestion", "API", "Bases de données", "Architecture"],
        triad: "Penser. Développer. Construire des solutions.",
        color: "95,179,186",
      },
      {
        key: "ai",
        name: "Shadow AI",
        motto: "Intelligence Beyond Limits.",
        role: "La dimension intelligente et prospective",
        body: [
          "À une époque où l'intelligence artificielle transforme profondément les méthodes de travail, SHADOW explore les possibilités offertes par ces nouvelles technologies — pour les rendre accessibles, utiles et adaptées aux besoins concrets.",
          "SHADOW AI ne considère pas l'intelligence artificielle comme une simple tendance, mais comme un nouveau territoire d'innovation.",
        ],
        domains: ["Agents intelligents", "Assistants virtuels", "Chatbots", "Automatisation", "Intégration de modèles", "Productivité"],
        triad: "Comprendre. Automatiser. Anticiper le futur.",
        color: "236,242,240",
      },
    ],
  },
  identity: {
    label: "04 — L'identité",
    title: "Une identité visuelle qui porte son nom.",
    intro: "Un univers sombre, minimaliste, élégant et technologique.",
    colors: [
      { name: "Noir profond", hex: "#111110", meaning: "Le mystère, la profondeur, la maîtrise et la discrétion.", dark: true },
      { name: "Vert pétrole", hex: "#26474E", meaning: "L'identité, la stabilité et la maîtrise technologique.", dark: true },
      { name: "Jaune", hex: "#E5C700", meaning: "L'idée, l'inspiration — la lumière qui émerge de l'obscurité." },
      { name: "Blanc", hex: "#FFFFFF", meaning: "La lisibilité, la clarté et l'équilibre." },
    ],
    closing: "Sombre, mais jamais invisible. Discrète, mais jamais ordinaire. Minimaliste, mais toujours expressive.",
    body: "Formes géométriques, lignes précises, compositions structurées et détails technologiques : une identité immédiatement reconnaissable, du numérique à l'impression.",
  },
  principles: {
    label: "05 — Notre manière de travailler",
    items: [
      { title: "Créativité", body: "Ne jamais se limiter aux solutions habituelles. Explorer, imaginer et proposer des approches différentes." },
      { title: "Précision", body: "Accorder de l'importance aux détails, à la qualité du travail et à la cohérence de chaque réalisation." },
      { title: "Innovation", body: "Rester curieux, expérimenter de nouvelles technologies et rechercher constamment de nouvelles possibilités." },
      { title: "Maîtrise", body: "Comprendre les outils utilisés, contrôler les processus et privilégier des solutions réfléchies." },
      { title: "Évolution", body: "Apprendre continuellement, s'adapter aux changements et repousser ses propres limites." },
    ],
    closing: "Le socle de la culture SHADOW.",
  },
  ambition: {
    label: "06 — L'ambition",
    title: "Plus qu'un studio. Un écosystème.",
    body: [
      "SHADOW ne veut pas être simplement un studio de design, une structure de développement ou un projet spécialisé dans l'intelligence artificielle. Son ambition est de construire un véritable écosystème numérique réunissant plusieurs compétences autour d'une même vision.",
      "À travers ses trois pôles, la marque accompagne les particuliers, les entrepreneurs, les entreprises et les organisations dans leurs projets de création, de développement et de transformation numérique.",
    ],
    flow: { design: "Naît d'une idée créative", dev: "Prend vie", ai: "Devient plus intelligent", caption: "Imaginez un projet…" },
    closing: "À long terme, SHADOW développera ses propres produits, plateformes, logiciels et outils intelligents — des solutions qui portent directement sa signature.",
  },
  vision: {
    label: "07 — La vision",
    body: [
      "Le monde numérique évolue sans cesse. SHADOW veut évoluer avec lui — mais surtout contribuer à façonner ce qui vient après.",
      "Devenir une marque créative et technologique reconnue pour la qualité de ses réalisations, la force de son identité et sa capacité à transformer les idées en solutions. Chaque projet est une nouvelle étape, chaque réalisation une occasion d'apprendre, chaque difficulté une opportunité de progresser.",
    ],
    quote: "La véritable innovation ne consiste pas à reproduire ce qui existe déjà, mais à imaginer ce qui pourrait exister demain.",
  },
  manifesto: {
    label: "Le manifeste",
    lines: [
      "Nous sommes nés dans l'ombre.",
      "Là où les idées prennent forme, loin du bruit et des regards.",
      "Nous croyons en la puissance de l'imagination, en la précision du code et en les possibilités infinies de l'intelligence artificielle.",
      "Nous créons ce qui n'existe pas encore.",
      "Nous transformons les idées en identités, les concepts en technologies et les possibilités en innovations.",
      "Nous ne suivons pas simplement les tendances. Nous explorons, nous expérimentons et nous construisons.",
      "Nous sommes DESIGN, là où naît la créativité.",
      "Nous sommes DEV, là où les idées prennent vie.",
      "Nous sommes AI, là où commence une nouvelle dimension de l'innovation.",
      "Trois univers. Trois expertises. Une seule vision.",
      "Nous ne cherchons pas à faire du bruit pour exister. Nous préférons laisser nos créations parler.",
    ],
    we: "We are SHADOW.",
    signature: "Born in the dark. Built to create.",
  },
  outro: { tagline: "Design. Develop. Innovate.", line: "Une seule marque. Trois univers. Une vision sans limites." },
};

const en: Story = {
  meta: "The story of SHADOW: a vision born in the dark, three universes — Design, Dev and AI — and one signature: Born in the dark. Built to create.",
  eyebrow: "Our story",
  title: "The story of a vision born in the dark.",
  intro: "Born in the dark. Built to create.",
  origin: {
    label: "01 — The origin",
    lead: "SHADOW was born from a passion for creation, technology and innovation.",
    body: [
      "It started with a vision: to build a universe where design, software development and artificial intelligence are not separate disciplines, but forces that complete each other to create something greater.",
      "In a world where digital takes an ever larger place, SHADOW holds one conviction: every idea deserves to be explored, every vision deserves to be realised, and every problem can become a chance to innovate.",
    ],
    nameWord: "Shadow",
    nameMeaning: "/ˈʃædəʊ/ — the dark shape behind every light",
    nameBody: [
      "The name was not chosen by chance. It stands for mystery, discretion, depth and the invisible force that exists behind every creation.",
      "The shadow is also the work done away from view: the thinking, the research, the trials, the mistakes, the long hours of design and development that come before every release.",
    ],
    closing: "A brand that does not simply seek to be seen, but to produce work that leaves a real mark.",
  },
  philosophy: {
    label: "02 — The philosophy",
    signature: "Born in the Dark. Built to Create.",
    translation: "Our signature sums up our whole philosophy.",
    body: [
      "The dark is the starting point — the territory of ideas, imagination and reflection. It is where concepts are born, visions are built and projects take shape.",
      "But SHADOW does not see the dark as a limit. On the contrary, it is a space of possibilities.",
    ],
    quote: "To create is to turn the invisible into the visible. To give form to an idea, function to a concept and a solution to a need.",
    closing: [
      "SHADOW believes creativity must meet technology, technology must answer real needs, and innovation must take us further.",
      "SHADOW does not simply follow the evolution of the digital world. Its ambition is to take part in its transformation.",
    ],
  },
  universes: {
    label: "03 — Three universes",
    title: "Three universes, one vision.",
    intro: "Each has its own speciality, approach and fields of expertise. Together, they form a creative and technological ecosystem.",
    items: [
      {
        key: "design",
        name: "Shadow Design",
        motto: "The Art of Darkness.",
        role: "The creative expression of the brand",
        body: [
          "The universe where ideas take on a visual dimension. Every colour, shape, typeface and detail helps tell a story and build an identity.",
          "Design is not only about making things beautiful. It must carry a message, spark an emotion, ease an experience and give meaning to every creation.",
        ],
        domains: ["Graphic design", "Branding", "Visual identity", "Art direction", "UI/UX", "Interfaces", "Digital communication"],
        triad: "Create an identity. Shape ideas. Leave a mark.",
        color: "229,199,0",
      },
      {
        key: "dev",
        name: "Shadow Dev",
        motto: "The Power Behind the Code.",
        role: "The technical and engineering dimension",
        body: [
          "The universe where ideas become working solutions, concepts become applications and needs become concrete digital products.",
          "An approach built on reflection, precision and performance. For SHADOW DEV, code is not just a list of instructions — it is a way to turn a vision into reality.",
        ],
        domains: ["Web", "Mobile", "Software", "Platforms", "Management systems", "APIs", "Databases", "Architecture"],
        triad: "Think. Develop. Build solutions.",
        color: "95,179,186",
      },
      {
        key: "ai",
        name: "Shadow AI",
        motto: "Intelligence Beyond Limits.",
        role: "The intelligent, forward-looking dimension",
        body: [
          "As artificial intelligence deeply transforms how we work, SHADOW explores what these technologies make possible — and makes them accessible, useful and suited to real needs.",
          "SHADOW AI does not see artificial intelligence as a trend, but as a new territory for innovation.",
        ],
        domains: ["Intelligent agents", "Virtual assistants", "Chatbots", "Automation", "Model integration", "Productivity"],
        triad: "Understand. Automate. Anticipate the future.",
        color: "236,242,240",
      },
    ],
  },
  identity: {
    label: "04 — The identity",
    title: "A visual identity true to its name.",
    intro: "A dark, minimal, elegant and technological universe.",
    colors: [
      { name: "Deep black", hex: "#111110", meaning: "Mystery, depth, mastery and discretion.", dark: true },
      { name: "Petrol green", hex: "#26474E", meaning: "Identity, stability and technological mastery.", dark: true },
      { name: "Yellow", hex: "#E5C700", meaning: "The idea, the inspiration — light emerging from the dark." },
      { name: "White", hex: "#FFFFFF", meaning: "Readability, clarity and balance." },
    ],
    closing: "Dark, but never invisible. Discreet, but never ordinary. Minimal, but always expressive.",
    body: "Geometric shapes, precise lines, structured compositions and technological details: an instantly recognisable identity, from screen to print.",
  },
  principles: {
    label: "05 — How we work",
    items: [
      { title: "Creativity", body: "Never settle for the usual answers. Explore, imagine and propose different approaches." },
      { title: "Precision", body: "Care about details, about quality and about the consistency of every piece of work." },
      { title: "Innovation", body: "Stay curious, experiment with new technologies and keep looking for new possibilities." },
      { title: "Mastery", body: "Understand the tools, control the process and favour well-considered solutions." },
      { title: "Evolution", body: "Keep learning, adapt to change and keep pushing our own limits." },
    ],
    closing: "The foundation of the SHADOW culture.",
  },
  ambition: {
    label: "06 — The ambition",
    title: "More than a studio. An ecosystem.",
    body: [
      "SHADOW does not want to be just a design studio, a development shop or an AI project. Its ambition is to build a true digital ecosystem that brings several skills together around one vision.",
      "Through its three divisions, the brand supports individuals, entrepreneurs, companies and organisations in their creative, development and digital transformation projects.",
    ],
    flow: { design: "Born from a creative idea", dev: "Comes to life", ai: "Becomes smarter", caption: "Imagine a project…" },
    closing: "In the long run, SHADOW will build its own products, platforms, software and intelligent tools — solutions that carry its signature directly.",
  },
  vision: {
    label: "07 — The vision",
    body: [
      "The digital world never stops evolving. SHADOW wants to evolve with it — and above all help shape what comes next.",
      "To become a creative and technology brand recognised for the quality of its work, the strength of its identity and its ability to turn ideas into solutions. Every project is a new step, every release a chance to learn, every difficulty an opportunity to grow.",
    ],
    quote: "True innovation is not about reproducing what already exists, but imagining what could exist tomorrow.",
  },
  manifesto: {
    label: "The manifesto",
    lines: [
      "We were born in the dark.",
      "Where ideas take shape, far from the noise and the eyes.",
      "We believe in the power of imagination, the precision of code and the infinite possibilities of artificial intelligence.",
      "We create what does not exist yet.",
      "We turn ideas into identities, concepts into technologies and possibilities into innovations.",
      "We don't just follow trends. We explore, we experiment and we build.",
      "We are DESIGN, where creativity is born.",
      "We are DEV, where ideas come to life.",
      "We are AI, where a new dimension of innovation begins.",
      "Three universes. Three skills. One vision.",
      "We don't make noise to exist. We let our work speak.",
    ],
    we: "We are SHADOW.",
    signature: "Born in the dark. Built to create.",
  },
  outro: { tagline: "Design. Develop. Innovate.", line: "One brand. Three universes. A vision without limits." },
};

export function getStory(lang: Lang): Story {
  return lang === "fr" ? fr : en;
}
