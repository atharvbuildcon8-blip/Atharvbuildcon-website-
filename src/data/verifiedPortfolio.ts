import type {
  CompanySettings,
  GalleryItem,
  ProjectRecord,
  ResidenceCategory,
} from '../types/realestate';

export const BRAND_LOGO_URL =
  '/assets/aistudio/A9A2A178-367A-4754-A122-D403E6F8818B_fa3a777b.jpeg';

export const HERO_TOWER_IMAGE_URL =
  '/src/assets/images/hero_luxury_tower_1797600876306.jpg';

export const LEGACY_DETAIL_IMAGE_URL =
  '/src/assets/images/legacy_architecture_detail_1797600879848.jpg';

export const DEFAULT_COMPANY_SETTINGS: CompanySettings = {
  companyName: 'Atharv Buildcon Group',
  email: 'atharvbuildcon8@gmail.com',
  phone: '+91 96870 09288',
  whatsapp: '919687009288',
  address: 'Atlantis, Indrayaninagar, Pradhikaran, Pune, Maharashtra, India',
  instagramUrl: '',
  linkedinUrl: '',
  facebookUrl: '',
};

export const VERIFIED_PROJECTS: ProjectRecord[] = [
  {
    id: 'atlantis-pradhikaran',
    title: 'Atlantis',
    location: 'Indrayaninagar, Pradhikaran, Pune',
    status: 'Ongoing',
    configurations: ['3 BHK Villaments', '4 BHK Villaments'],
    availableApartments: '3 BHK with 2 Parkings · 4 BHK with 3 Parkings',
    highlights:
      'Paradise of Pradhikaran. Signature 3 & 4 BHK villaments featuring multi-level retail podium, landscaped palms, and poolside leisure.',
    imageUrl: '/assets/aistudio/IMG_2734_7ad7ce97.jpeg',
    secondaryImageUrl: '/assets/aistudio/IMG_2735_4be7192e.jpeg',
    amenities: [
      'Swimming Pool Deck',
      '2 Car Parkings (3 BHK)',
      '3 Car Parkings (4 BHK)',
      'Podium Retail Convenience',
      'Landscaped Palm Avenue',
    ],
    featured: true,
    sortOrder: 1,
    isSeedDefault: true,
  },
  {
    id: 'vivesta-pune',
    title: 'Vivesta',
    location: 'Pune, Maharashtra',
    status: 'Ongoing',
    configurations: ['2 BHK Residences', '3 BHK Residences'],
    availableApartments: 'Contemporary 2 & 3 BHK Homes',
    highlights:
      'Impressive in every value. Thoughtfully proportioned residences crowned with a landscaped rooftop terrace, shaded pergola lounge, and play court.',
    imageUrl: '/assets/aistudio/IMG_3207_cf834e59.jpeg',
    secondaryImageUrl: '/assets/aistudio/IMG_3208_525bfc74.jpeg',
    amenities: [
      'Landscaped Rooftop Terrace',
      'Shaded Pergola Lounge',
      "Children's Play Area",
      'Open-Air Seating Deck',
      'Senior Citizen Sit-Out',
    ],
    featured: true,
    sortOrder: 2,
    isSeedDefault: true,
  },
  {
    id: 'vision-eternity-hinjewadi',
    title: 'Vision Eternity',
    location: 'Hinjewadi, Pune',
    status: 'Completed',
    configurations: ['1 & 2 BHK Stylish Homes'],
    availableApartments: 'Partially Ready To Move · Completion Dec 2023',
    highlights:
      'Luxury crafted for the entire family to revel in. Modern architectural elevation with gated security and seamless access to Hinjewadi.',
    imageUrl: '/assets/aistudio/IMG_2732_fb4742ed.jpeg',
    secondaryImageUrl: '/assets/aistudio/IMG_2733_ffef14f8.webp',
    amenities: [
      'Grand Entrance Gatehouse',
      'Landscaped Perimeter Lawn',
      'Gated 24/7 Security',
      'Contemporary Tower Elevation',
    ],
    featured: true,
    sortOrder: 3,
    isSeedDefault: true,
  },
  {
    id: 'tulsi-vandan-pune',
    title: 'Tulsi Vandan',
    location: 'Pune, Maharashtra',
    status: 'Completed',
    configurations: ['Residential Apartments'],
    availableApartments: 'Delivered Residential Community',
    highlights:
      'A delivered neighborhood residence embodying Atharv Buildcon Group’s commitment to durable construction, natural light, and serene tree-lined living.',
    imageUrl: '/assets/aistudio/IMG_2731_4bf3d24e.jpeg',
    amenities: [
      'Gated Compound Entrance',
      'Mature Tree-Lined Frontage',
      'Covered Stilt Parking',
    ],
    featured: false,
    sortOrder: 4,
    isSeedDefault: true,
  },
];

