import {
  CarWashService,
  EventItem,
  GalleryItem,
  RoomItem,
  SiteSettings,
} from '../types';
import { IMAGES } from '../lib/images';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  businessName: 'Diani Sparkles',
  tagline: {
    en: 'Fresh ocean seafood, sunset rooftop drinks, comfortable rooms and an on-site car wash on Diani Beach.',
    sw: 'Vyakula vibichi vya baharini, vinywaji juu ya paa wakati wa machweo, vyumba tulivu na huduma ya kuosha magari Diani Beach.',
  },
  phoneDisplay: '+254 110 707 964',
  whatsappDigits: '254110707964',
  email: 'dianisparkles8@gmail.com',
  address: 'Mvindeni, Diani Beach, Kwale County, Kenya',
  mapsUrl: 'https://www.google.com/maps/place/Diani+Sparkles+Bar,+Restaurant+%26+Accommodation/@-4.3211875,39.5466875,753m/data=!3m2!1e3!4b1!4m6!3m5!1s0x18404f18e59aac4d:0x46e10d630c48f7d5!8m2!3d-4.3211875!4d39.5466875!16s%2Fg%2F11qb69gpx0?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D',
  hours: {
    en: 'Open daily (Mon–Sun): 08:00 – 23:00',
    sw: 'Tunafungua kila siku (Jumatatu–Jumapili): 08:00 – 23:00',
  },
  instagramHandle: '@diani_sparkles_bar_restaurant',
  instagramUrl: 'https://www.instagram.com/diani_sparkles_bar_restaurant/',
  tiktokHandle: '@diani_sparkles',
  tiktokUrl: 'https://www.tiktok.com/@diani_sparkles?lang=en',
  facebookUrl: 'https://www.facebook.com/profile.php?id=61596941510696',
  linkedinUrl: 'https://www.linkedin.com/company/diani-sparkles-bar-restaurant/home/?viewAsMember=true',
  heroTitle: {
    en: 'Coastal flavours, rooftop sunrises and relaxed Diani stays',
    sw: 'Ladha za pwani, alfajiri juu ya paa na malazi tulivu Diani',
  },
  heroSubtext: {
    en: 'Fresh ocean seafood, sunset rooftop drinks, comfortable rooms, full-service catering and an on-site car wash in Mvindeni, Diani Beach.',
    sw: 'Vyakula vibichi vya baharini, kokteli za machweo juu ya paa, vyumba vya starehe, upishi wa hafla na kuosha magari hapa Mvindeni, Diani Beach.',
  },
  heroImage: IMAGES.hero,
  cateringHeroTitle: {
    en: 'Catering by Diani Sparkles: from beach weddings to boardroom lunches',
    sw: 'Upishi wa Diani Sparkles: kuanzia harusi za ufukweni hadi chakula cha mikutano',
  },
  cateringHeroSubtext: {
    en: 'Trusted coastal chefs, Swahili and Continental buffets, private villa dining, corporate packages and packed safari meals across Kwale County.',
    sw: 'Wapishi wa pwani wenye uzoefu, buffet ya Kiswahili na Continental, chakula cha villa, vifurushi vya kampuni na pakiti za safari kote Kwale.',
  },
  cateringHeroImage: IMAGES.catering,
  rooftopIntro: {
    en: 'Climb up to catch the morning breeze over Mvindeni or stay as the sky turns amber behind the palms with freshly shaken cocktails and cold Kenyan beers.',
    sw: 'Panda juu kupokea upepo wa asubuhi juu ya Mvindeni au kaa hadi jua lizame nyuma ya minazi ukiwa na kokteli na bia baridi za Kenya.',
  },
  pricesConfirmed: false,
  customCatalogueNote: 'Catalogue generated live from Diani Sparkles Catering database.',
  seoTitle: 'Diani Sparkles – Bar, Restaurant, Rooms & Catering in Diani Beach',
  seoDescription:
    'Fresh Indian Ocean seafood, sunset rooftop bar, comfortable rooms, event catering and an on-site car wash in Mvindeni, Diani Beach, Kwale County, Kenya.',
  canonicalUrl: 'https://dianisparkles.co.ke',
};

