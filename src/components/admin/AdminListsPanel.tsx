import React, { useMemo, useState } from 'react';
import {
  Check,
  Mail,
  MailOpen,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CategoryData,
  ContactMessageData,
  EducationData,
  ExperienceData,
  ServiceData,
  SkillData,
  SocialLinkData,
} from '../../types/portfolio';
import { authFetch } from '../../lib/firebase';
import { FileUploadField } from './FileUploadField';
import { ConfirmDialog } from './ConfirmDialog';

interface PanelCallbacks {
  onChanged: () => Promise<void>;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

export function AdminCategoriesPanel({
  items,
  onChanged,
  onNotify,
}: PanelCallbacks & { items: CategoryData[] }) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState(items.length + 1);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CategoryData | null>(null);

  const reset = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setSortOrder(items.length + 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/admin/categories/${editingId}` : '/api/admin/categories';
      const res = await authFetch(url, {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify({ name, description, sortOrder }),
      });
      if (!res.ok) throw new Error('Failed to save category.');
      onNotify('success', editingId ? 'Category updated.' : 'Category created.');
      reset();
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to save category.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await authFetch(`/api/admin/categories/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Delete failed.');
      onNotify('success', `Deleted category "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to delete category.');
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-4 rounded-lg border border-neutral-200 bg-white p-6 md:grid-cols-12"
      >
        <div className="md:col-span-4">
          <label className="block text-xs font-semibold text-neutral-800">Category Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Packaging Design"
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
          />
        </div>
        <div className="md:col-span-5">
          <label className="block text-xs font-semibold text-neutral-800">Description</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short summary of this discipline"
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
          />
        </div>
        <div className="md:col-span-1">
          <label className="block text-xs font-semibold text-neutral-800">Order</label>
          <input
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 font-mono text-sm"
          />
        </div>
        <div className="flex items-end gap-2 md:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-[#171717] px-4 py-2 text-xs font-semibold text-white hover:bg-[#D5FF3F] hover:text-[#171717] transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{editingId ? 'Save' : 'Add'}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-neutral-200"
              aria-label="Cancel edit"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </form>

      <div className="divide-y divide-neutral-100 rounded-lg border border-neutral-200 bg-white">
        {items.map((cat) => (
          <div key={cat.id} className="flex items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="text-sm font-semibold text-[#171717]">
                {cat.name}{' '}
                <span className="font-mono text-xs text-neutral-400 tabular-nums">
                  #{cat.sortOrder}
                </span>
              </p>
              {cat.description && <p className="mt-0.5 text-xs text-neutral-500">{cat.description}</p>}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditingId(cat.id);
                  setName(cat.name);
                  setDescription(cat.description);
                  setSortOrder(cat.sortOrder);
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-neutral-700 hover:border-[#171717]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(cat)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        description={`Delete "${deleteTarget?.name}"? Existing projects in this category will become uncategorized.`}
        confirmLabel="Delete Category"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export function AdminSkillsPanel({
  items,
  onChanged,
  onNotify,
}: PanelCallbacks & { items: SkillData[] }) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [skillGroup, setSkillGroup] = useState<'core' | 'tool'>('core');
  const [proficiency, setProficiency] = useState(92);
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState(items.length + 1);
  const [deleteTarget, setDeleteTarget] = useState<SkillData | null>(null);

  const reset = () => {
    setEditingId(null);
    setName('');
    setSkillGroup('core');
    setProficiency(92);
    setDescription('');
    setSortOrder(items.length + 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingId ? `/api/admin/skills/${editingId}` : '/api/admin/skills';
      const res = await authFetch(url, {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify({ name, skillGroup, proficiency, description, sortOrder }),
      });
      if (!res.ok) throw new Error('Failed to save skill.');
      onNotify('success', editingId ? 'Skill updated.' : 'Skill added.');
      reset();
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to save skill.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await authFetch(`/api/admin/skills/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      onNotify('success', `Deleted skill "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to delete skill.');
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-4 rounded-lg border border-neutral-200 bg-white p-6 md:grid-cols-12"
      >
        <div className="md:col-span-4">
          <label className="block text-xs font-semibold text-neutral-800">Skill / Software Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Figma / Brand Systems"
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-neutral-800">Group</label>
          <select
            value={skillGroup}
            onChange={(e) => setSkillGroup(e.target.value as 'core' | 'tool')}
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 text-sm"
          >
            <option value="core">Core Skill</option>
            <option value="tool">Software Tool</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-neutral-800">Proficiency (%)</label>
          <input
            type="number"
            min={1}
            max={100}
            value={proficiency}
            onChange={(e) => setProficiency(Number(e.target.value) || 90)}
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 font-mono text-sm"
          />
        </div>
        <div className="md:col-span-1">
          <label className="block text-xs font-semibold text-neutral-800">Order</label>
          <input
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 font-mono text-sm"
          />
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs font-semibold text-neutral-800">Description</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short focus description"
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 text-sm"
          />
        </div>
        <div className="flex justify-end gap-2 md:col-span-12">
          {editingId && (
            <button
              type="button"
              onClick={reset}
              className="rounded-md border border-neutral-200 px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="rounded-md bg-[#171717] px-5 py-2 text-xs font-semibold text-white hover:bg-[#D5FF3F] hover:text-[#171717] transition-colors"
          >
            {editingId ? 'Save Skill' : 'Add Skill'}
          </button>
        </div>
      </form>

      <div className="divide-y divide-neutral-100 rounded-lg border border-neutral-200 bg-white">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-4 px-5 py-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#171717]">
                {item.name} ·{' '}
                <span className="font-mono text-xs text-neutral-500 tabular-nums">
                  {item.skillGroup === 'tool' ? 'Tool' : 'Core'} · {item.proficiency}% · #{item.sortOrder}
                </span>
              </p>
              {item.description && (
                <p className="mt-0.5 text-xs text-neutral-500">{item.description}</p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditingId(item.id);
                  setName(item.name);
                  setSkillGroup(item.skillGroup);
                  setProficiency(item.proficiency);
                  setDescription(item.description);
                  setSortOrder(item.sortOrder);
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-neutral-700 hover:border-[#171717]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(item)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Skill"
        description={`Remove "${deleteTarget?.name}" from your skills and tools list?`}
        confirmLabel="Delete Skill"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export function AdminServicesPanel({
  items,
  onChanged,
  onNotify,
}: PanelCallbacks & { items: ServiceData[] }) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deliverables, setDeliverables] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [sortOrder, setSortOrder] = useState(items.length + 1);
  const [isVisible, setIsVisible] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<ServiceData | null>(null);

  const reset = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setDeliverables('');
    setImageUrl('');
    setSortOrder(items.length + 1);
    setIsVisible(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingId ? `/api/admin/services/${editingId}` : '/api/admin/services';
      const res = await authFetch(url, {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify({
          title,
          description,
          deliverables,
          imageUrl,
          sortOrder,
          isVisible,
        }),
      });
      if (!res.ok) throw new Error('Failed to save service.');
      onNotify('success', editingId ? 'Service updated.' : 'Service created.');
      reset();
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to save service.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await authFetch(`/api/admin/services/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      onNotify('success', `Deleted service "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to delete service.');
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-lg border border-neutral-200 bg-white p-6"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-5">
            <label className="block text-xs font-semibold text-neutral-800">Service Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Brand Identity Design"
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-5">
            <label className="block text-xs font-semibold text-neutral-800">Deliverables</label>
            <input
              value={deliverables}
              onChange={(e) => setDeliverables(e.target.value)}
              placeholder="Logo · Guidelines · Typography"
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-neutral-800">Order</label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 font-mono text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-neutral-800">Description</label>
          <textarea
            required
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 text-sm"
          />
        </div>
        <FileUploadField
          label="Service Image or Icon (optional)"
          value={imageUrl}
          onChange={(url) => setImageUrl(url)}
          accept="image/jpeg,image/png,image/webp"
          mode="image"
          bucket="portfolio-images"
          allowClear
        />
        <div className="flex items-center justify-between pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-800">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
              className="h-4 w-4 accent-[#171717]"
            />
            <span>Visible on public portfolio</span>
          </label>
          <div className="flex gap-2">
            {editingId && (
              <button
                type="button"
                onClick={reset}
                className="rounded-md border border-neutral-200 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="rounded-md bg-[#171717] px-5 py-2 text-xs font-semibold text-white hover:bg-[#D5FF3F] hover:text-[#171717] transition-colors"
            >
              {editingId ? 'Save Service' : 'Add Service'}
            </button>
          </div>
        </div>
      </form>

      <div className="divide-y divide-neutral-100 rounded-lg border border-neutral-200 bg-white">
        {items.map((srv) => (
          <div key={srv.id} className="flex items-start justify-between gap-4 px-5 py-4">
            <div className="flex items-start gap-3.5">
              {srv.imageUrl && (
                <img
                  src={srv.imageUrl}
                  alt={srv.title}
                  referrerPolicy="no-referrer"
                  className="h-11 w-11 shrink-0 rounded border border-neutral-200 object-cover"
                />
              )}
              <div>
                <p className="text-sm font-semibold text-[#171717]">
                  {srv.title} ·{' '}
                  <span className="font-mono text-xs text-neutral-500 tabular-nums">
                    #{srv.sortOrder} · {srv.isVisible ? 'Visible' : 'Hidden'}
                  </span>
                </p>
                <p className="mt-0.5 text-xs text-neutral-500">{srv.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditingId(srv.id);
                  setTitle(srv.title);
                  setDescription(srv.description);
                  setDeliverables(srv.deliverables);
                  setImageUrl(srv.imageUrl || '');
                  setSortOrder(srv.sortOrder);
                  setIsVisible(srv.isVisible);
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-neutral-700 hover:border-[#171717]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(srv)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Service"
        description={`Delete "${deleteTarget?.title}" from your services catalog?`}
        confirmLabel="Delete Service"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export function AdminExperiencePanel({
  items,
  onChanged,
  onNotify,
}: PanelCallbacks & { items: ExperienceData[] }) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isCurrent, setIsCurrent] = useState(false);
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState(items.length + 1);
  const [deleteTarget, setDeleteTarget] = useState<ExperienceData | null>(null);

  const reset = () => {
    setEditingId(null);
    setRole('');
    setCompany('');
    setLocation('');
    setStartDate('');
    setEndDate('');
    setIsCurrent(false);
    setDescription('');
    setSortOrder(items.length + 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const period = isCurrent
      ? `${startDate} — Present`
      : endDate
      ? `${startDate} — ${endDate}`
      : startDate;
    try {
      const url = editingId ? `/api/admin/experience/${editingId}` : '/api/admin/experience';
      const res = await authFetch(url, {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify({
          role,
          company,
          location,
          period,
          isCurrent,
          description,
          sortOrder,
        }),
      });
      if (!res.ok) throw new Error('Failed to save experience.');
      onNotify('success', editingId ? 'Experience updated.' : 'Experience added.');
      reset();
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to save experience.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await authFetch(`/api/admin/experience/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Delete failed.');
      onNotify('success', 'Experience entry deleted.');
      setDeleteTarget(null);
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to delete experience.');
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-lg border border-neutral-200 bg-white p-6"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-neutral-800">Job Title</label>
            <input
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Senior Brand & UI/UX Designer"
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800">Company Name</label>
            <input
              required
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Atelier Nord"
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800">Location</label>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Zurich, Switzerland"
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-800">Start Date</label>
              <input
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                placeholder="2023"
                className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-800">End Date</label>
              <input
                disabled={isCurrent}
                value={isCurrent ? 'Present' : endDate}
                onChange={(e) => setEndDate(e.target.value)}
                placeholder="2026"
                className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 font-mono text-sm disabled:opacity-50"
              />
            </div>
          </div>
        </div>

        <textarea
          required
          rows={3}
          placeholder="Key responsibilities, outcomes, and design leadership..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 text-sm"
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-800">
            <input
              type="checkbox"
              checked={isCurrent}
              onChange={(e) => setIsCurrent(e.target.checked)}
              className="h-4 w-4 accent-[#171717]"
            />
            <span>Current role (Present)</span>
          </label>
          <div className="flex items-center gap-2">
            {editingId && (
              <button
                type="button"
                onClick={reset}
                className="rounded-md border border-neutral-200 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="rounded-md bg-[#171717] px-5 py-2 text-xs font-semibold text-white hover:bg-[#D5FF3F] hover:text-[#171717]"
            >
              {editingId ? 'Save Experience' : 'Add Experience'}
            </button>
          </div>
        </div>
      </form>

      <div className="divide-y divide-neutral-100 rounded-lg border border-neutral-200 bg-white">
        {items.map((item) => (
          <div key={item.id} className="flex items-start justify-between gap-4 px-5 py-4">
            <div>
              <p className="text-sm font-semibold text-[#171717]">
                {item.role} — {item.company}{' '}
                <span className="font-mono text-xs text-neutral-500">({item.period})</span>
              </p>
              <p className="mt-1 text-xs text-neutral-500">{item.description}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const parts = item.period.split(/—|-/).map((s) => s.trim());
                  setEditingId(item.id);
                  setRole(item.role);
                  setCompany(item.company);
                  setLocation(item.location);
                  setStartDate(parts[0] || item.period);
                  setEndDate(parts[1] && parts[1] !== 'Present' ? parts[1] : '');
                  setIsCurrent(item.isCurrent || item.period.toLowerCase().includes('present'));
                  setDescription(item.description);
                  setSortOrder(item.sortOrder);
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-neutral-700 hover:border-[#171717]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(item)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Experience"
        description={`Remove "${deleteTarget?.role} at ${deleteTarget?.company}" from your timeline?`}
        confirmLabel="Delete Experience"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export function AdminEducationPanel({
  items,
  onChanged,
  onNotify,
}: PanelCallbacks & { items: EducationData[] }) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [degree, setDegree] = useState('');
  const [institution, setInstitution] = useState('');
  const [location, setLocation] = useState('');
  const [startYear, setStartYear] = useState('');
  const [endYear, setEndYear] = useState('');
  const [details, setDetails] = useState('');
  const [sortOrder, setSortOrder] = useState(items.length + 1);
  const [deleteTarget, setDeleteTarget] = useState<EducationData | null>(null);

  const reset = () => {
    setEditingId(null);
    setDegree('');
    setInstitution('');
    setLocation('');
    setStartYear('');
    setEndYear('');
    setDetails('');
    setSortOrder(items.length + 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const period = endYear ? `${startYear} — ${endYear}` : startYear;
    try {
      const url = editingId ? `/api/admin/education/${editingId}` : '/api/admin/education';
      const res = await authFetch(url, {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify({ degree, institution, location, period, details, sortOrder }),
      });
      if (!res.ok) throw new Error('Failed to save education.');
      onNotify('success', editingId ? 'Education updated.' : 'Education added.');
      reset();
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to save education.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await authFetch(`/api/admin/education/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      onNotify('success', 'Education entry deleted.');
      setDeleteTarget(null);
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to delete education.');
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-lg border border-neutral-200 bg-white p-6"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-neutral-800">Degree / Program</label>
            <input
              required
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
              placeholder="B.A. in Graphic Design"
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800">Institution</label>
            <input
              required
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="Zurich University of the Arts"
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800">Location</label>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Zurich, Switzerland"
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-800">Start Year</label>
              <input
                required
                value={startYear}
                onChange={(e) => setStartYear(e.target.value)}
                placeholder="2016"
                className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-800">End Year</label>
              <input
                value={endYear}
                onChange={(e) => setEndYear(e.target.value)}
                placeholder="2018"
                className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 font-mono text-sm"
              />
            </div>
          </div>
        </div>

        <textarea
          rows={2}
          placeholder="Honors, thesis topic, or coursework highlights..."
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          className="w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 text-sm"
        />

        <div className="flex justify-end gap-2">
          {editingId && (
            <button
              type="button"
              onClick={reset}
              className="rounded-md border border-neutral-200 px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="rounded-md bg-[#171717] px-5 py-2 text-xs font-semibold text-white hover:bg-[#D5FF3F] hover:text-[#171717]"
          >
            {editingId ? 'Save Education' : 'Add Education'}
          </button>
        </div>
      </form>

      <div className="divide-y divide-neutral-100 rounded-lg border border-neutral-200 bg-white">
        {items.map((edu) => (
          <div key={edu.id} className="flex items-start justify-between gap-4 px-5 py-4">
            <div>
              <p className="text-sm font-semibold text-[#171717]">
                {edu.degree} — {edu.institution}{' '}
                <span className="font-mono text-xs text-neutral-500">({edu.period})</span>
              </p>
              {edu.details && <p className="mt-1 text-xs text-neutral-500">{edu.details}</p>}
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const parts = edu.period.split(/—|-/).map((s) => s.trim());
                  setEditingId(edu.id);
                  setDegree(edu.degree);
                  setInstitution(edu.institution);
                  setLocation(edu.location);
                  setStartYear(parts[0] || edu.period);
                  setEndYear(parts[1] || '');
                  setDetails(edu.details);
                  setSortOrder(edu.sortOrder);
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-neutral-700 hover:border-[#171717]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(edu)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Education"
        description={`Remove "${deleteTarget?.degree}" from your academic credentials?`}
        confirmLabel="Delete Education"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export function AdminSocialPanel({
  items,
  onChanged,
  onNotify,
}: PanelCallbacks & { items: SocialLinkData[] }) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [platform, setPlatform] = useState('');
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [isVisible, setIsVisible] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<SocialLinkData | null>(null);

  const reset = () => {
    setEditingId(null);
    setPlatform('');
    setLabel('');
    setUrl('');
    setIsVisible(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const endpoint = editingId
        ? `/api/admin/social-links/${editingId}`
        : '/api/admin/social-links';
      const res = await authFetch(endpoint, {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify({
          platform,
          label: label || platform,
          url,
          sortOrder: items.length + 1,
          isVisible,
        }),
      });
      if (!res.ok) throw new Error('Failed to save social link.');
      onNotify('success', editingId ? 'Social link updated.' : 'Social link added.');
      reset();
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to save social link.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await authFetch(`/api/admin/social-links/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Delete failed.');
      onNotify('success', `Removed ${deleteTarget.label}.`);
      setDeleteTarget(null);
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to delete link.');
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-4 rounded-lg border border-neutral-200 bg-white p-6 md:grid-cols-12"
      >
        <input
          required
          placeholder="Platform (LinkedIn, Behance, Dribbble...)"
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          className="rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 text-sm md:col-span-3"
        />
        <input
          placeholder="Display Label"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 text-sm md:col-span-3"
        />
        <input
          required
          type="url"
          placeholder="https://behance.net/..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 text-sm md:col-span-4"
        />
        <div className="flex gap-2 md:col-span-2">
          <button
            type="submit"
            className="w-full rounded-md bg-[#171717] px-4 py-2 text-xs font-semibold text-white hover:bg-[#D5FF3F] hover:text-[#171717]"
          >
            {editingId ? 'Save' : 'Add Link'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-neutral-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </form>

      <div className="divide-y divide-neutral-100 rounded-lg border border-neutral-200 bg-white">
        {items.map((link) => (
          <div key={link.id} className="flex items-center justify-between gap-4 px-5 py-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#171717]">{link.label}</p>
              <p className="truncate font-mono text-xs text-neutral-500">{link.url}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditingId(link.id);
                  setPlatform(link.platform);
                  setLabel(link.label);
                  setUrl(link.url);
                  setIsVisible(link.isVisible);
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-neutral-700 hover:border-[#171717]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(link)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Social Link"
        description={`Remove "${deleteTarget?.label}" from the portfolio footer and contact page?`}
        confirmLabel="Delete Link"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export function AdminMessagesPanel({
  items,
  onChanged,
  onNotify,
}: PanelCallbacks & { items: ContactMessageData[] }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'read' | 'replied'>('all');
  const [selectedId, setSelectedId] = useState<number | null>(items[0]?.id ?? null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessageData | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((msg) => {
      const matchesStatus = statusFilter === 'all' || msg.status === statusFilter;
      const matchesQuery =
        !q ||
        msg.name.toLowerCase().includes(q) ||
        msg.email.toLowerCase().includes(q) ||
        msg.subject.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [items, search, statusFilter]);

  const selectedMessage =
    filtered.find((m) => m.id === selectedId) ?? filtered[0] ?? null;

  const updateStatus = async (id: number, status: 'unread' | 'read' | 'replied') => {
    try {
      const res = await authFetch(`/api/admin/messages/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Status update failed.');
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to update message.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await authFetch(`/api/admin/messages/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      onNotify('success', 'Message deleted.');
      setDeleteTarget(null);
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to delete message.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'unread', 'read', 'replied'] as const).map((st) => {
            const count =
              st === 'all' ? items.length : items.filter((m) => m.status === st).length;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize tabular-nums transition-colors ${
                  statusFilter === st
                    ? 'bg-[#171717] text-white'
                    : 'bg-[#F5F6F8] text-neutral-600 hover:text-[#171717]'
                }`}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="w-full rounded-md border border-neutral-200 bg-[#F5F6F8] py-1.5 pl-8 pr-3 text-xs focus:border-[#171717] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Split Inbox View */}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-neutral-200 bg-white p-14 text-center">
          <p className="font-display text-lg font-bold text-[#171717]">Inbox is clear</p>
          <p className="mt-1 text-xs text-neutral-500">
            No contact inquiries match your current filter. Submissions from /contact appear here immediately.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* List Column */}
          <div className="divide-y divide-neutral-100 overflow-hidden rounded-lg border border-neutral-200 bg-white lg:col-span-5">
            {filtered.map((msg) => {
              const active = selectedMessage?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(msg.id);
                    if (msg.status === 'unread') {
                      void updateStatus(msg.id, 'read');
                    }
                  }}
                  className={`flex w-full flex-col gap-1 px-5 py-4 text-left transition-colors ${
                    active ? 'bg-[#171717] text-white' : 'hover:bg-neutral-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold">{msg.name}</span>
                    <span
                      className={`font-mono text-[10px] uppercase ${
                        active
                          ? 'text-[#D5FF3F]'
                          : msg.status === 'unread'
                          ? 'font-bold text-amber-700'
                          : 'text-neutral-400'
                      }`}
                    >
                      {msg.status}
                    </span>
                  </div>
                  <p
                    className={`truncate text-xs font-medium ${
                      active ? 'text-white/90' : 'text-neutral-800'
                    }`}
                  >
                    {msg.subject}
                  </p>
                  <p
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-white/60' : 'text-neutral-400'
                    }`}
                  >
                    {msg.email} · {new Date(msg.createdAt).toLocaleDateString()}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Detail Reader */}
          {selectedMessage && (
            <div className="flex flex-col justify-between rounded-lg border border-neutral-200 bg-white p-6 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-100 pb-5">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#171717]">
                      {selectedMessage.subject}
                    </h3>
                    <p className="mt-1 text-xs text-neutral-500">
                      From <strong className="text-[#171717]">{selectedMessage.name}</strong> (
                      {selectedMessage.email}) ·{' '}
                      <span className="font-mono tabular-nums">
                        {new Date(selectedMessage.createdAt).toLocaleString()}
                      </span>
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold uppercase text-neutral-600">
                    {selectedMessage.status}
                  </span>
                </div>

                <div className="py-6 whitespace-pre-wrap text-sm leading-relaxed text-neutral-800">
                  {selectedMessage.message}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-5">
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(
                      `Re: ${selectedMessage.subject}`
                    )}`}
                    onClick={() => updateStatus(selectedMessage.id, 'replied')}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#171717] px-4 py-2 text-xs font-semibold text-white hover:bg-[#D5FF3F] hover:text-[#171717]"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Reply via Email</span>
                  </a>

                  {selectedMessage.status !== 'read' && (
                    <button
                      type="button"
                      onClick={() => updateStatus(selectedMessage.id, 'read')}
                      className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-700 hover:border-[#171717]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Mark Read</span>
                    </button>
                  )}

                  {selectedMessage.status !== 'unread' && (
                    <button
                      type="button"
                      onClick={() => updateStatus(selectedMessage.id, 'unread')}
                      className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-700 hover:border-[#171717]"
                    >
                      <MailOpen className="h-3.5 w-3.5" />
                      <span>Mark Unread</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(selectedMessage)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Contact Message"
        description={`Permanently delete the message from "${deleteTarget?.name}" (${deleteTarget?.subject})?`}
        confirmLabel="Delete Message"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
