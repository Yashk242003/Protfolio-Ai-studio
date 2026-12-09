import React, { useRef, useState } from 'react';
import { Upload, FileText, Trash2 } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import type { MediaBucket } from '../../types/portfolio';

interface FileUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string, filename?: string) => void;
  accept: string;
  mode: 'image' | 'pdf';
  bucket?: MediaBucket;
  helperText?: string;
  allowClear?: boolean;
}

export function FileUploadField({
  label,
  value,
  onChange,
  accept,
  mode,
  bucket = mode === 'pdf' ? 'documents' : 'portfolio-images',
  helperText,
  allowClear = false,
}: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (file.size > 6 * 1024 * 1024) {
      setUploadError('File exceeds the 6 MB maximum size limit.');
      e.target.value = '';
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read selected file.'));
        reader.readAsDataURL(file);
      });

      const response = await authFetch('/api/admin/media', {
        method: 'POST',
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type || (mode === 'pdf' ? 'application/pdf' : 'image/jpeg'),
          bucket,
          dataBase64: dataUrl,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.error || 'Upload failed.');
      }

      onChange(payload.url, payload.filename);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to upload file.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div>
      <label className="block text-xs font-semibold text-neutral-800">{label}</label>
      <div className="mt-1.5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            mode === 'pdf'
              ? '/api/resume/default or uploaded PDF URL'
              : '/src/assets/images/... or uploaded image URL'
          }
          className="flex-1 rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
        />
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFileSelected}
          className="hidden"
        />
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#171717] whitespace-nowrap transition-colors hover:border-[#171717] hover:bg-[#D5FF3F] disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {uploading ? 'Uploading...' : mode === 'pdf' ? 'Upload PDF' : 'Upload Image'}
            </span>
          </button>
          {allowClear && value && (
            <button
              type="button"
              onClick={() => onChange('', '')}
              title="Clear file"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {helperText && <p className="mt-1 text-xs text-neutral-500">{helperText}</p>}
      {uploadError && (
        <p role="alert" className="mt-1 text-xs font-medium text-red-600">
          {uploadError}
        </p>
      )}

      {mode === 'image' && value && (
        <div className="mt-2.5 h-24 w-40 overflow-hidden rounded-md border border-neutral-200 bg-neutral-100">
          <img
            src={value}
            alt="Preview"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      )}

      {mode === 'pdf' && value && (
        <div className="mt-2 inline-flex items-center gap-2 text-xs text-neutral-700">
          <FileText className="h-4 w-4 text-neutral-500" aria-hidden="true" />
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline underline-offset-4 hover:text-[#171717]"
          >
            Preview current PDF
          </a>
        </div>
      )}
    </div>
  );
}