export const DEFAULT_ROOMS: RoomItem[] = [
  {
    id: 'ocean-breeze-bb',
    name: {
      en: 'Ocean Breeze (Bed & Breakfast)',
      sw: 'Ocean Breeze (Malazi na Kifungua Kinywa)',
    },
    priceFrom: 3000,
    board: { en: 'Bed & breakfast included', sw: 'Malazi na kifungua kinywa' },
    description: {
      en: 'Air-conditioned room with a private balcony opening to sweeping views of Mvindeni and Ukunda at sunrise. Includes fresh morning breakfast downstairs or on the rooftop.',
      sw: 'Chumba chenye kiyoyozi na balcony binafsi yenye mandhari ya Mvindeni na Ukunda wakati wa alfajiri. Inajumuisha kifungua kinywa asubuhi.',
    },
    amenities: [
      { en: 'Air conditioning', sw: 'Kiyoyozi (AC)' },
      { en: 'Private balcony', sw: 'Balcony binafsi' },
      { en: 'Mvindeni & Ukunda sunrise views', sw: 'Mandhari ya Mvindeni na Ukunda' },
      { en: 'Breakfast included', sw: 'Kifungua kinywa kimejumuishwa' },
    ],
    image: 'https://jshjorw0owgswgb2.public.blob.vercel-storage.com/media/1796033749713-ce695aec7409-thumb-zVWAqnFSrGZdvQUwAF1mNYZt4JEyMl.webp',
  },
  {
    id: 'ocean-breeze-room',
    name: {
      en: 'Ocean Breeze Room (Bed Only)',
      sw: 'Ocean Breeze Room (Malazi Pekee)',
    },
    priceFrom: 2500,
    board: { en: 'Bed only · No breakfast', sw: 'Malazi pekee · Bila kifungua kinywa' },
    description: {
      en: 'Comfortable coastal stay featuring a private balcony, fresh linens and easy access to the bar, restaurant, rooftop deck and car wash.',
      sw: 'Malazi tulivu yenye balcony binafsi, mashuka safi na ufikiaji rahisi wa baa, mgahawa, rooftop na kuosha magari.',
    },
    amenities: [
      { en: 'Private balcony', sw: 'Balcony binafsi' },
      { en: 'Fresh cotton linens', sw: 'Mashuka safi ya pamba' },
      { en: 'Bed only rate', sw: 'Bei ya malazi pekee' },
      { en: 'On-site dining & parking', sw: 'Mgahawa na maegesho ndani' },
    ],
    image: 'https://jshjorw0owgswgb2.public.blob.vercel-storage.com/media/1796033479851-0ed07ae936d3-thumb-wZcIdlCQ80MIll1M5BU3yEZ0mZudvJ.webp',
  },
];

export const DEFAULT_CAR_WASH: CarWashService[] = [
  {
    id: 'cw-saloon',
    name: { en: 'Basic Body Wash – Saloon', sw: 'Kuosha Mwili – Saloon' },
    description: { en: 'Thorough exterior foam wash, rinse and microfibre dry for saloon cars.', sw: 'Kuosha nje kwa povu, suuza na kukausha kwa kitambaa laini.' },
    price: 350,
    image: IMAGES.cwSaloon,
  },
  {
    id: 'cw-motorbike',
    name: { en: 'Motorbike Wash', sw: 'Kuosha Pikipiki' },
    description: { en: 'Full exterior clean, wheel rinse and quick frame wipe down.', sw: 'Usafi kamili wa nje, matairi na fremu ya pikipiki.' },
    price: 100,
    image: IMAGES.cwMotorbike,
  },
  {
    id: 'cw-tuktuk',
    name: { en: 'Tuk Tuk Wash', sw: 'Kuosha Tuk Tuk' },
    description: { en: 'Canopy rinse, body wash and interior floor wipe.', sw: 'Kuosha juu, mwili na kusafisha sakafu ya ndani.' },
    price: 200,
    image: IMAGES.cwTuktuk,
  },
  {
    id: 'cw-suv',
    name: { en: 'SUV / Van / Pick Up', sw: 'SUV / Van / Pick Up' },
    description: { en: 'Full body wash suited for larger vehicles, 4x4s, vans and pickups.', sw: 'Kuosha nje kwa magari makubwa, 4x4, van na pickup.' },
    price: 500,
    image: IMAGES.carWash,
  },
  {
    id: 'cw-dashboard',
    name: { en: 'Dashboard Polish', sw: 'Kung’arisha Dashboard' },
    description: { en: 'UV-safe interior dash cleaning and satin protective shine.', sw: 'Kusafisha na kung’arisha dashboard kwa ulinzi wa jua.' },
    price: 200,
    image: IMAGES.cwDashboard,
  },
  {
    id: 'cw-interior',
    name: { en: 'Interior Polish (Full)', sw: 'Usafi Kamili wa Ndani' },
    description: { en: 'Deep clean and conditioning for seats, door panels, roof lining and trim.', sw: 'Usafi wa kina wa viti, milango na mapambo ya ndani.' },
    price: 1000,
    image: IMAGES.cwInterior,
  },
  {
    id: 'cw-trailer',
    name: { en: 'Trailer Wash', sw: 'Kuosha Trela' },
    description: { en: 'Heavy-duty exterior wash for trailers and commercial rigs.', sw: 'Kuosha kwa nguvu kwa trela na magari ya mizigo.' },
    price: 1800,
    image: IMAGES.cwTrailer,
  },
  {
    id: 'cw-carpets',
    name: { en: 'Carpets – Special Vacuum Cleaning', sw: 'Mazulia – Usafi wa Vacuum' },
    description: { en: 'Deep vacuum extraction to remove coastal sand and dust from carpets and mats.', sw: 'Kuvuta mchanga wa pwani na vumbi kutoka mazulia ya gari.' },
    price: 500,
    image: IMAGES.cwCarpets,
  },
  {
    id: 'cw-underwash',
    name: { en: 'Under Wash', sw: 'Kuosha Chini ya Gari' },
    description: { en: 'High-pressure chassis rinse to remove coastal salt and mud.', sw: 'Kuosha chini ya gari kuondoa chumvi ya bahari na matope.' },
    price: 100,
    image: IMAGES.cwUnderwash,
  },
  {
    id: 'cw-polish',
    name: { en: 'Polish – Our Polish', sw: 'Kung’arisha Mwili (Polish Yetu)' },
    description: { en: 'Protective exterior wax polish using our house finishing formula.', sw: 'Kung’arisha rangi ya gari kwa polish yetu maalum.' },
    price: 200,
    image: IMAGES.cwPolish,
  },
];

