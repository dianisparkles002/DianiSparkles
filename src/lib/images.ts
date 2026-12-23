export const LOGO_DIANI = '/assets/media/diani-logo.webp';
export const LOGO_LANGTECH = '/assets/media/langtech-logo.webp';

export const IMAGES = {
  hero: '/assets/hero-rooftop.webp',
  heroMobile: '/assets/hero-rooftop-mobile.webp',
  heroAlt: '/assets/media/diani_rooftop_hero_1797764989284.webp',
  seafood: '/assets/media/diani_seafood_platter_1797764990673.webp',
  breakfast: '/assets/media/diani_swahili_breakfast_1797764989867.webp',
  room: '/assets/media/diani_ocean_room_1797764991912.webp',
  catering: '/assets/media/diani_catering_event_1797764992210.webp',
  cocktails: '/assets/media/diani_rooftop_cocktails_1797764992321.webp',
  grill: '/assets/media/diani_grilled_ribs_choma_1797767449845.webp',
  pizza: '/assets/media/diani_chicken_pizza_1797767450536.webp',
  biriyani: '/assets/media/diani_swahili_biriyani_1797767451388.webp',
  coffee: '/assets/media/diani_coffee_chai_1797767450747.webp',
  carWash: '/assets/media/diani_car_wash_1797767450386.webp',
  cwSaloon: '/assets/media/cw_saloon.webp',
  cwMotorbike: '/assets/media/cw_motorbike.webp',
  cwTuktuk: '/assets/media/cw_tuktuk.webp',
  cwDashboard: '/assets/media/cw_dashboard.webp',
  cwInterior: '/assets/media/cw_interior.webp',
  cwTrailer: '/assets/media/cw_trailer.webp',
  cwCarpets: '/assets/media/cw_carpets.webp',
  cwUnderwash: '/assets/media/cw_underwash.webp',
  cwPolish: '/assets/media/cw_polish.webp',
  eventNight: '/assets/media/diani_evening_event_1797767451248.webp',
} as const;

export const IMAGE_PRESETS = [
  { label: 'Vibrant Rooftop Gathering (Hero)', url: IMAGES.hero },
  { label: 'Rooftop Sunrise (Alt)', url: IMAGES.heroAlt },
  { label: 'Coastal Seafood Platter', url: IMAGES.seafood },
  { label: 'Swahili Breakfast', url: IMAGES.breakfast },
  { label: 'Ocean Breeze Room', url: IMAGES.room },
  { label: 'Beach Wedding Catering', url: IMAGES.catering },
  { label: 'Sunset Rooftop Cocktails', url: IMAGES.cocktails },
  { label: 'Grilled Ribs & Nyama Choma', url: IMAGES.grill },
  { label: 'Wood-Fired Chicken Pizza', url: IMAGES.pizza },
  { label: 'Swahili Biriyani & Pilau', url: IMAGES.biriyani },
  { label: 'Cappuccino & Masala Chai', url: IMAGES.coffee },
  { label: 'Car Wash – SUV / Van', url: IMAGES.carWash },
  { label: 'Car Wash – Saloon Car', url: IMAGES.cwSaloon },
  { label: 'Car Wash – Motorbike', url: IMAGES.cwMotorbike },
  { label: 'Car Wash – Tuk Tuk', url: IMAGES.cwTuktuk },
  { label: 'Car Wash – Dashboard Polish', url: IMAGES.cwDashboard },
  { label: 'Car Wash – Interior Polish', url: IMAGES.cwInterior },
  { label: 'Car Wash – Trailer Wash', url: IMAGES.cwTrailer },
  { label: 'Car Wash – Carpet Vacuum', url: IMAGES.cwCarpets },
  { label: 'Car Wash – Under Wash', url: IMAGES.cwUnderwash },
  { label: 'Car Wash – Exterior Polish', url: IMAGES.cwPolish },
  { label: 'Rooftop Live Music Night', url: IMAGES.eventNight },
];

export function extractGoogleDriveFileId(raw?: string): string | null {
  const input = (raw || '').trim();
  if (!input) return null;

  let parsed: URL;
  try {
    parsed = new URL(input);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  const isDriveHost =
    host === 'drive.google.com' ||
    host === 'drive.usercontent.google.com' ||
    host === 'docs.google.com' ||
    /^lh[2-6]\.googleusercontent\.com$/.test(host);

  if (!isDriveHost) return null;

  const isValidId = (id: string | null | undefined): id is string =>
    Boolean(id && /^[a-zA-Z0-9_-]{10,120}$/.test(id));

  // Pattern 1: /file/d/{id}/... or /d/{id}
  const pathMatch = parsed.pathname.match(/\/(?:file\/)?d\/([a-zA-Z0-9_-]{10,120})/);
  if (pathMatch && isValidId(pathMatch[1])) {
    return pathMatch[1];
  }

  // Pattern 2: ?id={id} (open?id=..., uc?export=view&id=..., thumbnail?id=..., download?id=...)
  const idParam = parsed.searchParams.get('id');
  if (isValidId(idParam)) {
    return idParam;
  }

  return null;
}

export function normalizeImageUrl(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:image/') || trimmed.startsWith('/')) {
    return trimmed;
  }
  const driveId = extractGoogleDriveFileId(trimmed);
  if (driveId) {
    return `https://lh3.googleusercontent.com/d/${driveId}`;
  }
  return trimmed;
}

export function getMenuItemImage(category: string, existing?: string): string {
  if (existing) return normalizeImageUrl(existing);
  const c = category.toLowerCase();
  if (c.includes('pizza')) return IMAGES.pizza;
  if (c.includes('pasta')) return IMAGES.biriyani;
  if (c.includes('grill')) return IMAGES.grill;
  if (c.includes('sea food') || c.includes('seafood')) return IMAGES.seafood;
  if (c.includes('swahili dishes') || c.includes('from the pot') || c.includes('accompaniments')) {
    return IMAGES.biriyani;
  }
  if (c.includes('coffee') || c.includes('hot drinks')) return IMAGES.coffee;
  if (c.includes('breakfast')) return IMAGES.breakfast;
  if (c.includes('fast food')) return IMAGES.grill;
  if (
    c.includes('cocktail') ||
    c.includes('beer') ||
    c.includes('cider') ||
    c.includes('whiskey') ||
    c.includes('gin') ||
    c.includes('spirit') ||
    c.includes('rum') ||
    c.includes('vodka') ||
    c.includes('tequila') ||
    c.includes('brandy') ||
    c.includes('cream') ||
    c.includes('wine')
  ) {
    return IMAGES.cocktails;
  }
  return IMAGES.seafood;
}
