import React, { useRef, useState } from 'react';
import { CloudUpload, ImagePlus, Link2, RotateCcw, Upload } from 'lucide-react';
import { auth } from '../lib/firebase';
import { extractGoogleDriveFileId, IMAGE_PRESETS, normalizeImageUrl } from '../lib/images';

interface ImageEditorFieldProps {
  label?: string;
  value: string;
  onChange: (nextUrlOrDataUrl: string) => void;
  /** Compact inline layout for dense lists like menu items and car wash rows */
  compact?: boolean;
  /** Use larger compression budget for hero banners vs list items */
  kind?: 'hero' | 'card' | 'thumb';
  placeholder?: string;
}

const INLINE_MAX_CONFIG = {
  hero: { maxWidth: 1280, targetBytes: 180_000 },
  card: { maxWidth: 720, targetBytes: 60_000 },
  thumb: { maxWidth: 480, targetBytes: 32_000 },
} as const;

const BLOB_MAX_CONFIG = {
  hero: { maxWidth: 1600, targetBytes: 320_000 },
  card: { maxWidth: 1080, targetBytes: 160_000 },
  thumb: { maxWidth: 720, targetBytes: 90_000 },
} as const;

function compressImage(
  file: File,
  maxWidth: number,
  targetBytes: number,
): Promise<{ dataUrl: string; blob: Blob; mime: string; kb: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let scale = Math.min(1, maxWidth / Math.max(img.width, 1));
        const tryEncode = (mime: string, quality: number) => {
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Image processing is not available in this browser.');
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          return canvas.toDataURL(mime, quality);
        };

        try {
          let dataUrl = tryEncode('image/webp', 0.82);
          if (!dataUrl.startsWith('data:image/webp')) {
            dataUrl = tryEncode('image/jpeg', 0.82);
          }
          const mime = dataUrl.startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg';
          let quality = 0.76;
          let attempts = 0;
          while (dataUrl.length * 0.75 > targetBytes && attempts < 6) {
            if (quality > 0.44) {
              quality -= 0.1;
            } else {
              scale *= 0.8;
            }
            dataUrl = tryEncode(mime, Math.max(0.38, quality));
            attempts += 1;
          }

          const base64 = dataUrl.split(',')[1] || '';
          const binary = atob(base64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i += 1) {
            bytes[i] = binary.charCodeAt(i);
          }
          const blob = new Blob([bytes], { type: mime });
          const kb = Math.max(1, Math.round(blob.size / 1024));
          resolve({ dataUrl, blob, mime, kb });
        } catch (err) {
          reject(err instanceof Error ? err : new Error('Failed to optimize image.'));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function buildUploadFileName(originalName: string, mime: string): string {
  const stem = (originalName || 'photo').replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-');
  const ext = mime === 'image/webp' ? 'webp' : 'jpg';
  return `${stem || 'photo'}.${ext}`;
}

export const ImageEditorField: React.FC<ImageEditorFieldProps> = ({
  label,
  value,
  onChange,
  compact = false,
  kind = 'card',
  placeholder = 'Paste image URL, Google Drive link, or upload',
}) => {
  const blobFileRef = useRef<HTMLInputElement | null>(null);
  const inlineFileRef = useRef<HTMLInputElement | null>(null);
  const [busyMode, setBusyMode] = useState<'blob' | 'inline' | null>(null);
  const [info, setInfo] = useState('');
  const [err, setErr] = useState('');

  const handleBlobUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErr('Please choose an image file (JPG, PNG, or WebP).');
      return;
    }

    const currentUser = auth.currentUser;
    if (!currentUser) {
      setErr('Please sign in as an admin before uploading to Vercel Blob.');
      return;
    }

    setErr('');
    setInfo('');
    setBusyMode('blob');
    try {
      const cfg = BLOB_MAX_CONFIG[kind];
      const { blob, mime, kb } = await compressImage(file, cfg.maxWidth, cfg.targetBytes);
      const idToken = await currentUser.getIdToken();

      const formData = new FormData();
      formData.append('file', blob, buildUploadFileName(file.name, mime));
      formData.append('folder', kind);

      const response = await fetch('/api/blob/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
        body: formData,
      });

      const contentType = response.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      const data = isJson ? ((await response.json()) as { url?: string; error?: string }) : null;

      if (!response.ok) {
        if (response.status === 404 || !isJson) {
          throw new Error(
            'Vercel Blob upload route is only active after deploying to Vercel (use Inline Upload for quick preview testing).',
          );
        }
        throw new Error(data?.error || 'Could not upload to Vercel Blob.');
      }

      let validHttpsUrl = '';
      if (data?.url) {
        try {
          const parsed = new URL(data.url);
          if (parsed.protocol === 'https:') {
            validHttpsUrl = parsed.toString();
          }
        } catch {
          validHttpsUrl = '';
        }
      }
      if (!validHttpsUrl) {
        throw new Error('Vercel Blob did not return a valid HTTPS image URL.');
      }

      onChange(validHttpsUrl);
      setInfo(`Uploaded to Vercel Blob (${kb} KB) — click Save to publish live.`);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Vercel Blob upload failed.');
    } finally {
      setBusyMode(null);
    }
  };

  const handleInlineUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErr('Please choose an image file (JPG, PNG, or WebP).');
      return;
    }
    setErr('');
    setInfo('');
    setBusyMode('inline');
    try {
      const cfg = INLINE_MAX_CONFIG[kind];
      const { dataUrl, kb } = await compressImage(file, cfg.maxWidth, cfg.targetBytes);
      onChange(dataUrl);
      setInfo(`Embedded inline (${kb} KB) — click Save to publish live.`);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Upload failed.');
    } finally {
      setBusyMode(null);
    }
  };

  const isDataUrl = value?.startsWith('data:image/');
  const isVercelBlob = Boolean(value && value.includes('.public.blob.vercel-storage.com/'));
  const isGoogleDrive = Boolean(extractGoogleDriveFileId(value));
  const previewSrc = normalizeImageUrl(value);
  const displayUrlInput = isDataUrl ? '' : value || '';
  const isBusy = busyMode !== null;

  return (
    <div className={compact ? 'space-y-1.5' : 'space-y-2'}>
      {label && <label className="block text-xs font-semibold text-[#06184B]">{label}</label>}
      <div className={`flex ${compact ? 'items-center gap-2' : 'flex-col sm:flex-row sm:items-center gap-3'}`}>
        {/* Live thumbnail preview */}
        <div
          className={`${
            compact ? 'w-11 h-11 rounded-md' : 'w-20 h-16 rounded-lg'
          } overflow-hidden border border-[#DCE1EC] bg-[#EEF2F9] shrink-0 flex items-center justify-center`}
        >
          {previewSrc ? (
            <img
              src={previewSrc}
              alt={label || 'Preview'}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <ImagePlus className="w-4 h-4 text-[#4D5975]" />
          )}
        </div>

        {/* Link + Vercel Blob Upload + Inline Upload + Preset Controls */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="relative flex-1 min-w-[140px]">
              <Link2 className="w-3.5 h-3.5 text-[#4D5975] absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={displayUrlInput}
                onChange={(e) => {
                  const raw = e.target.value;
                  const driveId = extractGoogleDriveFileId(raw);
                  setErr('');
                  if (driveId) {
                    const directUrl = `https://lh3.googleusercontent.com/d/${driveId}`;
                    onChange(directUrl);
                    setInfo(
                      "Google Drive link converted — make sure sharing is set to 'Anyone with the link', then press Save.",
                    );
                  } else {
                    setInfo('');
                    onChange(raw);
                  }
                }}
                placeholder={isDataUrl ? 'Inline photo active — paste link or upload to Blob' : placeholder}
                className="w-full pl-7 pr-2 py-1.5 text-xs border border-[#DCE1EC] rounded-md bg-[#F8F9FC] focus:border-[#06184B] focus:outline-none"
              />
            </div>

            <input
              ref={blobFileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              onChange={(e) => void handleBlobUpload(e)}
              className="hidden"
            />
            <button
              type="button"
              disabled={isBusy}
              onClick={() => blobFileRef.current?.click()}
              title="Upload directly to Vercel Blob storage (recommended for live PWAs)"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#06184B] hover:bg-[#0B256B] text-[#F7C948] text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-60 transition-colors"
            >
              <CloudUpload className="w-3.5 h-3.5" />
              <span>{busyMode === 'blob' ? 'Uploading…' : compact ? 'Blob' : 'Upload to Blob'}</span>
            </button>

            <input
              ref={inlineFileRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleInlineUpload(e)}
              className="hidden"
            />
            <button
              type="button"
              disabled={isBusy}
              onClick={() => inlineFileRef.current?.click()}
              title="Embed compressed photo directly inside Firestore (quick fallback)"
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-[#DCE1EC] bg-[#F8F9FC] hover:bg-[#EEF2F9] text-[#06184B] text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-60 transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{busyMode === 'inline' ? 'Optimizing…' : 'Inline'}</span>
            </button>

            <select
              aria-label="Choose built-in image preset"
              value=""
              onChange={(e) => {
                if (e.target.value) {
                  setInfo('');
                  setErr('');
                  onChange(e.target.value);
                }
              }}
              className="px-2 py-1.5 text-xs border border-[#DCE1EC] rounded-md bg-[#F8F9FC] text-[#06184B] cursor-pointer max-w-[125px]"
            >
              <option value="">Presets…</option>
              {IMAGE_PRESETS.map((p) => (
                <option key={p.url} value={p.url}>
                  {p.label}
                </option>
              ))}
            </select>

            {(isDataUrl || isVercelBlob || isGoogleDrive) && (
              <button
                type="button"
                title="Reset to default preset"
                onClick={() => {
                  setInfo('');
                  setErr('');
                  onChange(IMAGE_PRESETS[0].url);
                }}
                className="p-1.5 rounded-md border border-[#DCE1EC] text-[#4D5975] hover:text-[#06184B] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {info && <p className="text-[11px] font-medium text-[#1F7A4C] dark:text-[#6EE7B7]">{info}</p>}
          {err && <p className="text-[11px] font-medium text-[#9B2C2C]">{err}</p>}
          {!info && !err && isGoogleDrive && (
            <p className="text-[11px] text-[#1F7A4C] dark:text-[#6EE7B7]">
              Google Drive image active — ensure sharing is &ldquo;Anyone with the link&rdquo; so guests can view it.
            </p>
          )}
          {!info && !err && isVercelBlob && (
            <p className="text-[11px] text-[#1F7A4C] dark:text-[#6EE7B7]">
              Hosted on Vercel Blob — loads fast across all live PWAs.
            </p>
          )}
          {!info && !err && isDataUrl && (
            <p className="text-[11px] text-[#4D5975]">
              Stored inline — use Upload to Blob for faster syncing across many photos.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