export const DEFAULT_EVENTS: EventItem[] = [
  {
    id: 'ev-trivia-dec-2026',
    title: 'TRIVIA NIGHT',
    date: '2026-12-10',
    time: '8:00 PM – 11:00 PM',
    location: 'Diani Sparkles Rooftop & Lounge',
    description: {
      en: 'Bring your sharpest friends for general knowledge, coastal music rounds, prizes and cold drinks. Free on-site parking available all evening.',
      sw: 'Leta marafiki zako kwa maswali ya maarifa, mizunguko ya muziki wa pwani, zawadi na vinywaji baridi. Maegesho ya bure usiku kucha.',
    },
    image: 'https://jshjorw0owgswgb2.public.blob.vercel-storage.com/media/1796320455120-471a6e244ec6-thumb-U3byimErIPpY5XxUkgCs8kp50H4d9S.webp',
    isPast: true,
  },
  {
    id: 'ev-dj-clash-nov-2026',
    title: 'DJ CLASH COMPETITION',
    date: '2026-11-21',
    time: '7:00 PM – Late',
    location: 'Main Deck, Mvindeni',
    description: {
      en: 'Local Diani and Kwale selectors went deck-to-deck with Afrobeats, Bongo, Amapiano and coastal throwbacks.',
      sw: 'Ma-DJ wa Diani na Kwale walishindana kwa Afrobeats, Bongo, Amapiano na vibao vya pwani.',
    },
    image: 'https://jshjorw0owgswgb2.public.blob.vercel-storage.com/media/1796027145402-e03b6164e624-thumb-VgXVMt7fUwC2G2CiVIB3p4Jtc1nuZf.webp',
    isPast: true,
  },
  {
    id: 'ev-open-mic-nov-2026',
    title: 'OPEN MIC EVENT',
    date: '2026-11-14',
    time: '6:30 PM – 10:00 PM',
    location: 'Diani Sparkles Rooftop',
    description: {
      en: 'Acoustic sets, poetry, storytelling and live coastal vocals under the lantern lights of our rooftop deck.',
      sw: 'Muziki wa acoustic, mashairi, hadithi na uimbaji mubashara chini ya taa za baa yetu ya juujuu.',
    },
    image: 'https://jshjorw0owgswgb2.public.blob.vercel-storage.com/media/1796027396185-7f929234e329-thumb-4E5AStyJaUyRPBKTUE6F7O4Ts9cOf4.webp',
    isPast: true,
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'gal-1',
    category: 'rooftop',
    image: IMAGES.hero,
    caption: {
      en: 'Morning sunrise and breezy dining on the rooftop deck',
      sw: 'Alfajiri na upepo mwanana kwenye baa ya juujuu',
    },
    alt: 'Open-air rooftop restaurant overlooking palm trees at sunrise in Diani Beach',
  },
  {
    id: 'gal-2',
    category: 'food',
    image: IMAGES.seafood,
    caption: {
      en: 'Indian Ocean seafood platter with prawns, calamari, pweza and Samaki wa Kupaka',
      sw: 'Sahani ya vyakula vya baharini na kamba, calamari, pweza na Samaki wa Kupaka',
    },
    alt: 'Fresh grilled seafood platter with lime and kachumbari on a wooden table',
  },
  {
    id: 'gal-3',
    category: 'food',
    image: IMAGES.breakfast,
    caption: {
      en: 'Full Swahili breakfast with warm mahamri, mbaazi and spiced chai',
      sw: 'Kifungua kinywa cha Kiswahili na mahamri, mbaazi na chai ya masala',
    },
    alt: 'Traditional Swahili breakfast spread overlooking coastal horizon',
  },
  {
    id: 'gal-4',
    category: 'drinks',
    image: IMAGES.cocktails,
    caption: {
      en: 'Sunset Blue Lagoon and classic honey-lime Dawa at the rooftop bar',
      sw: 'Blue Lagoon na Dawa ya asali wakati wa machweo juu ya paa',
    },
    alt: 'Turquoise Blue Lagoon and honey Dawa cocktails at sunset',
  },
  {
    id: 'gal-5',
    category: 'rooms',
    image: 'https://jshjorw0owgswgb2.public.blob.vercel-storage.com/media/1796033749713-ce695aec7409-thumb-zVWAqnFSrGZdvQUwAF1mNYZt4JEyMl.webp',
    caption: {
      en: 'Ocean Breeze room with crisp linen and private sunrise balcony',
      sw: 'Chumba cha Ocean Breeze chenye balcony binafsi ya alfajiri',
    },
    alt: 'Coastal hotel bedroom opening onto a wooden balcony with sunrise sky',
  },
  {
    id: 'gal-6',
    category: 'catering',
    image: IMAGES.catering,
    caption: {
      en: 'Diani Sparkles beach wedding and private event catering buffet',
      sw: 'Huduma ya buffet ya harusi za ufukweni na hafla binafsi',
    },
    alt: 'White draped canopy catering buffet near Diani Beach at golden hour',
  },
  {
    id: 'gal-7',
    category: 'food',
    image: IMAGES.grill,
    caption: {
      en: 'Flame-grilled pork ribs & smoky Kenyan nyama choma board',
      sw: 'Mbavu za kuchoma na nyama choma yenye ladha ya moshi',
    },
    alt: 'Grilled pork ribs and nyama choma with kachumbari and lime',
  },
  {
    id: 'gal-8',
    category: 'food',
    image: IMAGES.pizza,
    caption: {
      en: 'Wood-fired artisan chicken pizza straight from the oven',
      sw: 'Pizza moto ya kuku iliyookwa kwa ustadi',
    },
    alt: 'Freshly baked chicken pizza on wooden paddle',
  },
  {
    id: 'gal-9',
    category: 'food',
    image: IMAGES.biriyani,
    caption: {
      en: 'Fragrant Swahili chicken biriyani and spiced pilau with kachumbari',
      sw: 'Biriyani ya kuku na pilau ya Kiswahili na kachumbari',
    },
    alt: 'Swahili chicken biriyani and spiced pilau plates',
  },
  {
    id: 'gal-10',
    category: 'drinks',
    image: IMAGES.coffee,
    caption: {
      en: 'Morning cappuccino, masala chai and warm Swahili mahamri',
      sw: 'Cappuccino, chai ya masala na mahamri moto za asubuhi',
    },
    alt: 'Cappuccino latte art, masala chai and mahamri pastry',
  },
  {
    id: 'gal-11',
    category: 'events',
    image: 'https://jshjorw0owgswgb2.public.blob.vercel-storage.com/media/1796027396185-7f929234e329-thumb-4E5AStyJaUyRPBKTUE6F7O4Ts9cOf4.webp',
    caption: {
      en: 'Live acoustic music and rooftop evening gatherings under string lights',
      sw: 'Muziki mubashara wa acoustic na mikusanyiko ya jioni juu ya paa',
    },
    alt: 'Evening live music night on a coastal rooftop under twilight sky',
  },
  {
    id: 'gal-12',
    category: 'car-wash',
    image: IMAGES.carWash,
    caption: {
      en: 'On-site SUV detailing and foam wash while you dine or unwind',
      sw: 'Usafi wa kina wa gari lako unapoendelea kufurahia huduma zetu',
    },
    alt: 'Dark blue SUV being foam washed at tropical coastal car wash bay',
  },
];
