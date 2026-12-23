export function formatKES(amount: number, prefix: 'KES' | 'KSh' = 'KES'): string {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  return `${prefix} ${rounded.toLocaleString('en-KE')}`;
}

export function isValidKenyanPhone(input: string): boolean {
  const cleaned = input.replace(/[\s\-()]/g, '');
  return /^(?:\+254|254|0)(?:7|1)\d{8}$/.test(cleaned);
}

export function normalizeWhatsAppUrl(phoneDigits: string, message: string): string {
  const digits = phoneDigits.replace(/\D/g, '') || '254110707964';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function safeId(prefix = 'rec'): string {
  const bytes = new Uint8Array(6);
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const rand = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function sanitizeHttpUrl(raw?: string, fallback = '#'): string {
  const candidate = (raw || '').trim();
  if (!candidate) return fallback;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // invalid URL falls through to fallback
  }
  return fallback;
}

export function updatePageSEO(options: {
  title: string;
  description: string;
  canonicalUrl?: string;
}) {
  if (typeof document === 'undefined') return;
  document.title = options.title;

  const setMeta = (selector: string, content: string, attr = 'content') => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, content);
  };

  setMeta('meta[name="description"]', options.description);
  setMeta('meta[property="og:title"]', options.title);
  setMeta('meta[property="og:description"]', options.description);
  setMeta('meta[name="twitter:title"]', options.title);
  setMeta('meta[name="twitter:description"]', options.description);

  const url =
    options.canonicalUrl ||
    `${window.location.origin}${window.location.pathname}`;
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', url);

  let ogUrl = document.querySelector('meta[property="og:url"]');
  if (!ogUrl) {
    ogUrl = document.createElement('meta');
    ogUrl.setAttribute('property', 'og:url');
    document.head.appendChild(ogUrl);
  }
  ogUrl.setAttribute('content', url);
}

export function calculateCosting(sheet: {
  guests: number;
  ingredientsPerPerson: number;
  labourTotal: number;
  packagingPerPerson: number;
  transportFuel: number;
  equipmentOverhead: number;
  contingencyPercent: number;
  marginPercent: number;
}) {
  const guests = Math.max(1, sheet.guests);
  const ingredients = guests * sheet.ingredientsPerPerson;
  const packaging = guests * sheet.packagingPerPerson;
  const baseSubtotal =
    ingredients +
    sheet.labourTotal +
    packaging +
    sheet.transportFuel +
    sheet.equipmentOverhead;
  const contingency = baseSubtotal * (sheet.contingencyPercent / 100);
  const costBeforeMargin = baseSubtotal + contingency;
  const marginAmount = costBeforeMargin * (sheet.marginPercent / 100);
  const total = Math.round(costBeforeMargin + marginAmount);
  const pricePerPerson = Math.round(total / guests);
  return {
    ingredients,
    packaging,
    baseSubtotal,
    contingency,
    costBeforeMargin,
    marginAmount,
    total,
    pricePerPerson,
  };
}
