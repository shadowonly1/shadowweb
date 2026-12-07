import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { isLang, localePath, type Lang } from "@/i18n/config";
import { buildMetadata } from "@/server/seo";
import { getPublicProjects } from "@/server/queries";
import { Experience, type ExperienceCopy, type ExperienceWork } from "@/components/experience/Experience";
import "@/components/experience/experience.css";

/**
 * Prototype : la mécanique de narration d'oryzo.ai (scènes épinglées, objet héros unique, grille 16 colonnes en vw)
 * appliquée à la charte Shadow v1.0. Non indexé et absent du sitemap tant qu'il n'est pas validé.
 */
export async function generateMetadata({ params }: PageProps<"/[lang]/experience">) {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return buildMetadata({
    lang,
    title: lang === "fr" ? "Expérience — De l'ombre à la lumière" : "Experience — From dark to light",
    description: lang === "fr" ? "Shadow Design, raconté au défilement." : "Shadow Design, told by scrolling.",
    alternates: { fr: "/fr/experience", en: "/en/experience" },
    noindex: true,
  });
}

function getCopy(lang: Lang): ExperienceCopy {
  const dict = getDictionary(lang);
  const fr = lang === "fr";
  const pillar = (key: string) => dict.home.pillars.find((p) => p.key === key)!;
  return {
    scroll: fr ? "Défiler pour continuer" : "Scroll to continue",
    hero: {
      label: fr ? "Créé à Dakar. Livré partout." : "Made in Dakar. Delivered everywhere.",
      body: fr
        ? "Branding, interfaces, logiciels et agents IA. Nous faisons passer les idées de l'ombre à la lumière."
        : "Branding, interfaces, software and AI agents. We bring ideas out of the dark and into the light.",
      panel: ["Design", "Dev", "AI"],
      note: fr ? "Le studio créatif et technologique né dans l'ombre." : "The creative and technology studio born in the dark.",
    },
    notJust: {
      title: fr ? ["Pas juste", "un studio."] : ["Not just", "a studio."],
      body: fr
        ? "Shadow Design n'est pas une agence de plus. C'est un passage : une idée encore invisible, à qui l'on donne une forme, une fonction et une intelligence."
        : "Shadow Design is not one more agency. It is a passage: an idea still invisible, given a form, a function and an intelligence.",
      footnote: fr ? "* Aucun prisme n'a été maltraité pendant ce défilement." : "* No prism was harmed during this scroll.",
    },
    light: {
      label: fr ? "La philosophie" : "The philosophy",
      title: ["Born in the dark.", "Built to create."],
      pillars: [
        { word: "DEV", legend: pillar("dev").label },
        { word: "DESIGN", legend: pillar("design").label },
        { word: "AI", legend: pillar("ai").label },
      ],
    },
    spec: {
      label: fr ? "Fiche technique" : "Spec sheet",
      title: fr ? "La méthode, en plan." : "The method, as a blueprint.",
      steps: dict.process.map((s) => ({ title: s.title, body: s.body })),
      big: fr ? [`${dict.process.length} étapes.`, "Zéro zone d'ombre."] : [`${dict.process.length} steps.`, "No grey areas."],
      legend: fr ? ["Modèle de passage ombre → lumière", "Une visualisation, pas une garantie"] : ["Dark → light passage model", "A visualisation, not a warranty"],
      formula: fr ? "Idée → Forme → Fonction" : "Idea → Form → Function",
    },
    reveal: {
      label: fr ? "Le révélateur" : "The developer",
      title: dict.home.finalTitle,
      body: fr ? "Écrivez-la ci-dessous, puis mettez-la en lumière." : "Write it below, then bring it into the light.",
      placeholder: fr ? "Votre idée" : "Your idea",
      inputLabel: fr ? "Votre idée, en quelques mots" : "Your idea, in a few words",
      dark: fr ? "Dans l'ombre" : "In the dark",
      lit: fr ? "En lumière" : "In the light",
    },
    worlds: {
      label: fr ? "Trois univers" : "Three universes",
      items: [
        { word: "DESIGN", legend: pillar("design").label },
        { word: "DEV", legend: pillar("dev").label },
        { word: "AI", legend: pillar("ai").label },
      ],
    },
    works: {
      label: dict.home.worksLabel,
      title: dict.home.worksTitle,
      cta: dict.common.viewAll,
      href: localePath(lang, "projects"),
    },
    final: {
      label: dict.home.finalTitle,
      cta: dict.home.finalCta,
      href: localePath(lang, "contact"),
      wink: fr
        ? ["Vous avez défilé jusqu'ici pour un prisme.", "Imaginez ce que nous ferons pour votre marque."]
        : ["You scrolled all the way here for a prism.", "Imagine what we will do for your brand."],
    },
  };
}

export default async function ExperiencePage({ params }: PageProps<"/[lang]/experience">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const dict = getDictionary(lang);

  let works: ExperienceWork[] = [];
  try {
    const projects = await getPublicProjects(lang, { limit: 8 });
    works = projects
      .filter((p) => p.cover)
      .map((p) => ({
        id: p.id,
        href: localePath(lang, "projects", p.slug),
        title: p.title,
        meta: [dict.categories[p.category], p.year].filter(Boolean).join(" · "),
        image: p.cover!.url,
        alt: (lang === "fr" ? p.cover!.altFr : p.cover!.altEn) || p.title,
      }));
  } catch {
    // Base indisponible : la scène des réalisations est simplement omise.
  }

  return <Experience copy={getCopy(lang)} works={works} />;
}
