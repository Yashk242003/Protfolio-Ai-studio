import { asc, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  categories,
  contactMessages,
  education,
  experience,
  mediaAssets,
  profiles,
  projectImages,
  projects,
  services,
  siteSettings,
  skills,
  socialLinks,
} from './schema.ts';
import { ensureSeeded } from './seed.ts';

function wrapDbError(context: string, error: unknown): never {
  console.error(`Database error (${context}):`, error);
  throw new Error('Database operation failed. Please try again later.', { cause: error });
}

export async function getPublicPortfolio() {
  try {
    await ensureSeeded();

    const [
      profileRows,
      settingsRows,
      categoryRows,
      projectRows,
      imageRows,
      skillRows,
      serviceRows,
      experienceRows,
      educationRows,
      socialRows,
    ] = await Promise.all([
      db.select().from(profiles).orderBy(asc(profiles.id)).limit(1),
      db.select().from(siteSettings).orderBy(asc(siteSettings.id)).limit(1),
      db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.id)),
      db
        .select()
        .from(projects)
        .where(eq(projects.isPublished, true))
        .orderBy(asc(projects.sortOrder), desc(projects.year), asc(projects.id)),
      db.select().from(projectImages).orderBy(asc(projectImages.sortOrder), asc(projectImages.id)),
      db.select().from(skills).orderBy(asc(skills.sortOrder), asc(skills.id)),
      db
        .select()
        .from(services)
        .where(eq(services.isVisible, true))
        .orderBy(asc(services.sortOrder), asc(services.id)),
      db.select().from(experience).orderBy(asc(experience.sortOrder), asc(experience.id)),
      db.select().from(education).orderBy(asc(education.sortOrder), asc(education.id)),
      db
        .select()
        .from(socialLinks)
        .where(eq(socialLinks.isVisible, true))
        .orderBy(asc(socialLinks.sortOrder), asc(socialLinks.id)),
    ]);

    const catById = new Map(categoryRows.map((c) => [c.id, c]));
    const imagesByProject = new Map<number, typeof imageRows>();
    for (const img of imageRows) {
      const list = imagesByProject.get(img.projectId) ?? [];
      list.push(img);
      imagesByProject.set(img.projectId, list);
    }

    const enrichedProjects = projectRows.map((p) => {
      const cat = p.categoryId ? catById.get(p.categoryId) : undefined;
      return {
        ...p,
        categoryName: cat?.name ?? 'Uncategorized',
        categorySlug: cat?.slug ?? 'uncategorized',
        images: imagesByProject.get(p.id) ?? [],
      };
    });

    return {
      profile: profileRows[0],
      settings: settingsRows[0],
      categories: categoryRows,
      projects: enrichedProjects,
      skills: skillRows,
      services: serviceRows,
      experience: experienceRows,
      education: educationRows,
      socialLinks: socialRows,
    };
  } catch (error) {
    wrapDbError('getPublicPortfolio', error);
  }
}

export async function getMediaList() {
  try {
    const rows = await db
      .select({
        id: mediaAssets.id,
        filename: mediaAssets.filename,
        mimeType: mediaAssets.mimeType,
        sizeBytes: mediaAssets.sizeBytes,
        bucket: mediaAssets.bucket,
        createdAt: mediaAssets.createdAt,
      })
      .from(mediaAssets)
      .orderBy(desc(mediaAssets.createdAt));

    return rows.map((row) => ({
      ...row,
      url: `/api/media/${row.id}`,
    }));
  } catch (error) {
    wrapDbError('getMediaList', error);
  }
}

