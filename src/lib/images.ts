export const LOGO_DIANI = '/assets/aistudio/Diani_Sparkles_Circular_Logo_24d1cbff.png';
export const LOGO_LANGTECH = '/assets/aistudio/LangTech_Logo_Square_0449805d.webp';

export const IMAGES = {
  hero: '/assets/hero-rooftop.webp',
  heroMobile: '/assets/hero-rooftop-mobile.webp',
  heroAlt: '/src/assets/images/diani_rooftop_hero_1797764989284.jpg',
  seafood: '/src/assets/images/diani_seafood_platter_1797764990673.jpg',
  breakfast: '/src/assets/images/diani_swahili_breakfast_1797764989867.jpg',
  room: '/src/assets/images/diani_ocean_room_1797764991912.jpg',
  catering: '/src/assets/images/diani_catering_event_1797764992210.jpg',
  cocktails: '/src/assets/images/diani_rooftop_cocktails_1797764992321.jpg',
  grill: '/src/assets/images/diani_grilled_ribs_choma_1797767449845.jpg',
  pizza: '/src/assets/images/diani_chicken_pizza_1797767450536.jpg',
  biriyani: '/src/assets/images/diani_swahili_biriyani_1797767451388.jpg',
  coffee: '/src/assets/images/diani_coffee_chai_1797767450747.jpg',
  carWash: '/src/assets/images/diani_car_wash_1797767450386.jpg',
  cwSaloon: '/src/assets/images/cw_saloon.jpg',
  cwMotorbike: '/src/assets/images/cw_motorbike.jpg',
  cwTuktuk: '/src/assets/images/cw_tuktuk.jpg',
  cwDashboard: '/src/assets/images/cw_dashboard.jpg',
  cwInterior: '/src/assets/images/cw_interior.jpg',
  cwTrailer: '/src/assets/images/cw_trailer.jpg',
  cwCarpets: '/src/assets/images/cw_carpets.jpg',
  cwUnderwash: '/src/assets/images/cw_underwash.jpg',
  cwPolish: '/src/assets/images/cw_polish.jpg',
  eventNight: '/src/assets/images/diani_evening_event_1797767451248.jpg',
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

export function getMenuItemImage(category: string, existing?: string): string {
  if (existing) return existing;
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
