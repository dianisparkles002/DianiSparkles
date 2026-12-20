export type Language = 'en' | 'sw';

export interface BilingualText {
  en: string;
  sw: string;
}

export type DietaryTag =
  | 'vegetarian'
  | 'vegan'
  | 'halal'
  | 'gluten-free'
  | 'spicy'
  | 'alcohol';

export interface MenuVariant {
  label: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  chunk: 'drinks' | 'spirits' | 'kitchen' | 'breakfast';
  description?: string;
  notes?: string;
  price: number;
  variants?: MenuVariant[];
  tags: DietaryTag[];
  available: boolean;
  featured?: boolean;
  chefsSpecial?: boolean;
  chooseAccompaniment?: boolean;
  image?: string;
}

export interface BasketItem {
  key: string;
  id: string;
  name: string;
  variantLabel?: string;
  accompaniment?: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface EventItem {
  id: string;
  title: string;
  date: string;
  time?: string;
  description: BilingualText;
  image: string;
  isPast: boolean;
  location?: string;
}

export interface GalleryItem {
  id: string;
  category: 'food' | 'drinks' | 'rooftop' | 'rooms' | 'events' | 'catering' | 'car-wash';
  image: string;
  caption: BilingualText;
  alt: string;
}

export interface RoomItem {
  id: string;
  name: BilingualText;
  priceFrom: number;
  board: BilingualText;
  description: BilingualText;
  amenities: BilingualText[];
  image: string;
}

export interface CarWashService {
  id: string;
  name: BilingualText;
  description: BilingualText;
  price: number;
  image?: string;
}

export interface CateringService {
  id: string;
  number: string;
  title: BilingualText;
  description: BilingualText;
  idealFor: BilingualText;
  included: BilingualText[];
  minGuests: number;
  servingStyle: BilingualText;
  leadTime: BilingualText;
  priceRange: string;
  optionalExtras: BilingualText;
  image: string;
}

export type CateringCourse =
  | 'starters'
  | 'mains'
  | 'sides'
  | 'salads'
  | 'desserts'
  | 'beverages';

export type CateringCuisine = 'kenyan' | 'swahili' | 'continental';

export interface CateringMenuItem {
  id: string;
  name: string;
  course: CateringCourse;
  cuisine: CateringCuisine;
  description: BilingualText;
  price: number;
  unit: string;
  tags: DietaryTag[];
  image: string;
}

export interface CateringPackage {
  id: string;
  tier: 'core' | 'corporate' | 'packed';
  name: BilingualText;
  tagline: BilingualText;
  pricePerPerson: number;
  unit: string;
  minGuests: number;
  popular?: boolean;
  inclusions: BilingualText[];
  serviceHours: BilingualText;
  staffing: BilingualText;
  equipment: BilingualText;
  image?: string;
}

export interface CateringAddon {
  id: string;
  name: BilingualText;
  price: number;
  unit: string;
  category: 'staff' | 'hire' | 'station' | 'extra';
  image?: string;
}

export interface DeliveryZone {
  id: string;
  zone: string;
  distance: string;
  fee: number;
}

export interface CateringTerms {
  responseHours: number;
  depositPercent: number;
  balanceDaysBefore: number;
  mpesaPaybill: string;
  mpesaAccount: string;
  bankDetails: string;
  cancellationPolicy: BilingualText;
  guestDeadline: BilingualText;
  minimumOrder: BilingualText;
  allergensNote: BilingualText;
  liabilityNote: BilingualText;
}

export interface PromoPost {
  id: string;
  category: 'launch' | 'service' | 'highlight' | 'reel' | 'whatsapp' | 'campaign';
  title: string;
  captionEn: string;
  captionSw: string;
  hashtags: string;
  graphicBrief: string;
}

export interface CateringFAQ {
  id: string;
  question: BilingualText;
  answer: BilingualText;
}

export interface TestimonialItem {
  id: string;
  quote: BilingualText;
  author: string;
  role: string;
}

export interface SiteSettings {
  businessName: string;
  tagline: BilingualText;
  phoneDisplay: string;
  whatsappDigits: string;
  email: string;
  address: string;
  mapsUrl: string;
  hours: BilingualText;
  instagramHandle: string;
  instagramUrl: string;
  tiktokHandle: string;
  tiktokUrl: string;
  facebookUrl: string;
  linkedinUrl?: string;
  heroTitle: BilingualText;
  heroSubtext: BilingualText;
  heroImage: string;
  cateringHeroTitle: BilingualText;
  cateringHeroSubtext: BilingualText;
  cateringHeroImage: string;
  rooftopIntro: BilingualText;
  pricesConfirmed: boolean;
  customCatalogueNote: string;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
}

export interface TableReservation {
  id: string;
  name: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  notes?: string;
  status: 'new' | 'confirmed' | 'cancelled' | 'completed';
  createdAt?: unknown;
}

export interface RoomEnquiry {
  id: string;
  roomType: string;
  guests: number;
  name: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  message?: string;
  status: 'new' | 'confirmed' | 'cancelled' | 'completed';
  createdAt?: unknown;
}

export interface CateringQuoteRecord {
  id: string;
  name: string;
  phone: string;
  email?: string;
  eventType: string;
  date: string;
  location: string;
  guests: number;
  preferredPackage?: string;
  dietaryNeeds?: string;
  budgetRange?: string;
  addons?: string[];
  selectedItems?: { name: string; price: number; unit: string }[];
  message?: string;
  status: 'new' | 'quoted' | 'confirmed' | 'cancelled' | 'completed';
  quotedTotal?: number;
  createdAt?: unknown;
}

export interface CostingSheet {
  clientName: string;
  eventType: string;
  eventDate: string;
  location: string;
  guests: number;
  ingredientsPerPerson: number;
  labourTotal: number;
  packagingPerPerson: number;
  transportFuel: number;
  equipmentOverhead: number;
  contingencyPercent: number;
  marginPercent: number;
}
