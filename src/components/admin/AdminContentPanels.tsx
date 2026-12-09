import React, { useState } from 'react';
import { Copy, Download, Trash2 } from 'lucide-react';
import type { ProfileData, SiteSettingsData } from '../../types/portfolio';
import { authFetch } from '../../lib/firebase';
import { FileUploadField } from './FileUploadField';
import { ConfirmDialog } from './ConfirmDialog';

interface ContentPanelProps {
  settings: SiteSettingsData;
  profile: ProfileData;
  onChanged: () => Promise<void>;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

export function AdminHeroPanel({
  settings,
  profile,
  onChanged,
  onNotify,
}: ContentPanelProps) {
  const [settingsForm, setSettingsForm] = useState(settings);
  const [profileForm, setProfileForm] = useState(profile);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const [resSettings, resProfile] = await Promise.all([
        authFetch('/api/admin/settings', {
          method: 'PUT',
          body: JSON.stringify(settingsForm),
        }),
        authFetch('/api/admin/profile', {
          method: 'PUT',
          body: JSON.stringify(profileForm),
        }),
      ]);
      if (!resSettings.ok) {
        const b = await resSettings.json().catch(() => ({}));
        throw new Error(b.error || 'Failed to save hero copy.');
      }
      if (!resProfile.ok) {
        const b = await resProfile.json().catch(() => ({}));
        throw new Error(b.error || 'Failed to save hero profile portrait.');
      }
      onNotify('success', 'Hero section heading, CTAs, and portrait saved.');
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to save Hero section.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-6 rounded-lg border border-neutral-200 bg-white p-6 md:p-8"
    >
      <div className="border-b border-neutral-200 pb-4">
        <h2 className="font-display text-xl font-bold text-[#171717]">Hero Section</h2>
        <p className="mt-1 text-xs text-neutral-500">
          Edit homepage display heading, subtitle, intro copy, primary/secondary CTA buttons, and hero portrait.
        </p>
      </div>

      <div className="space-y-5">
        <div>
          <label className="block text-xs font-semibold text-neutral-800">Hero Display Heading</label>
          <input
            required
            value={settingsForm.heroHeading}
            onChange={(e) => setSettingsForm({ ...settingsForm, heroHeading: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2.5 font-display text-base font-bold text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-800">Hero Subtitle</label>
          <input
            required
            value={settingsForm.heroSubtitle}
            onChange={(e) => setSettingsForm({ ...settingsForm, heroSubtitle: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-800">Hero Introduction</label>
          <textarea
            required
            rows={3}
            value={settingsForm.heroDescription}
            onChange={(e) => setSettingsForm({ ...settingsForm, heroDescription: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-neutral-100 pt-5 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-neutral-800">Primary CTA Label</label>
            <input
              required
              value={settingsForm.primaryCtaLabel}
              onChange={(e) => setSettingsForm({ ...settingsForm, primaryCtaLabel: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800">Primary CTA Link</label>
            <input
              required
              value={settingsForm.primaryCtaLink}
              onChange={(e) => setSettingsForm({ ...settingsForm, primaryCtaLink: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800">Secondary CTA Label</label>
            <input
              required
              value={settingsForm.secondaryCtaLabel}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, secondaryCtaLabel: e.target.value })
              }
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800">Secondary CTA Link</label>
            <input
              required
              value={settingsForm.secondaryCtaLink}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, secondaryCtaLink: e.target.value })
              }
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 font-mono text-sm"
            />
          </div>
        </div>

        <div className="border-t border-neutral-100 pt-5">
          <FileUploadField
            label="Hero Profile Image"
            value={profileForm.profileImageUrl}
            onChange={(url) => setProfileForm({ ...profileForm, profileImageUrl: url })}
            accept="image/jpeg,image/png,image/webp"
            mode="image"
            bucket="profile-assets"
          />
        </div>
      </div>

      <div className="flex justify-end border-t border-neutral-100 pt-5">
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-[#171717] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#D5FF3F] hover:text-[#171717] disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Hero Section'}
        </button>
      </div>
    </form>
  );
}

export function AdminAboutPanel({
  profile,
  onChanged,
  onNotify,
}: Omit<ContentPanelProps, 'settings'>) {
  const [form, setForm] = useState(profile);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authFetch('/api/admin/profile', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Failed to update About section.');
      onNotify('success', 'About biography, philosophy, and designer stats saved.');
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to save About section.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-6 rounded-lg border border-neutral-200 bg-white p-6 md:p-8"
    >
      <div className="border-b border-neutral-200 pb-4">
        <h2 className="font-display text-xl font-bold text-[#171717]">About & Designer Bio</h2>
        <p className="mt-1 text-xs text-neutral-500">
          Manage designer name, role title, full biography, design philosophy, location, and career highlights.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-neutral-800">Full Name</label>
          <input
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-neutral-800">Role Title</label>
          <input
            required
            value={form.roleTitle}
            onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-neutral-800">Location</label>
          <input
            required
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      <FileUploadField
        label="Profile Portrait Image"
        value={form.profileImageUrl}
        onChange={(url) => setForm({ ...form, profileImageUrl: url })}
        accept="image/jpeg,image/png,image/webp"
        mode="image"
        bucket="profile-assets"
      />

      <div>
        <label className="block text-xs font-semibold text-neutral-800">Short Summary</label>
        <textarea
          required
          rows={2}
          value={form.shortIntro}
          onChange={(e) => setForm({ ...form, shortIntro: e.target.value })}
          className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-neutral-800">Professional Biography</label>
        <textarea
          required
          rows={5}
          value={form.aboutIntro}
          onChange={(e) => setForm({ ...form, aboutIntro: e.target.value })}
          className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-neutral-800">Design Philosophy</label>
        <textarea
          required
          rows={3}
          value={form.designPhilosophy}
          onChange={(e) => setForm({ ...form, designPhilosophy: e.target.value })}
          className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
        />
      </div>

      <div className="grid grid-cols-3 gap-4 border-t border-neutral-100 pt-5">
        <div>
          <label className="block text-xs font-semibold text-neutral-800">Years Experience</label>
          <input
            value={form.yearsExperience}
            onChange={(e) => setForm({ ...form, yearsExperience: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 font-mono text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-neutral-800">Projects Delivered</label>
          <input
            value={form.projectsDelivered}
            onChange={(e) => setForm({ ...form, projectsDelivered: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 font-mono text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-neutral-800">Awards Won</label>
          <input
            value={form.awardsWon}
            onChange={(e) => setForm({ ...form, awardsWon: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 font-mono text-sm"
          />
        </div>
      </div>

      <div className="flex justify-end border-t border-neutral-100 pt-5">
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-[#171717] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#D5FF3F] hover:text-[#171717] disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save About Section'}
        </button>
      </div>
    </form>
  );
}

export function AdminResumePanel({
  profile,
  onChanged,
  onNotify,
}: Omit<ContentPanelProps, 'settings'>) {
  const [form, setForm] = useState(profile);
  const [saving, setSaving] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authFetch('/api/admin/profile', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Failed to save resume settings.');
      onNotify('success', 'Resume PDF and public download link updated.');
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to save resume.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteResume = async () => {
    setSaving(true);
    try {
      const res = await authFetch('/api/admin/profile/resume', { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to remove resume.');
      setForm({ ...form, resumePdfUrl: '', resumeFileName: '' });
      setConfirmRemove(false);
      onNotify('success', 'Custom resume removed. Public button will fall back to default PDF.');
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to remove resume.');
    } finally {
      setSaving(false);
    }
  };

  const publicUrl = form.resumePdfUrl || '/api/resume/default';

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-lg border border-neutral-200 bg-white p-6 md:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#171717]">Resume Management</h2>
            <p className="mt-1 text-xs text-neutral-500">
              Upload or replace your PDF resume stored in the documents bucket and control the public download filename.
            </p>
          </div>
          {form.resumePdfUrl && (
            <button
              type="button"
              onClick={() => setConfirmRemove(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Resume</span>
            </button>
          )}
        </div>

        <FileUploadField
          label="Resume PDF Document"
          value={form.resumePdfUrl}
          onChange={(url, filename) =>
            setForm({
              ...form,
              resumePdfUrl: url,
              resumeFileName: filename || form.resumeFileName || 'Resume.pdf',
            })
          }
          accept="application/pdf"
          mode="pdf"
          bucket="documents"
          helperText="Accepted format: PDF up to 6 MB."
        />

        <div>
          <label className="block text-xs font-semibold text-neutral-800">
            Download Filename
          </label>
          <input
            value={form.resumeFileName}
            onChange={(e) => setForm({ ...form, resumeFileName: e.target.value })}
            placeholder="Maya_Linwood_Resume.pdf"
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 font-mono text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-neutral-200 bg-[#F5F6F8] p-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-neutral-500">Active Public Download URL</p>
            <p className="truncate font-mono text-xs text-[#171717]">
              {window.location.origin}
              {publicUrl}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(`${window.location.origin}${publicUrl}`);
                onNotify('success', 'Resume download URL copied.');
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#171717] hover:border-[#171717]"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Link</span>
            </button>
            <a
              href={publicUrl}
              download={form.resumeFileName || 'Resume.pdf'}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#171717] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#D5FF3F] hover:text-[#171717]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Test Download</span>
            </a>
          </div>
        </div>

        <div className="flex justify-end border-t border-neutral-100 pt-5">
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-[#171717] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#D5FF3F] hover:text-[#171717] disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Resume Settings'}
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmRemove}
        title="Remove Custom Resume"
        description="Remove your uploaded resume PDF link from the profile? Visitors will receive the auto-generated PDF fallback until you upload a new file."
        confirmLabel="Remove Resume"
        loading={saving}
        onConfirm={handleDeleteResume}
        onCancel={() => setConfirmRemove(false)}
      />
    </div>
  );
}

export function AdminSettingsPanel({
  settings,
  profile,
  onChanged,
  onNotify,
}: ContentPanelProps) {
  const [settingsForm, setSettingsForm] = useState(settings);
  const [profileForm, setProfileForm] = useState(profile);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const [resS, resP] = await Promise.all([
        authFetch('/api/admin/settings', {
          method: 'PUT',
          body: JSON.stringify(settingsForm),
        }),
        authFetch('/api/admin/profile', {
          method: 'PUT',
          body: JSON.stringify(profileForm),
        }),
      ]);
      if (!resS.ok) {
        const b = await resS.json().catch(() => ({}));
        throw new Error(b.error || 'Failed to save website settings.');
      }
      if (!resP.ok) {
        const b = await resP.json().catch(() => ({}));
        throw new Error(b.error || 'Failed to save contact & availability settings.');
      }
      onNotify('success', 'Website settings, branding, contact details, and SEO saved.');
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-6 rounded-lg border border-neutral-200 bg-white p-6 md:p-8"
    >
      <div className="border-b border-neutral-200 pb-4">
        <h2 className="font-display text-xl font-bold text-[#171717]">Website Settings</h2>
        <p className="mt-1 text-xs text-neutral-500">
          Configure website brand identity, logo, favicon, accent color, SEO metadata, contact channels, footer text, and availability.
        </p>
      </div>

      {/* Brand & Visual Identity */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-neutral-800">Website Name</label>
          <input
            required
            value={settingsForm.brandName}
            onChange={(e) => setSettingsForm({ ...settingsForm, brandName: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-neutral-800">
            Primary Accent Color (Hex)
          </label>
          <div className="mt-1.5 flex items-center gap-2.5">
            <input
              type="color"
              value={settingsForm.accentColor || '#D5FF3F'}
              onChange={(e) => setSettingsForm({ ...settingsForm, accentColor: e.target.value })}
              className="h-9 w-12 cursor-pointer rounded border border-neutral-200 bg-white p-0.5"
            />
            <input
              required
              pattern="^#[0-9A-Fa-f]{6}$"
              value={settingsForm.accentColor}
              onChange={(e) => setSettingsForm({ ...settingsForm, accentColor: e.target.value })}
              className="flex-1 rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 font-mono text-sm"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <FileUploadField
          label="Brand Logo (optional)"
          value={settingsForm.logoUrl}
          onChange={(url) => setSettingsForm({ ...settingsForm, logoUrl: url })}
          accept="image/jpeg,image/png,image/webp"
          mode="image"
          bucket="profile-assets"
          allowClear
        />
        <FileUploadField
          label="Favicon Image (optional)"
          value={settingsForm.faviconUrl}
          onChange={(url) => setSettingsForm({ ...settingsForm, faviconUrl: url })}
          accept="image/png,image/webp,image/jpeg"
          mode="image"
          bucket="profile-assets"
          allowClear
        />
      </div>

      {/* Contact & Availability */}
      <div className="space-y-4 border-t border-neutral-200 pt-5">
        <h3 className="font-display text-sm font-bold text-[#171717]">
          Contact Information & Availability
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-neutral-800">Public Email</label>
            <input
              required
              type="email"
              value={profileForm.email}
              onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800">Phone Number</label>
            <input
              value={profileForm.phone}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800">WhatsApp Number</label>
            <input
              required
              value={profileForm.whatsappNumber}
              onChange={(e) => setProfileForm({ ...profileForm, whatsappNumber: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800">Location</label>
            <input
              required
              value={profileForm.location}
              onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800">
              Availability Indicator Text
            </label>
            <input
              required
              value={profileForm.availabilityText}
              onChange={(e) =>
                setProfileForm({ ...profileForm, availabilityText: e.target.value })
              }
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-neutral-800">
              <input
                type="checkbox"
                checked={profileForm.isAvailable}
                onChange={(e) => setProfileForm({ ...profileForm, isAvailable: e.target.checked })}
                className="h-4 w-4 accent-[#171717]"
              />
              <span>Available for new client engagements</span>
            </label>
          </div>
        </div>
      </div>

      {/* SEO & Footer */}
      <div className="space-y-4 border-t border-neutral-200 pt-5">
        <h3 className="font-display text-sm font-bold text-[#171717]">SEO & Footer</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-neutral-800">Global SEO Title</label>
            <input
              required
              value={settingsForm.seoTitle}
              onChange={(e) => setSettingsForm({ ...settingsForm, seoTitle: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800">Footer Text</label>
            <input
              value={settingsForm.footerNote}
              onChange={(e) => setSettingsForm({ ...settingsForm, footerNote: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-neutral-800">
            Global SEO Meta Description
          </label>
          <textarea
            required
            rows={2}
            value={settingsForm.seoDescription}
            onChange={(e) => setSettingsForm({ ...settingsForm, seoDescription: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm"
          />
        </div>
        <FileUploadField
          label="OpenGraph Social Preview Image"
          value={settingsForm.ogImageUrl}
          onChange={(url) => setSettingsForm({ ...settingsForm, ogImageUrl: url })}
          accept="image/jpeg,image/png,image/webp"
          mode="image"
          bucket="portfolio-images"
        />
      </div>

      <div className="flex justify-end border-t border-neutral-100 pt-5">
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-[#171717] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#D5FF3F] hover:text-[#171717] disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Website Settings'}
        </button>
      </div>
    </form>
  );
}
