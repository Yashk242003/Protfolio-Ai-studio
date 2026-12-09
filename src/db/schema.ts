import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  isAdmin: boolean('is_admin').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const profiles = pgTable('profiles', {
  id: serial('id').primaryKey(),
  fullName: text('full_name').notNull(),
  roleTitle: text('role_title').notNull(),
  shortIntro: text('short_intro').notNull(),
  aboutIntro: text('about_intro').notNull(),
  designPhilosophy: text('design_philosophy').notNull(),
  location: text('location').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default('+41 44 555 01 92'),
  whatsappNumber: text('whatsapp_number').notNull(),
  availabilityText: text('availability_text').notNull(),
  isAvailable: boolean('is_available').notNull().default(true),
  yearsExperience: text('years_experience').notNull().default('8+'),
  projectsDelivered: text('projects_delivered').notNull().default('64+'),
  awardsWon: text('awards_won').notNull().default('14'),
  profileImageUrl: text('profile_image_url').notNull(),
  resumePdfUrl: text('resume_pdf_url').notNull().default(''),
  resumeFileName: text('resume_file_name').notNull().default('Maya_Linwood_Resume.pdf'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  brandName: text('brand_name').notNull(),
  logoUrl: text('logo_url').notNull().default(''),
  faviconUrl: text('favicon_url').notNull().default(''),
  accentColor: text('accent_color').notNull().default('#D5FF3F'),
  heroHeading: text('hero_heading').notNull(),
  heroSubtitle: text('hero_subtitle').notNull(),
  heroDescription: text('hero_description').notNull(),
  primaryCtaLabel: text('primary_cta_label').notNull().default('Explore My Work'),
  primaryCtaLink: text('primary_cta_link').notNull().default('#featured-work'),
  secondaryCtaLabel: text('secondary_cta_label').notNull().default("Let's Talk"),
  secondaryCtaLink: text('secondary_cta_link').notNull().default('/contact'),
  seoTitle: text('seo_title').notNull(),
  seoDescription: text('seo_description').notNull(),
  ogImageUrl: text('og_image_url').notNull().default(''),
  footerNote: text('footer_note').notNull().default('Designed with Swiss precision.'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const categories = pgTable(
  'categories',
  {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull().unique(),
    description: text('description').notNull().default(''),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('categories_sort_idx').on(table.sortOrder)]
);

export const projects = pgTable(
  'projects',
  {
    id: serial('id').primaryKey(),
    title: text('title').notNull(),
    slug: text('slug').notNull().unique(),
    categoryId: integer('category_id')
      .references(() => categories.id, { onDelete: 'set null' }),
    shortDescription: text('short_description').notNull(),
    overview: text('overview').notNull(),
    challenge: text('challenge').notNull(),
    solution: text('solution').notNull(),
    designProcess: text('design_process').notNull(),
    clientName: text('client_name').notNull().default(''),
    deliverables: text('deliverables').notNull().default(''),
    tools: text('tools').notNull().default('Figma · Adobe Illustrator · Adobe Photoshop'),
    seoTitle: text('seo_title').notNull().default(''),
    seoDescription: text('seo_description').notNull().default(''),
    year: text('year').notNull(),
    coverImageUrl: text('cover_image_url').notNull(),
    isFeatured: boolean('is_featured').notNull().default(false),
    isPublished: boolean('is_published').notNull().default(true),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('projects_category_idx').on(table.categoryId),
    index('projects_published_sort_idx').on(table.isPublished, table.sortOrder),
  ]
);

export const projectImages = pgTable(
  'project_images',
  {
    id: serial('id').primaryKey(),
    projectId: integer('project_id')
      .references(() => projects.id, { onDelete: 'cascade' })
      .notNull(),
    imageUrl: text('image_url').notNull(),
    caption: text('caption').notNull().default(''),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('project_images_project_idx').on(table.projectId, table.sortOrder)]
);

export const skills = pgTable(
  'skills',
  {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    skillGroup: text('skill_group').notNull().default('core'), // 'core' | 'tool'
    proficiency: integer('proficiency').notNull().default(90),
    description: text('description').notNull().default(''),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('skills_group_sort_idx').on(table.skillGroup, table.sortOrder)]
);

export const services = pgTable(
  'services',
  {
    id: serial('id').primaryKey(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    deliverables: text('deliverables').notNull().default(''),
    imageUrl: text('image_url').notNull().default(''),
    sortOrder: integer('sort_order').notNull().default(0),
    isVisible: boolean('is_visible').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('services_sort_idx').on(table.sortOrder)]
);

export const experience = pgTable(
  'experience',
  {
    id: serial('id').primaryKey(),
    role: text('role').notNull(),
    company: text('company').notNull(),
    location: text('location').notNull().default(''),
    period: text('period').notNull(),
    isCurrent: boolean('is_current').notNull().default(false),
    description: text('description').notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('experience_sort_idx').on(table.sortOrder)]
);

export const education = pgTable(
  'education',
  {
    id: serial('id').primaryKey(),
    degree: text('degree').notNull(),
    institution: text('institution').notNull(),
    location: text('location').notNull().default(''),
    period: text('period').notNull(),
    details: text('details').notNull().default(''),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('education_sort_idx').on(table.sortOrder)]
);

export const contactMessages = pgTable(
  'contact_messages',
  {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    subject: text('subject').notNull(),
    message: text('message').notNull(),
    status: text('status').notNull().default('unread'), // 'unread' | 'read' | 'replied'
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('contact_messages_created_idx').on(table.createdAt)]
);

export const socialLinks = pgTable(
  'social_links',
  {
    id: serial('id').primaryKey(),
    platform: text('platform').notNull(),
    label: text('label').notNull(),
    url: text('url').notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    isVisible: boolean('is_visible').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('social_links_sort_idx').on(table.sortOrder)]
);

export const mediaAssets = pgTable('media_assets', {
  id: serial('id').primaryKey(),
  filename: text('filename').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  bucket: text('bucket').notNull().default('portfolio-images'),
  dataBase64: text('data_base64').notNull(),
  uploadedByUid: text('uploaded_by_uid').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Drizzle Relations
export const categoriesRelations = relations(categories, ({ many }) => ({
  projects: many(projects),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  category: one(categories, {
    fields: [projects.categoryId],
    references: [categories.id],
  }),
  images: many(projectImages),
}));

export const projectImagesRelations = relations(projectImages, ({ one }) => ({
  project: one(projects, {
    fields: [projectImages.projectId],
    references: [projects.id],
  }),
}));
