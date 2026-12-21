import React, { useRef, useState } from 'react';
import { ImagePlus, Link2, RotateCcw, Upload } from 'lucide-react';
import { IMAGE_PRESETS } from '../lib/images';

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

const MAX_CONFIG = {
  hero: { maxWidth: 1280, targetBytes: 220_000 },
  card: { maxWidth: 720, targetBytes: 75_000 },
  thumb: { maxWidth: 520, targetBytes: 42_000 },
} as const;

function compressImageToDataUrl(
  file: File,
  maxWidth: number,
  targetBytes: number,
): Promise<{ dataUrl: string; kb: number }> {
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
          let dataUrl = tryEncode('image/webp', 0.8);
          if (!dataUrl.startsWith('data:image/webp')) {
            dataUrl = tryEncode('image/jpeg', 0.8);
          }
          const mime = dataUrl.startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg';
          let quality = 0.72;
          let attempts = 0;
          while (dataUrl.length * 0.75 > targetBytes && attempts < 6) {
            if (quality > 0.42) {
              quality -= 0.1;
            } else {
              scale *= 0.78;
            }
            dataUrl = tryEncode(mime, Math.max(0.35, quality));
            attempts += 1;
          }
          const kb = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));
          resolve({ dataUrl, kb });
        } catch (err) {
          reject(err instanceof Error ? err : new Error('Failed to optimize image.'));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const ImageEditorField: React.FC<ImageEditorFieldProps> = ({
  label,
  value,
  onChange,
  compact = false,
  kind = 'card',
  placeholder = 'Paste image URL or upload a file',
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState('');
  const [err, setErr] = useState('');

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErr('Please choose an image file (JPG, PNG, or WebP).');
      return;
    }
    setErr('');
    setInfo('');
    setBusy(true);
    try {
      const cfg = MAX_CONFIG[kind];
      const { dataUrl, kb } = await compressImageToDataUrl(file, cfg.maxWidth, cfg.targetBytes);
      onChange(dataUrl);
      setInfo(`Uploaded & optimized (${kb} KB)`);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  const isDataUrl = value?.startsWith('data:image/');
  const displayUrlInput = isDataUrl ? '' : value || '';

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
          {value ? (
            <img
              src={value}
              alt={label || 'Preview'}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          ) : (
            <ImagePlus className="w-4 h-4 text-[#4D5975]" />
          )}
        </div>

        {/* Link + Upload + Preset Controls */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="relative flex-1 min-w-[140px]">
              <Link2 className="w-3.5 h-3.5 text-[#4D5975] absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={displayUrlInput}
                onChange={(e) => {
                  setInfo('');
                  setErr('');
                  onChange(e.target.value);
                }}
                placeholder={isDataUrl ? 'Uploaded image active — paste link to replace' : placeholder}
                className="w-full pl-7 pr-2 py-1.5 text-xs border border-[#DCE1EC] rounded-md bg-[#F8F9FC] focus:border-[#06184B] focus:outline-none"
              />
            </div>

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleFile(e)}
              className="hidden"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#06184B] hover:bg-[#0B256B] text-[#F7C948] text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-60 transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{busy ? 'Optimizing…' : 'Upload'}</span>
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

            {isDataUrl && (
              <button
                type="button"
                title="Reset to default preset"
                onClick={() => {
                  setInfo('');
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
          {!info && !err && isDataUrl && (
            <p className="text-[11px] text-[#4D5975]">
              Stored as an uploaded photo (click Upload to replace or paste a URL).
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
