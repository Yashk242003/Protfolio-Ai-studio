import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from './src/db/index.ts';
import {
  categories,
  contactMessages,
  education,
  experience,
  profiles,
  projectImages,
  projects,
  services,
  siteSettings,
  skills,
  socialLinks,
} from './src/db/schema.ts';
import {
  createContactMessage,
  createMediaAsset,
  deleteMediaAsset,
  getAdminBootstrap,
  getMediaAssetById,
  getMediaList,
  getPublicPortfolio,
} from './src/db/queries.ts';
import { requireAdmin, requireAuth, syncAndCheckAdmin, type AuthRequest } from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isSafeUrl = (value: string): boolean => {
  if (!value) return true;
  if (value.startsWith('/')) return !value.startsWith('//');
  try {
    const parsed = new URL(value);
    return ['http:', 'https:', 'mailto:'].includes(parsed.protocol);
  } catch {
    return false;
  }
};

const safeUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(isSafeUrl, { message: 'URL must be a valid http(s), mailto, or relative path' });

const slugify = (raw: string): string =>
  raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `item-${Date.now()}`;

function generateMinimalPdf(profile: {
  fullName: string;
  roleTitle: string;
  location: string;
  email: string;
  aboutIntro: string;
}): Buffer {
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const lines = [
    profile.fullName.toUpperCase(),
    profile.roleTitle,
    `${profile.location} | ${profile.email}`,
    '',
    'PROFILE',
    ...profile.aboutIntro.match(/.{1,82}(\s|$)/g)?.map((l) => l.trim()) ?? [profile.aboutIntro],
    '',
    'CORE CAPABILITIES',
    'Brand Identity Design | Logo Systems | UI/UX Design | Packaging | Print & Outdoor Advertising',
    '',
    'TOOLS',
    'Adobe Photoshop | Adobe Illustrator | Figma | Adobe XD',
  ];

  const textOps = lines
    .map((line, i) => {
      const size = i === 0 ? 18 : i === 1 ? 11 : 10;
      const y = 760 - i * 18;
      return `BT /F1 ${size} Tf 54 ${y} Td (${esc(line)}) Tj ET`;
    })
    .join('\n');

  const objs: string[] = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${Buffer.byteLength(textOps, 'utf8')} >> stream\n${textOps}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objs) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj + '\n';
  }
  const xrefPos = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
  return Buffer.from(pdf, 'utf8');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '10mb' }));

  const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization'
    );
    res.setHeader(
      'Access-Control-Allow-Methods',
      'GET, POST, PUT, PATCH, DELETE, OPTIONS'
    );
  }

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

  // Public Portfolio API
  app.get('/api/portfolio', async (_req, res) => {
    try {
      const data = await getPublicPortfolio();
      res.json(data);
    } catch (error) {
      console.error('GET /api/portfolio failed:', error);
      res.status(500).json({ error: 'Unable to load portfolio content right now.' });
    }
  });

  // Dynamic fallback Resume PDF generator (used until admin uploads a custom PDF)
  app.get('/api/resume/default', async (_req, res) => {
    try {
      const data = await getPublicPortfolio();
      const pdfBuf = generateMinimalPdf(data.profile);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${(data.profile.resumeFileName || 'Resume.pdf').replace(/[^a-zA-Z0-9._-]/g, '_')}"`
      );
      res.send(pdfBuf);
    } catch (error) {
      console.error('GET /api/resume/default failed:', error);
      res.status(500).json({ error: 'Unable to generate resume PDF.' });
    }
  });

  // Public Media Serving (uploaded images and custom resume PDFs from PostgreSQL)
  app.get('/api/media/:id', async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid media id' });
      return;
    }
    try {
      const asset = await getMediaAssetById(id);
      if (!asset) {
        res.status(404).json({ error: 'Media asset not found' });
        return;
      }
      const buffer = Buffer.from(asset.dataBase64, 'base64');
      res.setHeader('Content-Type', asset.mimeType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      if (asset.mimeType === 'application/pdf') {
        const safeName = asset.filename.replace(/[^a-zA-Z0-9._-]/g, '_');
        res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
      }
      res.send(buffer);
    } catch (error) {
      console.error('GET /api/media/:id failed:', error);
      res.status(500).json({ error: 'Failed to serve media asset' });
    }
  });

  // Public Contact Form Submission
  const contactSchema = z.object({
    name: z.string().trim().min(2, 'Name is required').max(120),
    email: z.string().trim().email('Valid email address is required').max(180),
    subject: z.string().trim().min(2, 'Subject is required').max(180),
    message: z.string().trim().min(10, 'Message must be at least 10 characters').max(5000),
  });

  app.post('/api/contact', async (req, res) => {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid contact form submission',
      });
      return;
    }
    try {
      const created = await createContactMessage(parsed.data);
      res.status(201).json({ message: created });
    } catch (error) {
      console.error('POST /api/contact failed:', error);
      res.status(500).json({ error: 'Unable to send your message right now. Please try again.' });
    }
  });

  // Auth status endpoint (checks Firebase token + syncs admin status)
  app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const isAdmin = await syncAndCheckAdmin(req.user!);
      res.json({
        uid: req.user!.uid,
        email: req.user!.email ?? '',
        name: req.user!.name ?? '',
        isAdmin,
      });
    } catch (error) {
      console.error('GET /api/auth/me failed:', error);
      res.status(500).json({ error: 'Unable to verify account status.' });
    }
  });

  // Admin Bootstrap (all editable tables + contact messages)
  app.get('/api/admin/bootstrap', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const data = await getAdminBootstrap();
      res.json({
        ...data,
        adminEmail: req.user?.email ?? '',
      });
    } catch (error) {
      console.error('GET /api/admin/bootstrap failed:', error);
      res.status(500).json({ error: 'Unable to load admin data.' });
    }
  });

  // Admin Media Library (list, upload, delete — images & PDFs persisted in PostgreSQL)
  const ALLOWED_MIME = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'application/pdf',
  ]);

  const ALLOWED_BUCKETS = z.enum([
    'portfolio-images',
    'project-gallery',
    'profile-assets',
    'documents',
  ]);

  app.get('/api/admin/media', requireAdmin, async (_req, res) => {
    try {
      const list = await getMediaList();
      res.json({ media: list });
    } catch (error) {
      console.error('GET /api/admin/media failed:', error);
      res.status(500).json({ error: 'Unable to load media library.' });
    }
  });

  const mediaUploadSchema = z.object({
    filename: z.string().trim().min(1).max(200),
    mimeType: z.string().refine((m) => ALLOWED_MIME.has(m), {
      message: 'Only JPG, PNG, WebP, GIF images and PDF files are supported',
    }),
    bucket: ALLOWED_BUCKETS.default('portfolio-images'),
    dataBase64: z.string().min(10).max(9_000_000),
  });

  app.post('/api/admin/media', requireAdmin, async (req: AuthRequest, res) => {
    const parsed = mediaUploadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid file payload' });
      return;
    }
    try {
      const cleanBase64 = parsed.data.dataBase64.replace(/^data:[^;]+;base64,/, '');
      const buf = Buffer.from(cleanBase64, 'base64');
      if (buf.byteLength === 0 || buf.byteLength > 6 * 1024 * 1024) {
        res.status(400).json({ error: 'File must be between 1 byte and 6 MB' });
        return;
      }
      const uniquePrefix = Date.now().toString(36);
      const safeOriginal = parsed.data.filename.replace(/[^a-zA-Z0-9._-]/g, '_');
      const created = await createMediaAsset({
        filename: `${uniquePrefix}_${safeOriginal}`,
        mimeType: parsed.data.mimeType,
        sizeBytes: buf.byteLength,
        bucket: parsed.data.bucket,
        dataBase64: cleanBase64,
        uploadedByUid: req.user!.uid,
      });
      res.status(201).json({
        id: created.id,
        url: `/api/media/${created.id}`,
        filename: created.filename,
        mimeType: created.mimeType,
        sizeBytes: created.sizeBytes,
        bucket: created.bucket,
        createdAt: created.createdAt,
      });
    } catch (error) {
      console.error('POST /api/admin/media failed:', error);
      res.status(500).json({ error: 'Failed to store uploaded file' });
    }
  });

  app.delete('/api/admin/media/:id', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid media asset ID' });
      return;
    }
    try {
      await deleteMediaAsset(id);
      res.json({ deleted: true });
    } catch (error) {
      console.error('DELETE /api/admin/media/:id failed:', error);
      res.status(500).json({ error: 'Failed to delete media file' });
    }
  });

  // Admin: Update Site Settings
  const siteSettingsSchema = z.object({
    brandName: z.string().trim().min(1).max(100),
    logoUrl: safeUrlSchema.default(''),
    faviconUrl: safeUrlSchema.default(''),
    accentColor: z
      .string()
      .trim()
      .regex(/^#[0-9A-Fa-f]{6}$/, 'Accent color must be a valid 6-digit hex color')
      .default('#D5FF3F'),
    heroHeading: z.string().trim().min(2).max(240),
    heroSubtitle: z.string().trim().min(2).max(200),
    heroDescription: z.string().trim().min(5).max(1000),
    primaryCtaLabel: z.string().trim().min(1).max(80).default('Explore My Work'),
    primaryCtaLink: safeUrlSchema.default('#featured-work'),
    secondaryCtaLabel: z.string().trim().min(1).max(80).default("Let's Talk"),
    secondaryCtaLink: safeUrlSchema.default('/contact'),
    seoTitle: z.string().trim().min(2).max(160),
    seoDescription: z.string().trim().min(5).max(320),
    ogImageUrl: safeUrlSchema.default(''),
    footerNote: z.string().trim().max(240).default(''),
  });

  app.put('/api/admin/settings', requireAdmin, async (req, res) => {
    const parsed = siteSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid settings' });
      return;
    }
    try {
      const existing = await db.select().from(siteSettings).limit(1);
      if (existing.length === 0) {
        const [created] = await db.insert(siteSettings).values(parsed.data).returning();
        res.json(created);
        return;
      }
      const [updated] = await db
        .update(siteSettings)
        .set({ ...parsed.data, updatedAt: new Date() })
        .where(eq(siteSettings.id, existing[0].id))
        .returning();
      res.json(updated);
    } catch (error) {
      console.error('PUT /api/admin/settings failed:', error);
      res.status(500).json({ error: 'Failed to save site settings' });
    }
  });

  // Admin: Update Profile
  const profileSchema = z.object({
    fullName: z.string().trim().min(1).max(120),
    roleTitle: z.string().trim().min(1).max(180),
    shortIntro: z.string().trim().min(5).max(600),
    aboutIntro: z.string().trim().min(5).max(3000),
    designPhilosophy: z.string().trim().min(5).max(3000),
    location: z.string().trim().min(1).max(160),
    email: z.string().trim().email().max(180),
    phone: z.string().trim().max(50).default(''),
    whatsappNumber: z.string().trim().min(3).max(40),
    availabilityText: z.string().trim().min(1).max(120),
    isAvailable: z.boolean(),
    yearsExperience: z.string().trim().max(20),
    projectsDelivered: z.string().trim().max(20),
    awardsWon: z.string().trim().max(20),
    profileImageUrl: safeUrlSchema,
    resumePdfUrl: safeUrlSchema.default(''),
    resumeFileName: z.string().trim().max(180).default('Resume.pdf'),
  });

  app.put('/api/admin/profile', requireAdmin, async (req, res) => {
    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile data' });
      return;
    }
    try {
      const existing = await db.select().from(profiles).limit(1);
      if (existing.length === 0) {
        const [created] = await db.insert(profiles).values(parsed.data).returning();
        res.json(created);
        return;
      }
      const [updated] = await db
        .update(profiles)
        .set({ ...parsed.data, updatedAt: new Date() })
        .where(eq(profiles.id, existing[0].id))
        .returning();
      res.json(updated);
    } catch (error) {
      console.error('PUT /api/admin/profile failed:', error);
      res.status(500).json({ error: 'Failed to update profile' });
    }
  });

  app.delete('/api/admin/profile/resume', requireAdmin, async (_req, res) => {
    try {
      const existing = await db.select().from(profiles).limit(1);
      if (existing.length === 0) {
        res.status(404).json({ error: 'Profile not found' });
        return;
      }
      const [updated] = await db
        .update(profiles)
        .set({ resumePdfUrl: '', resumeFileName: '', updatedAt: new Date() })
        .where(eq(profiles.id, existing[0].id))
        .returning();
      res.json(updated);
    } catch (error) {
      console.error('DELETE /api/admin/profile/resume failed:', error);
      res.status(500).json({ error: 'Failed to remove resume' });
    }
  });

  // Admin: Projects CRUD + Duplicate + Gallery Images
  const projectSchema = z.object({
    title: z.string().trim().min(1).max(180),
    slug: z.string().trim().max(180).optional(),
    categoryId: z.number().int().positive().nullable(),
    shortDescription: z.string().trim().min(2).max(600),
    overview: z.string().trim().min(2).max(4000),
    challenge: z.string().trim().min(2).max(4000),
    solution: z.string().trim().min(2).max(4000),
    designProcess: z.string().trim().min(2).max(4000),
    clientName: z.string().trim().max(160).default(''),
    deliverables: z.string().trim().max(400).default(''),
    tools: z.string().trim().max(400).default(''),
    seoTitle: z.string().trim().max(160).default(''),
    seoDescription: z.string().trim().max(320).default(''),
    year: z.string().trim().min(2).max(20),
    coverImageUrl: safeUrlSchema,
    isFeatured: z.boolean().default(false),
    isPublished: z.boolean().default(true),
    sortOrder: z.number().int().default(0),
    images: z
      .array(
        z.object({
          imageUrl: safeUrlSchema,
          caption: z.string().trim().max(300).default(''),
          sortOrder: z.number().int().default(0),
        })
      )
      .optional(),
  });

  app.post('/api/admin/projects', requireAdmin, async (req, res) => {
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid project data' });
      return;
    }
    try {
      const { images: galleryList, ...projectBody } = parsed.data;
      const slug = slugify(projectBody.slug || projectBody.title);
      const [created] = await db
        .insert(projects)
        .values({ ...projectBody, slug })
        .returning();

      if (galleryList && galleryList.length > 0) {
        await db.insert(projectImages).values(
          galleryList.map((img, idx) => ({
            projectId: created.id,
            imageUrl: img.imageUrl,
            caption: img.caption,
            sortOrder: img.sortOrder || idx + 1,
          }))
        );
      }

      res.status(201).json(created);
    } catch (error) {
      console.error('POST /api/admin/projects failed:', error);
      res.status(500).json({ error: 'Failed to create project. Ensure the slug is unique.' });
    }
  });

  app.put('/api/admin/projects/:id', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid project ID' });
      return;
    }
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid project data' });
      return;
    }
    try {
      const { images: galleryList, ...projectBody } = parsed.data;
      const slug = slugify(projectBody.slug || projectBody.title);
      const [updated] = await db
        .update(projects)
        .set({ ...projectBody, slug, updatedAt: new Date() })
        .where(eq(projects.id, id))
        .returning();

      if (!updated) {
        res.status(404).json({ error: 'Project not found' });
        return;
      }

      if (galleryList) {
        await db.delete(projectImages).where(eq(projectImages.projectId, id));
        if (galleryList.length > 0) {
          await db.insert(projectImages).values(
            galleryList.map((img, idx) => ({
              projectId: id,
              imageUrl: img.imageUrl,
              caption: img.caption,
              sortOrder: img.sortOrder || idx + 1,
            }))
          );
        }
      }

      res.json(updated);
    } catch (error) {
      console.error('PUT /api/admin/projects/:id failed:', error);
      res.status(500).json({ error: 'Failed to update project' });
    }
  });

  app.post('/api/admin/projects/:id/duplicate', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid project ID' });
      return;
    }
    try {
      const sourceRows = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
      const source = sourceRows[0];
      if (!source) {
        res.status(404).json({ error: 'Project not found' });
        return;
      }
      const sourceImages = await db
        .select()
        .from(projectImages)
        .where(eq(projectImages.projectId, id));

      const uniqueSuffix = Date.now().toString(36).slice(-4);
      const [duplicated] = await db
        .insert(projects)
        .values({
          title: `${source.title} (Copy)`,
          slug: `${source.slug}-copy-${uniqueSuffix}`,
          categoryId: source.categoryId,
          shortDescription: source.shortDescription,
          overview: source.overview,
          challenge: source.challenge,
          solution: source.solution,
          designProcess: source.designProcess,
          clientName: source.clientName,
          deliverables: source.deliverables,
          tools: source.tools,
          seoTitle: source.seoTitle,
          seoDescription: source.seoDescription,
          year: source.year,
          coverImageUrl: source.coverImageUrl,
          isFeatured: false,
          isPublished: false,
          sortOrder: source.sortOrder + 1,
        })
        .returning();

      if (sourceImages.length > 0) {
        await db.insert(projectImages).values(
          sourceImages.map((img) => ({
            projectId: duplicated.id,
            imageUrl: img.imageUrl,
            caption: img.caption,
            sortOrder: img.sortOrder,
          }))
        );
      }

      res.status(201).json(duplicated);
    } catch (error) {
      console.error('POST /api/admin/projects/:id/duplicate failed:', error);
      res.status(500).json({ error: 'Failed to duplicate project' });
    }
  });

  app.delete('/api/admin/projects/:id', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid project ID' });
      return;
    }
    try {
      await db.delete(projects).where(eq(projects.id, id));
      res.json({ deleted: true });
    } catch (error) {
      console.error('DELETE /api/admin/projects/:id failed:', error);
      res.status(500).json({ error: 'Failed to delete project' });
    }
  });

  // Admin: Categories CRUD
  const categorySchema = z.object({
    name: z.string().trim().min(1).max(100),
    slug: z.string().trim().max(120).optional(),
    description: z.string().trim().max(400).default(''),
    sortOrder: z.number().int().default(0),
  });

  app.post('/api/admin/categories', requireAdmin, async (req, res) => {
    const parsed = categorySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category' });
      return;
    }
    try {
      const slug = slugify(parsed.data.slug || parsed.data.name);
      const [created] = await db
        .insert(categories)
        .values({ ...parsed.data, slug })
        .returning();
      res.status(201).json(created);
    } catch (error) {
      console.error('POST /api/admin/categories failed:', error);
      res.status(500).json({ error: 'Failed to create category' });
    }
  });

  app.put('/api/admin/categories/:id', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    const parsed = categorySchema.safeParse(req.body);
    if (!Number.isFinite(id) || !parsed.success) {
      res.status(400).json({ error: 'Invalid category payload' });
      return;
    }
    try {
      const slug = slugify(parsed.data.slug || parsed.data.name);
      const [updated] = await db
        .update(categories)
        .set({ ...parsed.data, slug })
        .where(eq(categories.id, id))
        .returning();
      res.json(updated);
    } catch (error) {
      console.error('PUT /api/admin/categories/:id failed:', error);
      res.status(500).json({ error: 'Failed to update category' });
    }
  });

  app.delete('/api/admin/categories/:id', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid category ID' });
      return;
    }
    try {
      await db.delete(categories).where(eq(categories.id, id));
      res.json({ deleted: true });
    } catch (error) {
      console.error('DELETE /api/admin/categories/:id failed:', error);
      res.status(500).json({ error: 'Failed to delete category' });
    }
  });

  // Admin: Skills CRUD
  const skillSchema = z.object({
    name: z.string().trim().min(1).max(120),
    skillGroup: z.enum(['core', 'tool']).default('core'),
    proficiency: z.number().int().min(1).max(100).default(90),
    description: z.string().trim().max(400).default(''),
    sortOrder: z.number().int().default(0),
  });

  app.post('/api/admin/skills', requireAdmin, async (req, res) => {
    const parsed = skillSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid skill data' });
      return;
    }
    try {
      const [created] = await db.insert(skills).values(parsed.data).returning();
      res.status(201).json(created);
    } catch (error) {
      console.error('POST /api/admin/skills failed:', error);
      res.status(500).json({ error: 'Failed to create skill' });
    }
  });

  app.put('/api/admin/skills/:id', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    const parsed = skillSchema.safeParse(req.body);
    if (!Number.isFinite(id) || !parsed.success) {
      res.status(400).json({ error: 'Invalid skill data' });
      return;
    }
    try {
      const [updated] = await db.update(skills).set(parsed.data).where(eq(skills.id, id)).returning();
      res.json(updated);
    } catch (error) {
      console.error('PUT /api/admin/skills/:id failed:', error);
      res.status(500).json({ error: 'Failed to update skill' });
    }
  });

  app.delete('/api/admin/skills/:id', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid skill ID' });
      return;
    }
    try {
      await db.delete(skills).where(eq(skills.id, id));
      res.json({ deleted: true });
    } catch (error) {
      console.error('DELETE /api/admin/skills/:id failed:', error);
      res.status(500).json({ error: 'Failed to delete skill' });
    }
  });

  // Admin: Services CRUD
  const serviceSchema = z.object({
    title: z.string().trim().min(1).max(160),
    description: z.string().trim().min(2).max(1000),
    deliverables: z.string().trim().max(400).default(''),
    imageUrl: safeUrlSchema.default(''),
    sortOrder: z.number().int().default(0),
    isVisible: z.boolean().default(true),
  });

  app.post('/api/admin/services', requireAdmin, async (req, res) => {
    const parsed = serviceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid service data' });
      return;
    }
    try {
      const [created] = await db.insert(services).values(parsed.data).returning();
      res.status(201).json(created);
    } catch (error) {
      console.error('POST /api/admin/services failed:', error);
      res.status(500).json({ error: 'Failed to create service' });
    }
  });

  app.put('/api/admin/services/:id', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    const parsed = serviceSchema.safeParse(req.body);
    if (!Number.isFinite(id) || !parsed.success) {
      res.status(400).json({ error: 'Invalid service data' });
      return;
    }
    try {
      const [updated] = await db
        .update(services)
        .set(parsed.data)
        .where(eq(services.id, id))
        .returning();
      res.json(updated);
    } catch (error) {
      console.error('PUT /api/admin/services/:id failed:', error);
      res.status(500).json({ error: 'Failed to update service' });
    }
  });

  app.delete('/api/admin/services/:id', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid service ID' });
      return;
    }
    try {
      await db.delete(services).where(eq(services.id, id));
      res.json({ deleted: true });
    } catch (error) {
      console.error('DELETE /api/admin/services/:id failed:', error);
      res.status(500).json({ error: 'Failed to delete service' });
    }
  });

  // Admin: Experience CRUD
  const experienceSchema = z.object({
    role: z.string().trim().min(1).max(160),
    company: z.string().trim().min(1).max(160),
    location: z.string().trim().max(160).default(''),
    period: z.string().trim().min(1).max(80),
    isCurrent: z.boolean().default(false),
    description: z.string().trim().min(2).max(1500),
    sortOrder: z.number().int().default(0),
  });

  app.post('/api/admin/experience', requireAdmin, async (req, res) => {
    const parsed = experienceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid experience data' });
      return;
    }
    try {
      const [created] = await db.insert(experience).values(parsed.data).returning();
      res.status(201).json(created);
    } catch (error) {
      console.error('POST /api/admin/experience failed:', error);
      res.status(500).json({ error: 'Failed to create experience item' });
    }
  });

  app.put('/api/admin/experience/:id', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    const parsed = experienceSchema.safeParse(req.body);
    if (!Number.isFinite(id) || !parsed.success) {
      res.status(400).json({ error: 'Invalid experience data' });
      return;
    }
    try {
      const [updated] = await db
        .update(experience)
        .set(parsed.data)
        .where(eq(experience.id, id))
        .returning();
      res.json(updated);
    } catch (error) {
      console.error('PUT /api/admin/experience/:id failed:', error);
      res.status(500).json({ error: 'Failed to update experience item' });
    }
  });

  app.delete('/api/admin/experience/:id', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid experience ID' });
      return;
    }
    try {
      await db.delete(experience).where(eq(experience.id, id));
      res.json({ deleted: true });
    } catch (error) {
      console.error('DELETE /api/admin/experience/:id failed:', error);
      res.status(500).json({ error: 'Failed to delete experience item' });
    }
  });

  // Admin: Education CRUD
  const educationSchema = z.object({
    degree: z.string().trim().min(1).max(200),
    institution: z.string().trim().min(1).max(200),
    location: z.string().trim().max(160).default(''),
    period: z.string().trim().min(1).max(80),
    details: z.string().trim().max(1000).default(''),
    sortOrder: z.number().int().default(0),
  });

  app.post('/api/admin/education', requireAdmin, async (req, res) => {
    const parsed = educationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid education data' });
      return;
    }
    try {
      const [created] = await db.insert(education).values(parsed.data).returning();
      res.status(201).json(created);
    } catch (error) {
      console.error('POST /api/admin/education failed:', error);
      res.status(500).json({ error: 'Failed to create education item' });
    }
  });

  app.put('/api/admin/education/:id', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    const parsed = educationSchema.safeParse(req.body);
    if (!Number.isFinite(id) || !parsed.success) {
      res.status(400).json({ error: 'Invalid education data' });
      return;
    }
    try {
      const [updated] = await db
        .update(education)
        .set(parsed.data)
        .where(eq(education.id, id))
        .returning();
      res.json(updated);
    } catch (error) {
      console.error('PUT /api/admin/education/:id failed:', error);
      res.status(500).json({ error: 'Failed to update education item' });
    }
  });

  app.delete('/api/admin/education/:id', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid education ID' });
      return;
    }
    try {
      await db.delete(education).where(eq(education.id, id));
      res.json({ deleted: true });
    } catch (error) {
      console.error('DELETE /api/admin/education/:id failed:', error);
      res.status(500).json({ error: 'Failed to delete education item' });
    }
  });

  // Admin: Social Links CRUD
  const socialSchema = z.object({
    platform: z.string().trim().min(1).max(80),
    label: z.string().trim().min(1).max(80),
    url: safeUrlSchema,
    sortOrder: z.number().int().default(0),
    isVisible: z.boolean().default(true),
  });

  app.post('/api/admin/social-links', requireAdmin, async (req, res) => {
    const parsed = socialSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid social link data' });
      return;
    }
    try {
      const [created] = await db.insert(socialLinks).values(parsed.data).returning();
      res.status(201).json(created);
    } catch (error) {
      console.error('POST /api/admin/social-links failed:', error);
      res.status(500).json({ error: 'Failed to create social link' });
    }
  });

  app.put('/api/admin/social-links/:id', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    const parsed = socialSchema.safeParse(req.body);
    if (!Number.isFinite(id) || !parsed.success) {
      res.status(400).json({ error: 'Invalid social link data' });
      return;
    }
    try {
      const [updated] = await db
        .update(socialLinks)
        .set(parsed.data)
        .where(eq(socialLinks.id, id))
        .returning();
      res.json(updated);
    } catch (error) {
      console.error('PUT /api/admin/social-links/:id failed:', error);
      res.status(500).json({ error: 'Failed to update social link' });
    }
  });

  app.delete('/api/admin/social-links/:id', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid social link ID' });
      return;
    }
    try {
      await db.delete(socialLinks).where(eq(socialLinks.id, id));
      res.json({ deleted: true });
    } catch (error) {
      console.error('DELETE /api/admin/social-links/:id failed:', error);
      res.status(500).json({ error: 'Failed to delete social link' });
    }
  });

  // Admin: Contact Messages Status & Deletion
  const messageStatusSchema = z.object({
    status: z.enum(['unread', 'read', 'replied']),
  });

  app.patch('/api/admin/messages/:id', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    const parsed = messageStatusSchema.safeParse(req.body);
    if (!Number.isFinite(id) || !parsed.success) {
      res.status(400).json({ error: 'Invalid message update' });
      return;
    }
    try {
      const [updated] = await db
        .update(contactMessages)
        .set({ status: parsed.data.status })
        .where(eq(contactMessages.id, id))
        .returning();
      res.json(updated);
    } catch (error) {
      console.error('PATCH /api/admin/messages/:id failed:', error);
      res.status(500).json({ error: 'Failed to update message status' });
    }
  });

  app.delete('/api/admin/messages/:id', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid message ID' });
      return;
    }
    try {
      await db.delete(contactMessages).where(eq(contactMessages.id, id));
      res.json({ deleted: true });
    } catch (error) {
      console.error('DELETE /api/admin/messages/:id failed:', error);
      res.status(500).json({ error: 'Failed to delete message' });
    }
  });

  // Vite dev middleware or production static build
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Portfolio server running on port ${PORT}`);
});

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