export async function getAdminBootstrap() {
  try {
    await ensureSeeded();

    const [
      profileRows,
      settingsRows,
      categoryRows,
      projectRows,
      imageRows,
      skillRows,
      serviceRows,
      experienceRows,
      educationRows,
      socialRows,
      messageRows,
      mediaRows,
    ] = await Promise.all([
      db.select().from(profiles).orderBy(asc(profiles.id)).limit(1),
      db.select().from(siteSettings).orderBy(asc(siteSettings.id)).limit(1),
      db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.id)),
      db
        .select()
        .from(projects)
        .orderBy(asc(projects.sortOrder), desc(projects.year), asc(projects.id)),
      db.select().from(projectImages).orderBy(asc(projectImages.sortOrder), asc(projectImages.id)),
      db.select().from(skills).orderBy(asc(skills.sortOrder), asc(skills.id)),
      db.select().from(services).orderBy(asc(services.sortOrder), asc(services.id)),
      db.select().from(experience).orderBy(asc(experience.sortOrder), asc(experience.id)),
      db.select().from(education).orderBy(asc(education.sortOrder), asc(education.id)),
      db.select().from(socialLinks).orderBy(asc(socialLinks.sortOrder), asc(socialLinks.id)),
      db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)),
      getMediaList(),
    ]);

    const catById = new Map(categoryRows.map((c) => [c.id, c]));
    const imagesByProject = new Map<number, typeof imageRows>();
    for (const img of imageRows) {
      const list = imagesByProject.get(img.projectId) ?? [];
      list.push(img);
      imagesByProject.set(img.projectId, list);
    }

    const enrichedProjects = projectRows.map((p) => {
      const cat = p.categoryId ? catById.get(p.categoryId) : undefined;
      return {
        ...p,
        categoryName: cat?.name ?? 'Uncategorized',
        categorySlug: cat?.slug ?? 'uncategorized',
        images: imagesByProject.get(p.id) ?? [],
      };
    });

    // Real PostgreSQL analytics computed directly from queried rows
    const publishedProjects = enrichedProjects.filter((p) => p.isPublished).length;
    const draftProjects = enrichedProjects.length - publishedProjects;
    const featuredProjects = enrichedProjects.filter((p) => p.isFeatured).length;
    const unreadMessages = messageRows.filter((m) => m.status === 'unread').length;

    const projectsByCategory = categoryRows.map((cat) => {
      const matching = enrichedProjects.filter((p) => p.categoryId === cat.id);
      const published = matching.filter((p) => p.isPublished).length;
      return {
        name: cat.name.length > 18 ? `${cat.name.slice(0, 16)}…` : cat.name,
        published,
        draft: matching.length - published,
        total: matching.length,
      };
    });

    const yearMap = new Map<string, { year: string; published: number; draft: number }>();
    for (const p of enrichedProjects) {
      const yr = p.year || 'Unknown';
      const entry = yearMap.get(yr) ?? { year: yr, published: 0, draft: 0 };
      if (p.isPublished) entry.published += 1;
      else entry.draft += 1;
      yearMap.set(yr, entry);
    }
    const activityByYear = Array.from(yearMap.values()).sort((a, b) =>
      a.year.localeCompare(b.year)
    );

    return {
      profile: profileRows[0],
      settings: settingsRows[0],
      categories: categoryRows,
      projects: enrichedProjects,
      skills: skillRows,
      services: serviceRows,
      experience: experienceRows,
      education: educationRows,
      socialLinks: socialRows,
      messages: messageRows,
      media: mediaRows,
      analytics: {
        totalProjects: enrichedProjects.length,
        publishedProjects,
        draftProjects,
        featuredProjects,
        totalMessages: messageRows.length,
        unreadMessages,
        totalCategories: categoryRows.length,
        totalMedia: mediaRows.length,
        projectsByCategory,
        activityByYear,
      },
    };
  } catch (error) {
    wrapDbError('getAdminBootstrap', error);
  }
}

export async function createContactMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  try {
    const [created] = await db
      .insert(contactMessages)
      .values({
        name: input.name,
        email: input.email,
        subject: input.subject,
        message: input.message,
        status: 'unread',
      })
      .returning();
    return created;
  } catch (error) {
    wrapDbError('createContactMessage', error);
  }
}

export async function getMediaAssetById(id: number) {
  try {
    const rows = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.id, id))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError('getMediaAssetById', error);
  }
}

export async function createMediaAsset(input: {
  filename: string;
  mimeType: string;
  sizeBytes: number;
  bucket: string;
  dataBase64: string;
  uploadedByUid: string;
}) {
  try {
    const [created] = await db.insert(mediaAssets).values(input).returning();
    return created;
  } catch (error) {
    wrapDbError('createMediaAsset', error);
  }
}

export async function deleteMediaAsset(id: number) {
  try {
    await db.delete(mediaAssets).where(eq(mediaAssets.id, id));
  } catch (error) {
    wrapDbError('deleteMediaAsset', error);
  }
}

export { wrapDbError };
