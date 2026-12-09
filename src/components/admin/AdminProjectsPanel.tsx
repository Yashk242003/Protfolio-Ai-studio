import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { CategoryData, ProjectData } from '../../types/portfolio';
import { authFetch } from '../../lib/firebase';
import { FileUploadField } from './FileUploadField';
import { ConfirmDialog } from './ConfirmDialog';

interface AdminProjectsPanelProps {
  projects: ProjectData[];
  categories: CategoryData[];
  initialCreateOpen?: boolean;
  onCreateConsumed?: () => void;
  onChanged: () => Promise<void>;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

interface GalleryDraft {
  imageUrl: string;
  caption: string;
  sortOrder: number;
}

interface ProjectDraft {
  id?: number;
  title: string;
  slug: string;
  categoryId: number | null;
  shortDescription: string;
  overview: string;
  challenge: string;
  solution: string;
  designProcess: string;
  clientName: string;
  deliverables: string;
  tools: string;
  seoTitle: string;
  seoDescription: string;
  year: string;
  coverImageUrl: string;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  images: GalleryDraft[];
}

function createEmptyDraft(categories: CategoryData[], nextOrder: number): ProjectDraft {
  return {
    title: '',
    slug: '',
    categoryId: categories[0]?.id ?? null,
    shortDescription: '',
    overview: '',
    challenge: '',
    solution: '',
    designProcess: '',
    clientName: '',
    deliverables: '',
    tools: 'Figma · Adobe Illustrator · Adobe Photoshop',
    seoTitle: '',
    seoDescription: '',
    year: String(new Date().getFullYear()),
    coverImageUrl: '',
    isFeatured: false,
    isPublished: true,
    sortOrder: nextOrder,
    images: [],
  };
}

export function AdminProjectsPanel({
  projects,
  categories,
  initialCreateOpen = false,
  onCreateConsumed,
  onChanged,
  onNotify,
}: AdminProjectsPanelProps) {
  const [draft, setDraft] = useState<ProjectDraft | null>(() =>
    initialCreateOpen ? createEmptyDraft(categories, projects.length + 1) : null
  );
  const [saving, setSaving] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [sortBy, setSortBy] = useState<'order' | 'year' | 'title'>('order');
  const [deleteTarget, setDeleteTarget] = useState<ProjectData | null>(null);
  const [deleting, setDeleting] = useState(false);
  const multiUploadRef = useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (initialCreateOpen) {
      setDraft(createEmptyDraft(categories, projects.length + 1));
      onCreateConsumed?.();
    }
  }, [initialCreateOpen, categories, projects.length, onCreateConsumed]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects
      .filter((p) => {
        const matchesSearch =
          !q ||
          p.title.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          (p.clientName || '').toLowerCase().includes(q) ||
          (p.categoryName || '').toLowerCase().includes(q);
        const matchesCat =
          categoryFilter === 'all' || String(p.categoryId ?? '') === categoryFilter;
        const matchesStatus =
          statusFilter === 'all' ||
          (statusFilter === 'published' ? p.isPublished : !p.isPublished);
        return matchesSearch && matchesCat && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        if (sortBy === 'year') return b.year.localeCompare(a.year);
        return a.sortOrder - b.sortOrder;
      });
  }, [projects, search, categoryFilter, statusFilter, sortBy]);

  const openEdit = (p: ProjectData) => {
    setDraft({
      id: p.id,
      title: p.title,
      slug: p.slug,
      categoryId: p.categoryId,
      shortDescription: p.shortDescription,
      overview: p.overview,
      challenge: p.challenge,
      solution: p.solution,
      designProcess: p.designProcess,
      clientName: p.clientName,
      deliverables: p.deliverables,
      tools: p.tools || '',
      seoTitle: p.seoTitle || '',
      seoDescription: p.seoDescription || '',
      year: p.year,
      coverImageUrl: p.coverImageUrl,
      isFeatured: p.isFeatured,
      isPublished: p.isPublished,
      sortOrder: p.sortOrder,
      images: p.images.map((img, i) => ({
        imageUrl: img.imageUrl,
        caption: img.caption,
        sortOrder: img.sortOrder || i + 1,
      })),
    });
  };

  const handleMultiGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0 || !draft) return;

    setUploadingGallery(true);
    try {
      const uploaded: GalleryDraft[] = [];
      for (const file of files) {
        if (file.size > 6 * 1024 * 1024) {
          onNotify('error', `Skipped ${file.name}: exceeds 6 MB limit.`);
          continue;
        }
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
          reader.readAsDataURL(file);
        });
        const res = await authFetch('/api/admin/media', {
          method: 'POST',
          body: JSON.stringify({
            filename: file.name,
            mimeType: file.type || 'image/jpeg',
            bucket: 'project-gallery',
            dataBase64: dataUrl,
          }),
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.error || `Failed to upload ${file.name}`);
        uploaded.push({
          imageUrl: body.url,
          caption: file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '),
          sortOrder: draft.images.length + uploaded.length + 1,
        });
      }
      if (uploaded.length > 0) {
        setDraft((prev) =>
          prev ? { ...prev, images: [...prev.images, ...uploaded] } : prev
        );
        onNotify('success', `Uploaded ${uploaded.length} gallery image(s).`);
      }
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gallery upload failed.');
    } finally {
      setUploadingGallery(false);
      e.target.value = '';
    }
  };

  const moveGalleryImage = (index: number, direction: -1 | 1) => {
    if (!draft) return;
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= draft.images.length) return;
    const next = [...draft.images];
    [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
    setDraft({
      ...draft,
      images: next.map((img, i) => ({ ...img, sortOrder: i + 1 })),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    try {
      const url = draft.id ? `/api/admin/projects/${draft.id}` : '/api/admin/projects';
      const method = draft.id ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify({
          ...draft,
          images: draft.images
            .filter((img) => img.imageUrl.trim().length > 0)
            .map((img, idx) => ({ ...img, sortOrder: idx + 1 })),
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || 'Failed to save project.');
      onNotify('success', draft.id ? 'Project updated.' : 'New project created.');
      setDraft(null);
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggle = async (p: ProjectData, field: 'isPublished' | 'isFeatured') => {
    try {
      const res = await authFetch(`/api/admin/projects/${p.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: p.title,
          slug: p.slug,
          categoryId: p.categoryId,
          shortDescription: p.shortDescription,
          overview: p.overview,
          challenge: p.challenge,
          solution: p.solution,
          designProcess: p.designProcess,
          clientName: p.clientName,
          deliverables: p.deliverables,
          tools: p.tools || '',
          seoTitle: p.seoTitle || '',
          seoDescription: p.seoDescription || '',
          year: p.year,
          coverImageUrl: p.coverImageUrl,
          isFeatured: field === 'isFeatured' ? !p.isFeatured : p.isFeatured,
          isPublished: field === 'isPublished' ? !p.isPublished : p.isPublished,
          sortOrder: p.sortOrder,
        }),
      });
      if (!res.ok) throw new Error('Update failed.');
      onNotify(
        'success',
        field === 'isPublished'
          ? `Project ${!p.isPublished ? 'published' : 'moved to draft'}.`
          : `Project ${!p.isFeatured ? 'marked as featured' : 'removed from featured'}.`
      );
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to update project.');
    }
  };

  const handleDuplicate = async (p: ProjectData) => {
    try {
      const res = await authFetch(`/api/admin/projects/${p.id}/duplicate`, { method: 'POST' });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Duplication failed.');
      onNotify('success', `Duplicated "${p.title}" as a draft.`);
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to duplicate project.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await authFetch(`/api/admin/projects/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete project.');
      onNotify('success', `Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to delete project.');
    } finally {
      setDeleting(false);
    }
  };

  if (draft) {
    return (
      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-lg border border-neutral-200 bg-white p-6 md:p-8"
      >
        <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#171717]">
              {draft.id ? `Edit Project: ${draft.title}` : 'Create New Project'}
            </h2>
            <p className="text-xs text-neutral-500">
              Changes sync immediately to PostgreSQL and the public portfolio once published.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDraft(null)}
            aria-label="Cancel editing"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-neutral-200 text-neutral-600 hover:bg-neutral-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-neutral-800">Project Title</label>
            <input
              type="text"
              required
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-800">
              URL Slug (auto-generated if blank)
            </label>
            <input
              type="text"
              value={draft.slug}
              onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
              placeholder="kinetik-architecture-studio"
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 font-mono text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-800">Category</label>
            <select
              value={draft.categoryId ?? ''}
              onChange={(e) =>
                setDraft({ ...draft, categoryId: e.target.value ? Number(e.target.value) : null })
              }
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
            >
              <option value="">Uncategorized</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-800">Project Year</label>
              <input
                type="text"
                required
                value={draft.year}
                onChange={(e) => setDraft({ ...draft, year: e.target.value })}
                className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-800">Display Order</label>
              <input
                type="number"
                value={draft.sortOrder}
                onChange={(e) => setDraft({ ...draft, sortOrder: Number(e.target.value) || 0 })}
                className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 font-mono text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-800">Client Name</label>
            <input
              type="text"
              value={draft.clientName}
              onChange={(e) => setDraft({ ...draft, clientName: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-800">Project Tools</label>
            <input
              type="text"
              value={draft.tools}
              onChange={(e) => setDraft({ ...draft, tools: e.target.value })}
              placeholder="Figma · Adobe Illustrator · Photoshop"
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-neutral-800">Deliverables</label>
            <input
              type="text"
              value={draft.deliverables}
              onChange={(e) => setDraft({ ...draft, deliverables: e.target.value })}
              placeholder="Brand Strategy · Logo System · Packaging · Guidelines"
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <FileUploadField
          label="Cover Image"
          value={draft.coverImageUrl}
          onChange={(url) => setDraft({ ...draft, coverImageUrl: url })}
          accept="image/jpeg,image/png,image/webp,image/gif"
          mode="image"
          bucket="portfolio-images"
        />

        <div>
          <label className="block text-xs font-semibold text-neutral-800">Short Description</label>
          <textarea
            required
            rows={2}
            value={draft.shortDescription}
            onChange={(e) => setDraft({ ...draft, shortDescription: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-neutral-800">
              Full Description / Project Overview
            </label>
            <textarea
              required
              rows={4}
              value={draft.overview}
              onChange={(e) => setDraft({ ...draft, overview: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800">Project Challenge</label>
            <textarea
              required
              rows={4}
              value={draft.challenge}
              onChange={(e) => setDraft({ ...draft, challenge: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800">Creative Solution</label>
            <textarea
              required
              rows={4}
              value={draft.solution}
              onChange={(e) => setDraft({ ...draft, solution: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800">Design Process</label>
            <textarea
              required
              rows={4}
              value={draft.designProcess}
              onChange={(e) => setDraft({ ...draft, designProcess: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        {/* SEO Fields */}
        <div className="grid grid-cols-1 gap-5 border-t border-neutral-200 pt-5 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-neutral-800">
              SEO Title (optional)
            </label>
            <input
              type="text"
              value={draft.seoTitle}
              onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })}
              placeholder="Custom search engine page title"
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800">
              SEO Description (optional)
            </label>
            <input
              type="text"
              value={draft.seoDescription}
              onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })}
              placeholder="Custom meta description for this case study"
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        {/* Publishing Status & Featured */}
        <div className="flex flex-wrap items-center gap-6 border-y border-neutral-200 py-4">
          <div>
            <label className="mr-3 text-xs font-semibold text-neutral-800">Status</label>
            <select
              value={draft.isPublished ? 'published' : 'draft'}
              onChange={(e) => setDraft({ ...draft, isPublished: e.target.value === 'published' })}
              className="rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-1.5 text-xs font-semibold text-[#171717]"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-800">
            <input
              type="checkbox"
              checked={draft.isFeatured}
              onChange={(e) => setDraft({ ...draft, isFeatured: e.target.checked })}
              className="h-4 w-4 accent-[#171717]"
            />
            <span>Feature on Public Home Page</span>
          </label>
        </div>

        {/* Multi-Image Gallery Manager with Reordering */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-[#171717]">
                Project Gallery ({draft.images.length})
              </h3>
              <p className="text-xs text-neutral-500">
                Upload multiple images at once, reorder frames, edit captions, or replace images.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={multiUploadRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleMultiGalleryUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingGallery}
                onClick={() => multiUploadRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#171717] bg-[#D5FF3F] px-3.5 py-2 text-xs font-semibold text-[#171717] hover:opacity-90 disabled:opacity-50"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{uploadingGallery ? 'Uploading...' : 'Multi-Image Upload'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    images: [
                      ...draft.images,
                      { imageUrl: '', caption: '', sortOrder: draft.images.length + 1 },
                    ],
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-800 hover:border-[#171717]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add URL Frame</span>
              </button>
            </div>
          </div>

          {draft.images.map((img, idx) => (
            <div
              key={idx}
              className="space-y-3 rounded-md border border-neutral-200 bg-[#F5F6F8] p-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-neutral-600 tabular-nums">
                  Gallery Frame #{idx + 1}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveGalleryImage(idx, -1)}
                    title="Move up"
                    className="inline-flex h-7 w-7 items-center justify-center rounded border border-neutral-200 bg-white text-neutral-700 hover:border-[#171717] disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === draft.images.length - 1}
                    onClick={() => moveGalleryImage(idx, 1)}
                    title="Move down"
                    className="inline-flex h-7 w-7 items-center justify-center rounded border border-neutral-200 bg-white text-neutral-700 hover:border-[#171717] disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        images: draft.images.filter((_, i) => i !== idx),
                      })
                    }
                    className="ml-2 text-xs font-semibold text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>

              <FileUploadField
                label="Image Asset"
                value={img.imageUrl}
                onChange={(url) => {
                  const updated = [...draft.images];
                  updated[idx] = { ...updated[idx], imageUrl: url };
                  setDraft({ ...draft, images: updated });
                }}
                accept="image/jpeg,image/png,image/webp,image/gif"
                mode="image"
                bucket="project-gallery"
              />

              <div>
                <label className="block text-xs font-semibold text-neutral-800">Caption</label>
                <input
                  type="text"
                  value={img.caption}
                  onChange={(e) => {
                    const updated = [...draft.images];
                    updated[idx] = { ...updated[idx], caption: e.target.value };
                    setDraft({ ...draft, images: updated });
                  }}
                  placeholder="Describe this gallery frame..."
                  className="mt-1 w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm focus:border-[#171717] focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-neutral-200 pt-5">
          <button
            type="button"
            onClick={() => setDraft(null)}
            className="rounded-md border border-neutral-200 px-4 py-2.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-[#171717] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#D5FF3F] hover:text-[#171717] disabled:opacity-50"
          >
            {saving ? 'Saving...' : draft.id ? 'Save Changes' : 'Create Project'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, client, or slug..."
              className="w-full rounded-md border border-neutral-200 bg-[#F5F6F8] py-2 pl-9 pr-3 text-xs text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="rounded-md border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-700"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={String(cat.id)}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'published' | 'draft')}
            aria-label="Filter by status"
            className="rounded-md border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-700"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'order' | 'year' | 'title')}
            aria-label="Sort projects"
            className="rounded-md border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-700"
          >
            <option value="order">Sort: Display Order</option>
            <option value="year">Sort: Year (Newest)</option>
            <option value="title">Sort: Title (A–Z)</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setDraft(createEmptyDraft(categories, projects.length + 1))}
          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#171717] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#D5FF3F] hover:text-[#171717]"
        >
          <Plus className="h-4 w-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Enterprise Data Table */}
      <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-[#F5F6F8] text-[11px] font-semibold text-neutral-500">
                <th className="px-5 py-3">Project</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Year</th>
                <th className="px-4 py-3 text-right">Order</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-sm text-neutral-500">
                    No projects match the current filters.
                  </td>
                </tr>
              ) : (
                filteredProjects.map((project) => (
                  <tr key={project.id} className="transition-colors hover:bg-neutral-50/80">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={project.coverImageUrl}
                          alt={project.title}
                          referrerPolicy="no-referrer"
                          className="h-11 w-16 shrink-0 rounded border border-neutral-200 object-cover bg-neutral-100"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#171717] truncate">{project.title}</p>
                          <p className="font-mono text-[11px] text-neutral-500 truncate">
                            /{project.slug} · {project.images.length} gallery frames
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-neutral-700">
                      {project.categoryName || 'Uncategorized'}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs text-neutral-700 tabular-nums">
                      {project.year}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs text-neutral-500 tabular-nums">
                      #{project.sortOrder}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <span
                        className={`font-semibold ${
                          project.isPublished ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {project.isPublished ? 'Published' : 'Draft'}
                      </span>
                      {project.isFeatured && (
                        <span className="ml-2 text-neutral-500">· Featured</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleQuickToggle(project, 'isFeatured')}
                          title={project.isFeatured ? 'Unfeature' : 'Mark as Featured'}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                            project.isFeatured
                              ? 'border-[#171717] bg-[#D5FF3F] text-[#171717]'
                              : 'border-neutral-200 text-neutral-500 hover:border-[#171717] hover:text-[#171717]'
                          }`}
                        >
                          <Star className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickToggle(project, 'isPublished')}
                          title={project.isPublished ? 'Unpublish (Draft)' : 'Publish'}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-neutral-700 hover:border-[#171717]"
                        >
                          {project.isPublished ? (
                            <Eye className="h-3.5 w-3.5" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5 text-neutral-400" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(project)}
                          title="Duplicate project"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-neutral-700 hover:border-[#171717]"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(project)}
                          title="Edit project"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-neutral-700 hover:border-[#171717]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(project)}
                          title="Delete project"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        description={`Are you sure you want to permanently delete "${deleteTarget?.title}" and all of its gallery images? This action cannot be undone.`}
        confirmLabel="Delete Project"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
