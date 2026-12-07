import type { Lang } from "./config";

/**
 * Textes institutionnels modifiables depuis Shadow CMS (module « Traductions → Textes du site »).
 * Les valeurs ci-dessous sont les textes par défaut ; une valeur saisie dans le CMS les remplace.
 * Les champs « markdown » acceptent la syntaxe Markdown (titres, listes, liens).
 */
export type ContentKey =
  | "hero.subtitle"
  | "home.intro.title"
  | "home.intro.body"
  | "studio.story"
  | "studio.mission"
  | "studio.vision"
  | "founder.bio"
  | "legal.privacy"
  | "legal.notice"
  | "legal.terms";

export const CONTENT_FIELDS: { key: ContentKey; label: string; group: string; markdown?: boolean; rows?: number }[] = [
  { key: "hero.subtitle", label: "Accueil — phrase de positionnement (hero)", group: "Accueil", rows: 3 },
  { key: "home.intro.title", label: "Accueil — titre de l'introduction", group: "Accueil", rows: 2 },
  { key: "home.intro.body", label: "Accueil — texte de l'introduction", group: "Accueil", rows: 5 },
  { key: "studio.story", label: "Studio — histoire", group: "Studio", rows: 6, markdown: true },
  { key: "studio.mission", label: "Studio — mission", group: "Studio", rows: 3 },
  { key: "studio.vision", label: "Studio — vision", group: "Studio", rows: 3 },
  { key: "founder.bio", label: "Fondateur — biographie", group: "Fondateur", rows: 5 },
  { key: "legal.privacy", label: "Politique de confidentialité", group: "Pages légales", rows: 18, markdown: true },
  { key: "legal.notice", label: "Mentions légales", group: "Pages légales", rows: 14, markdown: true },
  { key: "legal.terms", label: "Conditions d'utilisation", group: "Pages légales", rows: 14, markdown: true },
];