export const RESIDENCE_CATEGORIES: ResidenceCategory[] = [
  {
    id: '2bhk',
    configKey: '2 BHK',
    title: '2 BHK – Modern Living',
    subtitle: 'Smartly Proportioned Urban Sanctuaries',
    description:
      'Designed for cross-ventilation, daylight flow, and functional elegance—pairing generous living-dining bays with private sit-out balconies.',
    imageUrl: '/src/assets/images/interior_2bhk_modern_1797600878832.jpg',
    highlights: [
      'Open-plan living and dining geometry',
      'Attached sit-out terrace with sliding glass',
      'Dedicated utility zone & ergonomic kitchen',
    ],
  },
  {
    id: '3bhk',
    configKey: '3 BHK',
    title: '3 BHK – Spacious Family Homes',
    subtitle: 'Expansive Comfort for Multi-Generational Living',
    description:
      'Generous corner suites, wide entertainment decks, and acoustic privacy crafted for growing families seeking enduring comfort in Pune.',
    imageUrl: '/src/assets/images/interior_3bhk_family_1797600877614.jpg',
    highlights: [
      'Expansive family lounge opening to deck',
      'Three well-separated private bedrooms',
      'Dedicated twin-car parking in select projects',
    ],
  },
  {
    id: '4bhk',
    configKey: '4 BHK',
    title: '4 BHK – Elevated Luxury Living',
    subtitle: 'Signature Villaments & Sky-Deck Residences',
    description:
      'Expansive living lounges, private entertaining terraces, and bespoke finishes exemplified by our 4 BHK Villaments at Atlantis, Pradhikaran.',
    imageUrl: '/src/assets/images/interior_4bhk_luxury_1797600879216.jpg',
    highlights: [
      'Expansive living room with panoramic glazing',
      'Private master suite wing & walk-in dressing',
      'Up to 3 reserved car parkings at Atlantis',
    ],
  },
];

