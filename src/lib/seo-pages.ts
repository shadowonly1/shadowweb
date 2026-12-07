export const SEO_PAGES = ["home", "studio", "services", "projects", "insights", "contact", "privacy", "legal", "terms"] as const;
export type SeoPageKey = (typeof SEO_PAGES)[number];
