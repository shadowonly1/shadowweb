/**
 * Shadow Design — modèle de données (PostgreSQL · Drizzle ORM)
 * Toute modification : `npm run db:generate` puis `npm run db:migrate`.
 */
import { relations, sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

const id = () => text("id").primaryKey().$defaultFn(() => crypto.randomUUID());
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdateFn(() => new Date());
const textArray = (name: string) => text(name).array().notNull().default(sql`'{}'::text[]`);

// ───────────────────────────── Énumérations

export const localeEnum = pgEnum("locale", ["fr", "en"]);
export const roleEnum = pgEnum("role", ["SUPER_ADMIN", "EDITOR", "MANAGER"]);
export const userStatusEnum = pgEnum("user_status", ["ACTIVE", "DISABLED"]);
export const publishStatusEnum = pgEnum("publish_status", ["DRAFT", "PUBLISHED", "ARCHIVED"]);
export const projectCategoryEnum = pgEnum("project_category", [
  "WEB",
  "MOBILE",
  "BRANDING",
  "GRAPHIC",
  "SOFTWARE",
  "UIUX",
  "INNOVATION",
]);
export const leadStatusEnum = pgEnum("lead_status", [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "PROPOSAL_SENT",
  "WON",
  "LOST",
]);
export const leadEventTypeEnum = pgEnum("lead_event_type", ["CREATED", "STATUS_CHANGED", "NOTE_ADDED", "UPDATED"]);
export const testimonialStatusEnum = pgEnum("testimonial_status", ["PENDING", "PUBLISHED", "HIDDEN"]);
export const mediaTypeEnum = pgEnum("media_type", ["IMAGE", "VIDEO", "DOCUMENT"]);
export const storageProviderEnum = pgEnum("storage_provider", ["CLOUDINARY", "LOCAL"]);

export type Locale = (typeof localeEnum.enumValues)[number];
export type Role = (typeof roleEnum.enumValues)[number];
export type PublishStatus = (typeof publishStatusEnum.enumValues)[number];
export type ProjectCategory = (typeof projectCategoryEnum.enumValues)[number];
export type LeadStatus = (typeof leadStatusEnum.enumValues)[number];
export type TestimonialStatus = (typeof testimonialStatusEnum.enumValues)[number];

// ───────────────────────────── Comptes

export const users = pgTable("users", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("EDITOR"),
  status: userStatusEnum("status").notNull().default("ACTIVE"),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

// ───────────────────────────── Médias

export const media = pgTable(
  "media",
  {
    id: id(),
    provider: storageProviderEnum("provider").notNull().default("CLOUDINARY"),
    url: text("url").notNull(),
    publicId: text("public_id"),
    type: mediaTypeEnum("type").notNull().default("IMAGE"),
    mime: text("mime").notNull(),
    size: integer("size").notNull(),
    width: integer("width"),
    height: integer("height"),
    filename: text("filename").notNull(),
    folder: text("folder").notNull().default("general"),
    altFr: text("alt_fr"),
    altEn: text("alt_en"),
    createdById: text("created_by_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [index("media_folder_idx").on(t.folder), index("media_type_idx").on(t.type)],
);

// ───────────────────────────── Portfolio

export const projects = pgTable(
  "projects",
  {
    id: id(),
    category: projectCategoryEnum("category").notNull(),
    status: publishStatusEnum("status").notNull().default("DRAFT"),
    featured: boolean("featured").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    /** Projet confidentiel : jamais affiché publiquement, même publié. */
    confidential: boolean("confidential").notNull().default(false),
    /** Contenu de démonstration : badge « Démo » obligatoire côté public. */
    isDemo: boolean("is_demo").notNull().default(false),
    clientName: text("client_name"),
    /** Le nom du client n'est affiché que si sa publication est autorisée. */
    clientPublic: boolean("client_public").notNull().default(false),
    year: integer("year"),
    liveUrl: text("live_url"),
    videoUrl: text("video_url"),
    technologies: textArray("technologies"),
    coverId: text("cover_id").references(() => media.id, { onDelete: "set null" }),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("projects_status_category_idx").on(t.status, t.category), index("projects_featured_idx").on(t.featured)],
);

export const projectTranslations = pgTable(
  "project_translations",
  {
    id: id(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    summary: text("summary").notNull(),
    context: text("context"),
    challenge: text("challenge"),
    objectives: text("objectives"),
    approach: text("approach"),
    solution: text("solution"),
    results: text("results"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
  },
  (t) => [
    uniqueIndex("project_tr_project_locale_uq").on(t.projectId, t.locale),
    uniqueIndex("project_tr_locale_slug_uq").on(t.locale, t.slug),
  ],
);

export const projectMedia = pgTable(
  "project_media",
  {
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    mediaId: text("media_id")
      .notNull()
      .references(() => media.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.mediaId] })],
);

// ───────────────────────────── Services

export const services = pgTable("services", {
  id: id(),
  key: text("key").notNull().unique(),
  icon: text("icon").notNull().default("spark"),
  sortOrder: integer("sort_order").notNull().default(0),
  status: publishStatusEnum("status").notNull().default("PUBLISHED"),
  technologies: textArray("technologies"),
  coverId: text("cover_id").references(() => media.id, { onDelete: "set null" }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const serviceTranslations = pgTable(
  "service_translations",
  {
    id: id(),
    serviceId: text("service_id")
      .notNull()
      .references(() => services.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    tagline: text("tagline").notNull(),
    description: text("description").notNull(),
    needs: textArray("needs"),
    approach: text("approach"),
    deliverables: textArray("deliverables"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
  },
  (t) => [
    uniqueIndex("service_tr_service_locale_uq").on(t.serviceId, t.locale),
    uniqueIndex("service_tr_locale_slug_uq").on(t.locale, t.slug),
  ],
);

/** Projets associés à un service (affichés sur la page service). */
export const projectServices = pgTable(
  "project_services",
  {
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    serviceId: text("service_id")
      .notNull()
      .references(() => services.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.serviceId] })],
);

// ───────────────────────────── Journal

export const articleCategories = pgTable("article_categories", {
  id: id(),
  nameFr: text("name_fr").notNull(),
  nameEn: text("name_en").notNull(),
  slugFr: text("slug_fr").notNull().unique(),
  slugEn: text("slug_en").notNull().unique(),
});

export const articles = pgTable(
  "articles",
  {
    id: id(),
    status: publishStatusEnum("status").notNull().default("DRAFT"),
    isDemo: boolean("is_demo").notNull().default(false),
    /** Publication programmée : status PUBLISHED + publishedAt dans le futur. */
    publishedAt: timestamp("published_at", { withTimezone: true }),
    authorId: text("author_id").references(() => users.id, { onDelete: "set null" }),
    categoryId: text("category_id").references(() => articleCategories.id, { onDelete: "set null" }),
    coverId: text("cover_id").references(() => media.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("articles_status_published_idx").on(t.status, t.publishedAt)],
);

export const articleTranslations = pgTable(
  "article_translations",
  {
    id: id(),
    articleId: text("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    excerpt: text("excerpt").notNull(),
    content: text("content").notNull(),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
  },
  (t) => [
    uniqueIndex("article_tr_article_locale_uq").on(t.articleId, t.locale),
    uniqueIndex("article_tr_locale_slug_uq").on(t.locale, t.slug),
  ],
);

// ───────────────────────────── Prospects

export const leads = pgTable(
  "leads",
  {
    id: id(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    company: text("company"),
    serviceId: text("service_id").references(() => services.id, { onDelete: "set null" }),
    message: text("message").notNull(),
    budget: text("budget"),
    timeline: text("timeline"),
    locale: localeEnum("locale").notNull().default("fr"),
    consent: boolean("consent").notNull().default(false),
    consentAt: timestamp("consent_at", { withTimezone: true }),
    status: leadStatusEnum("status").notNull().default("NEW"),
    source: text("source"),
    ipHash: text("ip_hash"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("leads_status_created_idx").on(t.status, t.createdAt), index("leads_email_idx").on(t.email)],
);

export const leadAttachments = pgTable("lead_attachments", {
  id: id(),
  leadId: text("lead_id")
    .notNull()
    .references(() => leads.id, { onDelete: "cascade" }),
  provider: storageProviderEnum("provider").notNull(),
  /** Cloudinary : public_id (type authenticated) · Local : chemin relatif dans storage/private */
  key: text("key").notNull(),
  resourceType: text("resource_type").notNull().default("raw"),
  format: text("format"),
  filename: text("filename").notNull(),
  mime: text("mime").notNull(),
  size: integer("size").notNull(),
});

export const leadNotes = pgTable("lead_notes", {
  id: id(),
  leadId: text("lead_id")
    .notNull()
    .references(() => leads.id, { onDelete: "cascade" }),
  authorId: text("author_id").references(() => users.id, { onDelete: "set null" }),
  body: text("body").notNull(),
  createdAt: createdAt(),
});

export const leadEvents = pgTable("lead_events", {
  id: id(),
  leadId: text("lead_id")
    .notNull()
    .references(() => leads.id, { onDelete: "cascade" }),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  type: leadEventTypeEnum("type").notNull(),
  fromValue: text("from_value"),
  toValue: text("to_value"),
  createdAt: createdAt(),
});

// ───────────────────────────── Témoignages

export const testimonials = pgTable("testimonials", {
  id: id(),
  authorName: text("author_name").notNull(),
  authorRole: text("author_role"),
  organization: text("organization"),
  /** L'organisation n'est affichée que si elle est autorisée. */
  showOrganization: boolean("show_organization").notNull().default(false),
  quoteFr: text("quote_fr"),
  quoteEn: text("quote_en"),
  status: testimonialStatusEnum("status").notNull().default("PENDING"),
  /** Validation de l'authenticité (accord écrit du client). */
  validatedAt: timestamp("validated_at", { withTimezone: true }),
  validatedBy: text("validated_by"),
  sortOrder: integer("sort_order").notNull().default(0),
  photoId: text("photo_id").references(() => media.id, { onDelete: "set null" }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

// ───────────────────────────── SEO des pages statiques

export const pageSeo = pgTable(
  "page_seo",
  {
    id: id(),
    pageKey: text("page_key").notNull(),
    locale: localeEnum("locale").notNull(),
    title: text("title"),
    description: text("description"),
    ogImageUrl: text("og_image_url"),
    noindex: boolean("noindex").notNull().default(false),
  },
  (t) => [uniqueIndex("page_seo_key_locale_uq").on(t.pageKey, t.locale)],
);

// ───────────────────────────── Configuration & traçabilité

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: updatedAt(),
});

export const activityLogs = pgTable(
  "activity_logs",
  {
    id: id(),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id"),
    summary: text("summary").notNull(),
    meta: jsonb("meta"),
    createdAt: createdAt(),
  },
  (t) => [index("activity_created_idx").on(t.createdAt), index("activity_entity_idx").on(t.entityType, t.entityId)],
);

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});

// ───────────────────────────── Relations (requêtes relationnelles)

export const usersRelations = relations(users, ({ many }) => ({
  articles: many(articles),
  activity: many(activityLogs),
}));

export const mediaRelations = relations(media, ({ one }) => ({
  createdBy: one(users, { fields: [media.createdById], references: [users.id] }),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  cover: one(media, { fields: [projects.coverId], references: [media.id] }),
  translations: many(projectTranslations),
  gallery: many(projectMedia),
  services: many(projectServices),
}));

export const projectTranslationsRelations = relations(projectTranslations, ({ one }) => ({
  project: one(projects, { fields: [projectTranslations.projectId], references: [projects.id] }),
}));

export const projectMediaRelations = relations(projectMedia, ({ one }) => ({
  project: one(projects, { fields: [projectMedia.projectId], references: [projects.id] }),
  media: one(media, { fields: [projectMedia.mediaId], references: [media.id] }),
}));

export const servicesRelations = relations(services, ({ one, many }) => ({
  cover: one(media, { fields: [services.coverId], references: [media.id] }),
  translations: many(serviceTranslations),
  projects: many(projectServices),
}));

export const serviceTranslationsRelations = relations(serviceTranslations, ({ one }) => ({
  service: one(services, { fields: [serviceTranslations.serviceId], references: [services.id] }),
}));

export const projectServicesRelations = relations(projectServices, ({ one }) => ({
  project: one(projects, { fields: [projectServices.projectId], references: [projects.id] }),
  service: one(services, { fields: [projectServices.serviceId], references: [services.id] }),
}));

export const articleCategoriesRelations = relations(articleCategories, ({ many }) => ({
  articles: many(articles),
}));

export const articlesRelations = relations(articles, ({ one, many }) => ({
  author: one(users, { fields: [articles.authorId], references: [users.id] }),
  category: one(articleCategories, { fields: [articles.categoryId], references: [articleCategories.id] }),
  cover: one(media, { fields: [articles.coverId], references: [media.id] }),
  translations: many(articleTranslations),
}));

export const articleTranslationsRelations = relations(articleTranslations, ({ one }) => ({
  article: one(articles, { fields: [articleTranslations.articleId], references: [articles.id] }),
}));

export const leadsRelations = relations(leads, ({ one, many }) => ({
  service: one(services, { fields: [leads.serviceId], references: [services.id] }),
  attachments: many(leadAttachments),
  notes: many(leadNotes),
  events: many(leadEvents),
}));

export const leadAttachmentsRelations = relations(leadAttachments, ({ one }) => ({
  lead: one(leads, { fields: [leadAttachments.leadId], references: [leads.id] }),
}));

export const leadNotesRelations = relations(leadNotes, ({ one }) => ({
  lead: one(leads, { fields: [leadNotes.leadId], references: [leads.id] }),
  author: one(users, { fields: [leadNotes.authorId], references: [users.id] }),
}));

export const leadEventsRelations = relations(leadEvents, ({ one }) => ({
  lead: one(leads, { fields: [leadEvents.leadId], references: [leads.id] }),
  user: one(users, { fields: [leadEvents.userId], references: [users.id] }),
}));

export const testimonialsRelations = relations(testimonials, ({ one }) => ({
  photo: one(media, { fields: [testimonials.photoId], references: [media.id] }),
}));

export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  user: one(users, { fields: [activityLogs.userId], references: [users.id] }),
}));