export const VERIFIED_AMENITIES = [
  {
    index: '01',
    title: 'Swimming Pools & Sun Deck',
    project: 'Atlantis',
    description:
      'Resort-inspired poolside leisure oasis and kids splash deck crafted for morning laps and weekend relaxation.',
  },
  {
    index: '02',
    title: 'Fully Equipped Gymnasium',
    project: 'Atlantis & Vivesta',
    description:
      'Dedicated indoor fitness studio outfitted with modern cardio and strength training zones.',
  },
  {
    index: '03',
    title: 'Landscaped Open Garden',
    project: 'Vivesta & Atlantis',
    description:
      'Lush open-air landscaped lawns, palm-lined walkways, and serene green courts for every generation.',
  },
  {
    index: '04',
    title: 'Shaded Pergola & Rooftop Terrace',
    project: 'Vivesta',
    description:
      'Timber-louvered rooftop lounge deck with ambient lantern lighting, cushioned seating, and skyline views.',
  },
  {
    index: '05',
    title: 'Clubhouse & Indoor Games',
    project: 'Atlantis & Vivesta',
    description:
      'Multi-purpose community clubhouse and indoor recreation lounge designed for family gatherings.',
  },
  {
    index: '06',
    title: "Children's Play Area",
    project: 'Vivesta',
    description:
      'Dedicated cushioned outdoor play zone enclosed within landscaped safety perimeters.',
  },
  {
    index: '07',
    title: 'Yoga & Meditation Deck',
    project: 'Vivesta',
    description:
      'Quiet open-air wellness pavilion surrounded by greenery for morning mindfulness and stretching.',
  },
  {
    index: '08',
    title: 'Senior Citizen Sit-Out & Jogging Track',
    project: 'Vivesta & Atlantis',
    description:
      'Dedicated paved walking loop and shaded seating alcoves thoughtfully planned for daily comfort.',
  },
  {
    index: '09',
    title: 'Multi-Car Podium Parking',
    project: 'Atlantis',
    description:
      'Generous vehicular allocation featuring 2 parkings for 3 BHK and 3 parkings for 4 BHK villaments.',
  },
  {
    index: '10',
    title: 'Gated Security & Podium Retail',
    project: 'Vision Eternity & Atlantis',
    description:
      'Architectural entrance gatehouses with controlled 24/7 access and integrated everyday retail convenience.',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-hero',
    title: 'Twilight Residential Tower',
    category: 'Towers',
    subtitle: 'Architectural Illumination & Landscaped Podium',
    imageUrl: HERO_TOWER_IMAGE_URL,
  },
  {
    id: 'gal-atlantis-tower',
    title: 'Atlantis — Front Elevation',
    category: 'Towers',
    subtitle: 'Indrayaninagar, Pradhikaran, Pune',
    imageUrl: '/assets/aistudio/IMG_2734_7ad7ce97.jpeg',
  },
  {
    id: 'gal-vivesta-ext',
    title: 'Vivesta — Architectural Perspectives',
    category: 'Towers',
    subtitle: 'Contemporary Facade & Rooftop Crown',
    imageUrl: '/assets/aistudio/IMG_3207_cf834e59.jpeg',
  },
  {
    id: 'gal-2bhk',
    title: '2 BHK Living & Dining Interior',
    category: 'Interiors',
    subtitle: 'Modern Living Category',
    imageUrl: '/src/assets/images/interior_2bhk_modern_1797600878832.jpg',
  },
  {
    id: 'gal-3bhk',
    title: '3 BHK Family Living & Terrace',
    category: 'Interiors',
    subtitle: 'Spacious Family Homes Category',
    imageUrl: '/src/assets/images/interior_3bhk_family_1797600877614.jpg',
  },
  {
    id: 'gal-4bhk',
    title: '4 BHK Villament Living Room',
    category: 'Interiors',
    subtitle: 'Elevated Luxury Living Category',
    imageUrl: '/src/assets/images/interior_4bhk_luxury_1797600879216.jpg',
  },
  {
    id: 'gal-vivesta-amenities',
    title: 'Vivesta — Rooftop Pergola & Play Deck',
    category: 'Amenities',
    subtitle: 'Verified Project Lifestyle Amenities',
    imageUrl: '/assets/aistudio/IMG_3208_525bfc74.jpeg',
  },
  {
    id: 'gal-atlantis-pool',
    title: 'Atlantis — Poolside Lifestyle',
    category: 'Amenities',
    subtitle: 'Paradise of Pradhikaran',
    imageUrl: '/assets/aistudio/IMG_2735_4be7192e.jpeg',
  },
  {
    id: 'gal-sky-lounge',
    title: 'Golden Hour Sky Lounge Pergola',
    category: 'Amenities',
    subtitle: 'Architectural Timber & Stone Craft',
    imageUrl: LEGACY_DETAIL_IMAGE_URL,
  },
  {
    id: 'gal-vision-gate',
    title: 'Vision Eternity — Entrance Gatehouse',
    category: 'Completed',
    subtitle: 'Hinjewadi, Pune',
    imageUrl: '/assets/aistudio/IMG_2732_fb4742ed.jpeg',
  },
  {
    id: 'gal-vision-brochure',
    title: 'Vision Eternity — Tower Elevation',
    category: 'Completed',
    subtitle: '1 & 2 BHK Stylish Homes, Hinjewadi',
    imageUrl: '/assets/aistudio/IMG_2733_ffef14f8.webp',
  },
  {
    id: 'gal-tulsi-vandan',
    title: 'Tulsi Vandan — Delivered Residence',
    category: 'Completed',
    subtitle: 'Completed Residential Community, Pune',
    imageUrl: '/assets/aistudio/IMG_2731_4bf3d24e.jpeg',
  },
];