export const DEFAULT_CONTENT: Record<Lang, Record<ContentKey, string>> = {
  fr: {
    "hero.subtitle":
      "Nous transformons les idées ambitieuses en expériences numériques qui ont du sens — par le design, la technologie et l'innovation.",
    "home.intro.title": "Un studio, deux savoir-faire : la création et l'ingénierie.",
    "home.intro.body":
      "Shadow Design réunit la conception graphique, le design d'expérience et le développement logiciel au sein d'une même équipe. Nous accompagnons entreprises, institutions et porteurs de projets, au Sénégal et à l'international, de l'identité visuelle jusqu'au produit numérique en production.",
    "studio.story":
      "Shadow Design est né d'une conviction simple : **le design et le code doivent avancer ensemble**.\n\nFondé par Elimane BA, développeur full-stack et designer graphique, le studio a d'abord porté la signature *Design in Code, Art in Pixels*. Il s'affirme aujourd'hui comme un **Creative & Technology Studio** : un partenaire capable de penser une marque, de concevoir une expérience et de livrer le produit qui la fait vivre.",
    "studio.mission":
      "Aider les organisations à concrétiser leurs idées par des produits numériques beaux, utiles et solides.",
    "studio.vision":
      "Devenir une référence africaine de la création numérique, reconnue pour l'exigence de son design comme pour la fiabilité de sa technologie.",
    "founder.bio":
      "Développeur full-stack et designer graphique certifié Adobe, Elimane BA conçoit et développe des produits numériques depuis plus de six ans. Titulaire d'un Master en génie logiciel et administration réseaux, il dirige Shadow Design avec la conviction que la création et l'ingénierie font les meilleurs projets lorsqu'elles avancent ensemble.",
    "legal.privacy": `## Responsable du traitement

Shadow Design — [raison sociale et adresse à compléter]. Contact : [email de contact à compléter].

## Données collectées

Lorsque vous utilisez le formulaire de projet, nous collectons : nom, adresse email, téléphone (le cas échéant), entreprise, service recherché, description du besoin, budget et délai indicatifs, pièces jointes éventuelles, ainsi que la date de votre consentement. Une empreinte anonymisée de votre adresse IP est utilisée uniquement pour limiter les abus.

## Finalités

Ces données servent exclusivement à répondre à votre demande, à préparer une éventuelle proposition et à assurer le suivi commercial de la relation.

## Base légale

Le traitement repose sur votre consentement, recueilli dans le formulaire.

## Durée de conservation

Les demandes sont conservées au maximum [durée configurée dans le CMS] à compter du dernier échange, puis supprimées automatiquement.

## Destinataires

Les données sont accessibles uniquement aux personnes habilitées de Shadow Design. Elles sont hébergées par nos prestataires techniques (hébergement, base de données, stockage de fichiers et envoi d'emails), qui agissent sur nos instructions.

## Vos droits

Vous pouvez demander l'accès, la rectification ou la suppression de vos données, et retirer votre consentement à tout moment, en écrivant à [email de contact à compléter]. Au Sénégal, la protection des données personnelles est encadrée par la loi n° 2008-12 du 25 janvier 2008 ; vous pouvez également saisir la Commission de Protection des Données Personnelles (CDP).

## Mesure d'audience

Si un outil de mesure d'audience déposant des cookies est activé, il n'est chargé qu'après votre accord explicite.`,
    "legal.notice": `## Éditeur du site

**Shadow Design** — [forme juridique à compléter]
Siège : [adresse à compléter]
NINEA : [à compléter] · RCCM : [à compléter]
Directeur de la publication : Elimane BA, Founder & CEO
Contact : [email de contact à compléter]

## Hébergement

[Nom et adresse de l'hébergeur à compléter — ex. Vercel Inc.]

## Propriété intellectuelle

L'ensemble des contenus du site (textes, visuels, logo, réalisations présentées) est la propriété de Shadow Design ou de ses clients et ne peut être reproduit sans autorisation écrite.`,
    "legal.terms": `## Objet

Les présentes conditions encadrent l'utilisation du site de Shadow Design.

## Contenus

Les informations publiées sont fournies à titre indicatif. Les réalisations présentées le sont avec l'accord des clients concernés ; les contenus de démonstration sont signalés comme tels.

## Demandes de projet

L'envoi d'une demande via le formulaire n'engage ni Shadow Design ni le demandeur. Toute prestation fait l'objet d'une proposition écrite distincte.

## Responsabilité

Shadow Design s'efforce d'assurer l'exactitude des informations publiées mais ne saurait être tenu responsable d'une indisponibilité temporaire du site.

## Droit applicable

[Droit applicable et juridiction compétente à compléter.]`,
  },
  en: {
    "hero.subtitle":
      "We transform ambitious ideas into meaningful digital experiences through design, technology and innovation.",
    "home.intro.title": "One studio, two crafts: creation and engineering.",
    "home.intro.body":
      "Shadow Design brings graphic design, experience design and software development together in one team. We work with companies, institutions and founders in Senegal and internationally — from visual identity to digital products running in production.",
    "studio.story":
      "Shadow Design was born from a simple belief: **design and code should move together**.\n\nFounded by Elimane BA, a full-stack developer and graphic designer, the studio first carried the signature *Design in Code, Art in Pixels*. Today it stands as a **Creative & Technology Studio**: a partner able to shape a brand, design an experience and ship the product that brings it to life.",
    "studio.mission": "Help organisations bring their ideas to life with digital products that are beautiful, useful and solid.",
    "studio.vision":
      "Become an African reference in digital creation, recognised as much for the standard of its design as for the reliability of its technology.",
    "founder.bio":
      "A full-stack developer and Adobe-certified graphic designer, Elimane BA has been designing and building digital products for more than six years. With a Master's degree in software engineering and network administration, he leads Shadow Design convinced that creation and engineering produce the best work when they move together.",
    "legal.privacy": `## Data controller

Shadow Design — [legal name and address to be completed]. Contact: [contact email to be completed].

## Data we collect

When you use the project form we collect: name, email address, phone (if provided), company, service needed, project description, indicative budget and timeline, any attachments, and the date of your consent. An anonymised fingerprint of your IP address is used only to prevent abuse.

## Purpose

This data is used solely to answer your request, prepare a possible proposal and follow up on the business relationship.

## Legal basis

Processing is based on the consent you give in the form.

## Retention

Requests are kept for at most [period configured in the CMS] after the last exchange, then deleted automatically.

## Recipients

Only authorised Shadow Design staff can access the data. It is hosted by our technical providers (hosting, database, file storage and email delivery), acting on our instructions.

## Your rights

You can request access, correction or deletion of your data, and withdraw your consent at any time, by writing to [contact email to be completed]. In Senegal, personal data protection is governed by Law No. 2008-12 of 25 January 2008; you may also contact the Personal Data Protection Commission (CDP).

## Audience measurement

If an audience measurement tool that sets cookies is enabled, it only loads after your explicit consent.`,
    "legal.notice": `## Publisher

**Shadow Design** — [legal form to be completed]
Registered office: [address to be completed]
NINEA: [to be completed] · RCCM: [to be completed]
Publication director: Elimane BA, Founder & CEO
Contact: [contact email to be completed]

## Hosting

[Hosting provider name and address to be completed — e.g. Vercel Inc.]

## Intellectual property

All content on this site (text, visuals, logo, featured work) belongs to Shadow Design or its clients and may not be reproduced without written permission.`,
    "legal.terms": `## Purpose

These terms govern the use of the Shadow Design website.

## Content

Published information is provided for guidance. Featured work is shown with the agreement of the clients concerned; demo content is labelled as such.

## Project requests

Sending a request through the form does not bind Shadow Design or the requester. Any engagement is subject to a separate written proposal.

## Liability

Shadow Design strives to keep published information accurate but cannot be held liable for temporary unavailability of the site.

## Governing law

[Governing law and jurisdiction to be completed.]`,
  },
};
