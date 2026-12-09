import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  FileText,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type { MediaAssetItem, MediaBucket } from '../../types/portfolio';
import { authFetch } from '../../lib/firebase';
import { ConfirmDialog } from './ConfirmDialog';

interface AdminMediaLibraryPanelProps {
  media: MediaAssetItem[];
  onChanged: () => Promise<void>;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

const BUCKETS: Array<{ id: MediaBucket; label: string }> = [
  { id: 'portfolio-images', label: 'portfolio-images' },
  { id: 'project-gallery', label: 'project-gallery' },
  { id: 'profile-assets', label: 'profile-assets' },
  { id: 'documents', label: 'documents' },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AdminMediaLibraryPanel({
  media,
  onChanged,
  onNotify,
}: AdminMediaLibraryPanelProps) {
  const [uploadBucket, setUploadBucket] = useState<MediaBucket>('portfolio-images');
  const [bucketFilter, setBucketFilter] = useState<'all' | MediaBucket>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'image' | 'pdf'>('all');
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaAssetItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredMedia = useMemo(() => {
    const q = search.trim().toLowerCase();
    return media.filter((item) => {
      const matchesBucket = bucketFilter === 'all' || item.bucket === bucketFilter;
      const matchesType =
        typeFilter === 'all' ||
        (typeFilter === 'pdf'
          ? item.mimeType === 'application/pdf'
          : item.mimeType.startsWith('image/'));
      const matchesSearch = !q || item.filename.toLowerCase().includes(q);
      return matchesBucket && matchesType && matchesSearch;
    });
  }, [media, bucketFilter, typeFilter, search]);

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);

    try {
      let uploadedCount = 0;
      for (const file of files) {
        if (file.size > 6 * 1024 * 1024) {
          onNotify('error', `Skipped ${file.name}: maximum size is 6 MB.`);
          continue;
        }
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
          reader.readAsDataURL(file);
        });
        const targetBucket: MediaBucket =
          file.type === 'application/pdf' ? 'documents' : uploadBucket;

        const res = await authFetch('/api/admin/media', {
          method: 'POST',
          body: JSON.stringify({
            filename: file.name,
            mimeType: file.type || 'image/jpeg',
            bucket: targetBucket,
            dataBase64: dataUrl,
          }),
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.error || `Failed to upload ${file.name}`);
        uploadedCount += 1;
      }

      if (uploadedCount > 0) {
        onNotify('success', `Uploaded ${uploadedCount} file(s) to Media Library.`);
        await onChanged();
      }
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleCopyUrl = async (item: MediaAssetItem) => {
    const fullUrl = `${window.location.origin}${item.url}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedId(item.id);
      onNotify('success', `Copied URL for ${item.filename}`);
      window.setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 2000);
    } catch {
      onNotify('error', 'Unable to copy to clipboard.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await authFetch(`/api/admin/media/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      onNotify('success', `Deleted ${deleteTarget.filename}.`);
      setDeleteTarget(null);
      await onChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to delete file.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Bar */}
      <div className="flex flex-col gap-4 rounded-lg border border-neutral-200 bg-white p-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-[#171717]">Media Library</h2>
          <p className="text-xs text-neutral-500">
            Upload images (JPG, PNG, WebP, GIF) and PDFs up to 6 MB into organized storage buckets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={uploadBucket}
            onChange={(e) => setUploadBucket(e.target.value as MediaBucket)}
            aria-label="Target storage bucket"
            className="rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-2 font-mono text-xs font-medium text-[#171717]"
          >
            {BUCKETS.map((b) => (
              <option key={b.id} value={b.id}>
                Bucket: {b.label}
              </option>
            ))}
          </select>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
            onChange={handleUploadFiles}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-md bg-[#171717] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#D5FF3F] hover:text-[#171717] disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{uploading ? 'Uploading...' : 'Upload Files'}</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setBucketFilter('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              bucketFilter === 'all'
                ? 'bg-[#171717] text-white'
                : 'bg-[#F5F6F8] text-neutral-600 hover:text-[#171717]'
            }`}
          >
            All Buckets ({media.length})
          </button>
          {BUCKETS.map((b) => {
            const count = media.filter((m) => m.bucket === b.id).length;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setBucketFilter(b.id)}
                className={`rounded-md px-3 py-1.5 font-mono text-xs transition-colors tabular-nums ${
                  bucketFilter === b.id
                    ? 'bg-[#D5FF3F] font-semibold text-[#171717]'
                    : 'bg-[#F5F6F8] text-neutral-600 hover:text-[#171717]'
                }`}
              >
                {b.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | 'image' | 'pdf')}
            aria-label="Filter by file type"
            className="rounded-md border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700"
          >
            <option value="all">All Types</option>
            <option value="image">Images Only</option>
            <option value="pdf">PDF Documents</option>
          </select>

          <div className="relative w-56">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search filename..."
              className="w-full rounded-md border border-neutral-200 bg-[#F5F6F8] py-1.5 pl-8 pr-3 text-xs focus:border-[#171717] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Asset Grid */}
      {filteredMedia.length === 0 ? (
        <div className="rounded-lg border border-neutral-200 bg-white p-14 text-center">
          <p className="font-display text-lg font-bold text-[#171717]">No uploaded files yet</p>
          <p className="mt-1 text-xs text-neutral-500">
            Upload project imagery, portraits, or your PDF resume above to populate the Media Library.
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#171717] px-4 py-2 text-xs font-semibold text-white hover:bg-[#D5FF3F] hover:text-[#171717]"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload First Asset</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredMedia.map((item) => {
            const isPdf = item.mimeType === 'application/pdf';
            return (
              <div
                key={item.id}
                className="flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white"
              >
                <div className="relative flex aspect-[4/3] items-center justify-center bg-[#F5F6F8] overflow-hidden">
                  {isPdf ? (
                    <div className="flex flex-col items-center gap-2 text-neutral-600">
                      <FileText className="h-10 w-10" />
                      <span className="font-mono text-[11px] font-semibold">PDF DOCUMENT</span>
                    </div>
                  ) : (
                    <img
                      src={item.url}
                      alt={item.filename}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <p className="truncate text-xs font-semibold text-[#171717]" title={item.filename}>
                      {item.filename}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-neutral-500 tabular-nums">
                      {item.bucket} · {formatBytes(item.sizeBytes)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-3">
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(item)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171717] hover:underline"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy URL</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open file"
                        className="inline-flex h-7 w-7 items-center justify-center rounded border border-neutral-200 text-neutral-600 hover:border-[#171717] hover:text-[#171717]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        title="Delete file"
                        className="inline-flex h-7 w-7 items-center justify-center rounded border border-neutral-200 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media File"
        description={`Permanently delete "${deleteTarget?.filename}"? Any project or section referencing this file URL will lose the image.`}
        confirmLabel="Delete File"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