export const LAYER_TEMPLATES: Record<'2 BHK' | '3 BHK' | '4 BHK', string> = {
  '2 BHK': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560" width="800" height="560">
  <g id="Background">
    <rect x="0" y="0" width="800" height="560" fill="#FAF9F6" />
    <rect x="24" y="24" width="752" height="512" fill="none" stroke="#C8A258" stroke-width="1.5" />
  </g>
  <g id="Structural-Walls">
    <rect x="70" y="75" width="660" height="410" fill="#FFFFFF" stroke="#0B162B" stroke-width="6" />
    <line x1="330" y1="75" x2="330" y2="330" stroke="#0B162B" stroke-width="4" />
    <line x1="70" y1="270" x2="330" y2="270" stroke="#0B162B" stroke-width="4" />
    <line x1="515" y1="75" x2="515" y2="485" stroke="#0B162B" stroke-width="4" />
    <line x1="515" y1="285" x2="730" y2="285" stroke="#0B162B" stroke-width="4" />
  </g>
  <g id="Living-Zones">
    <rect x="334" y="79" width="177" height="402" fill="#F4F0E8" opacity="0.65" />
    <rect x="74" y="79" width="252" height="187" fill="#EAE6DC" opacity="0.55" />
  </g>
  <g id="Bedrooms-Suites">
    <rect x="519" y="79" width="207" height="202" fill="#E8EEF6" opacity="0.65" />
    <rect x="519" y="289" width="207" height="192" fill="#E8EEF6" opacity="0.65" />
  </g>
  <g id="Balcony-Deck">
    <rect x="330" y="485" width="185" height="36" fill="#DEC284" fill-opacity="0.3" stroke="#C8A258" stroke-width="2" />
  </g>
  <g id="Furniture-Plan">
    <rect x="355" y="190" width="90" height="44" rx="4" fill="#C8A258" fill-opacity="0.25" stroke="#0B162B" stroke-width="1.5" />
    <rect x="360" y="340" width="120" height="58" rx="4" fill="#C8A258" fill-opacity="0.2" stroke="#0B162B" stroke-width="1.5" />
    <rect x="560" y="110" width="110" height="84" rx="4" fill="#0B162B" fill-opacity="0.1" stroke="#0B162B" stroke-width="1.5" />
    <rect x="560" y="330" width="110" height="84" rx="4" fill="#0B162B" fill-opacity="0.1" stroke="#0B162B" stroke-width="1.5" />
  </g>
  <g id="Labels-Copy">
    <text x="48" y="54" font-family="Georgia, serif" font-size="22" font-weight="600" fill="#0B162B">ATHARV BUILDCON — 2 BHK MODERN LIVING</text>
    <text x="422" y="155" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" fill="#0B162B">LIVING &amp; DINING</text>
    <text x="200" y="175" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" fill="#0B162B">KITCHEN &amp; UTILITY</text>
    <text x="200" y="375" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" fill="#0B162B">FOYER &amp; ENTRY</text>
    <text x="622" y="232" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" fill="#0B162B">MASTER SUITE</text>
    <text x="622" y="445" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" fill="#0B162B">GUEST BEDROOM</text>
    <text x="422" y="508" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="600" fill="#0B162B">SIT-OUT BALCONY</text>
  </g>
</svg>`,
  '3 BHK': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560" width="800" height="560">
  <g id="Background">
    <rect x="0" y="0" width="800" height="560" fill="#FAF9F6" />
    <rect x="24" y="24" width="752" height="512" fill="none" stroke="#C8A258" stroke-width="1.5" />
  </g>
  <g id="Structural-Walls">
    <rect x="64" y="74" width="672" height="410" fill="#FFFFFF" stroke="#0B162B" stroke-width="6" />
    <line x1="270" y1="74" x2="270" y2="484" stroke="#0B162B" stroke-width="4" />
    <line x1="64" y1="275" x2="270" y2="275" stroke="#0B162B" stroke-width="4" />
    <line x1="510" y1="74" x2="510" y2="484" stroke="#0B162B" stroke-width="4" />
    <line x1="510" y1="230" x2="736" y2="230" stroke="#0B162B" stroke-width="4" />
    <line x1="510" y1="360" x2="736" y2="360" stroke="#0B162B" stroke-width="4" />
  </g>
  <g id="Living-Zones">
    <rect x="274" y="78" width="232" height="402" fill="#F4F0E8" opacity="0.7" />
    <rect x="68" y="78" width="198" height="193" fill="#EAE6DC" opacity="0.6" />
  </g>
  <g id="Bedrooms-Suites">
    <rect x="68" y="279" width="198" height="201" fill="#E8EEF6" opacity="0.65" />
    <rect x="514" y="78" width="218" height="148" fill="#E8EEF6" opacity="0.65" />
    <rect x="514" y="234" width="218" height="122" fill="#E8EEF6" opacity="0.65" />
    <rect x="514" y="364" width="218" height="116" fill="#F1EDE5" opacity="0.8" />
  </g>
  <g id="Balcony-Deck">
    <rect x="270" y="484" width="240" height="38" fill="#DEC284" fill-opacity="0.32" stroke="#C8A258" stroke-width="2" />
  </g>
  <g id="Furniture-Plan">
    <rect x="305" y="130" width="165" height="64" rx="4" fill="#C8A258" fill-opacity="0.25" stroke="#0B162B" stroke-width="1.5" />
    <rect x="320" y="295" width="140" height="72" rx="4" fill="#C8A258" fill-opacity="0.2" stroke="#0B162B" stroke-width="1.5" />
    <rect x="110" y="325" width="110" height="84" rx="4" fill="#0B162B" fill-opacity="0.1" stroke="#0B162B" stroke-width="1.5" />
    <rect x="565" y="102" width="115" height="78" rx="4" fill="#0B162B" fill-opacity="0.1" stroke="#0B162B" stroke-width="1.5" />
  </g>
  <g id="Labels-Copy">
    <text x="48" y="54" font-family="Georgia, serif" font-size="22" font-weight="600" fill="#0B162B">ATHARV BUILDCON — 3 BHK FAMILY RESIDENCE</text>
    <text x="390" y="245" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" fill="#0B162B">GRAND LIVING &amp; DINING</text>
    <text x="167" y="175" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="600" fill="#0B162B">CHEF KITCHEN</text>
    <text x="167" y="445" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="600" fill="#0B162B">MASTER SUITE</text>
    <text x="623" y="205" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="600" fill="#0B162B">BEDROOM 02</text>
    <text x="623" y="302" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="600" fill="#0B162B">BEDROOM 03</text>
    <text x="623" y="425" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="600" fill="#0B162B">DRESSING &amp; BATH</text>
    <text x="390" y="508" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="600" fill="#0B162B">LANDSCAPED FAMILY DECK</text>
  </g>
</svg>`,
  '4 BHK': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560" width="800" height="560">
  <g id="Background">
    <rect x="0" y="0" width="800" height="560" fill="#0B162B" />
    <rect x="20" y="20" width="760" height="520" fill="none" stroke="#C8A258" stroke-width="1.5" />
  </g>
  <g id="Structural-Walls">
    <rect x="60" y="72" width="680" height="412" fill="#FAF9F6" stroke="#C8A258" stroke-width="5" />
    <line x1="255" y1="72" x2="255" y2="484" stroke="#0B162B" stroke-width="4" />
    <line x1="60" y1="220" x2="255" y2="220" stroke="#0B162B" stroke-width="4" />
    <line x1="60" y1="355" x2="255" y2="355" stroke="#0B162B" stroke-width="4" />
    <line x1="535" y1="72" x2="535" y2="484" stroke="#0B162B" stroke-width="4" />
    <line x1="535" y1="220" x2="740" y2="220" stroke="#0B162B" stroke-width="4" />
    <line x1="535" y1="355" x2="740" y2="355" stroke="#0B162B" stroke-width="4" />
  </g>
  <g id="Living-Zones">
    <rect x="259" y="76" width="272" height="404" fill="#F4EFE4" />
  </g>
  <g id="Bedrooms-Suites">
    <rect x="64" y="76" width="187" height="140" fill="#E8EEF6" />
    <rect x="64" y="224" width="187" height="127" fill="#E8EEF6" />
    <rect x="64" y="359" width="187" height="121" fill="#EAE6DC" />
    <rect x="539" y="76" width="197" height="140" fill="#E8EEF6" />
    <rect x="539" y="224" width="197" height="127" fill="#E8EEF6" />
    <rect x="539" y="359" width="197" height="121" fill="#E8EEF6" />
  </g>
  <g id="Balcony-Deck">
    <rect x="255" y="484" width="280" height="38" fill="#C8A258" fill-opacity="0.35" stroke="#C8A258" stroke-width="2" />
  </g>
  <g id="Furniture-Plan">
    <rect x="295" y="130" width="195" height="75" rx="4" fill="#C8A258" fill-opacity="0.3" stroke="#0B162B" stroke-width="1.5" />
    <rect x="315" y="285" width="155" height="82" rx="4" fill="#C8A258" fill-opacity="0.25" stroke="#0B162B" stroke-width="1.5" />
    <rect x="95" y="96" width="115" height="75" rx="4" fill="#0B162B" fill-opacity="0.1" stroke="#0B162B" stroke-width="1.5" />
    <rect x="575" y="96" width="115" height="75" rx="4" fill="#0B162B" fill-opacity="0.1" stroke="#0B162B" stroke-width="1.5" />
  </g>
  <g id="Labels-Copy">
    <text x="48" y="52" font-family="Georgia, serif" font-size="22" font-weight="600" fill="#DEC284">ATHARV BUILDCON — 4 BHK VILLAMENT RESIDENCE</text>
    <text x="395" y="245" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" fill="#0B162B">GRAND LIVING &amp; DINING</text>
    <text x="157" y="198" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="600" fill="#0B162B">MASTER SUITE 01</text>
    <text x="157" y="290" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="600" fill="#0B162B">SUITE 02</text>
    <text x="157" y="422" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="600" fill="#0B162B">GOURMET KITCHEN</text>
    <text x="637" y="198" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="600" fill="#0B162B">SUITE 03</text>
    <text x="637" y="290" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="600" fill="#0B162B">SUITE 04</text>
    <text x="637" y="422" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="600" fill="#0B162B">PRIVATE STUDY / LOUNGE</text>
    <text x="395" y="508" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="600" fill="#FAF9F6">PRIVATE SKY TERRACE DECK</text>
  </g>
</svg>`,
};
