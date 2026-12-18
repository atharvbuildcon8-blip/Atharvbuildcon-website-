export type ProjectStatus = 'Upcoming' | 'Ongoing' | 'Completed';

export type ConfigurationOption = '2 BHK' | '3 BHK' | '4 BHK' | '1 & 2 BHK' | 'Other';

export type EnquiryType = 'Enquiry' | 'Site Visit' | 'Callback';

export type EnquiryStatus = 'New' | 'Contacted' | 'Scheduled' | 'Closed';

export interface ProjectRecord {
  id: string;
  title: string;
  location: string;
  status: ProjectStatus;
  configurations: string[];
  availableApartments: string;
  highlights: string;
  imageUrl: string;
  secondaryImageUrl?: string;
  amenities?: string[];
  featured: boolean;
  sortOrder: number;
  isSeedDefault?: boolean;
}

export interface EnquiryRecord {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  projectName: string;
  configuration: ConfigurationOption;
  enquiryType: EnquiryType;
  preferredDate?: string;
  preferredTime?: string;
  message?: string;
  status: EnquiryStatus;
  ownerUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CompanySettings {
  companyName: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  instagramUrl: string;
  linkedinUrl: string;
  facebookUrl: string;
}

export interface SavedLayoutRecord {
  id: string;
  ownerUid: string;
  title: string;
  category: '2 BHK' | '3 BHK' | '4 BHK' | 'Custom';
  svgContent: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ResidenceCategory {
  id: '2bhk' | '3bhk' | '4bhk';
  configKey: '2 BHK' | '3 BHK' | '4 BHK';
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  highlights: string[];
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Towers' | 'Interiors' | 'Amenities' | 'Completed';
  subtitle: string;
  imageUrl: string;
}

/**
 * Synchronized validation constants matching firebase-blueprint.json & firestore.rules
 */
export const BLUEPRINT_LIMITS = {
  PROJECT_TITLE_MIN: 2,
  PROJECT_TITLE_MAX: 120,
  LOCATION_MIN: 2,
  LOCATION_MAX: 160,
  AVAILABLE_MAX: 160,
  HIGHLIGHTS_MAX: 500,
  URL_MAX: 500,
  CONFIGURATIONS_MAX: 10,
  AMENITIES_MAX: 12,
  CUSTOMER_NAME_MIN: 2,
  CUSTOMER_NAME_MAX: 100,
  PHONE_MIN: 7,
  PHONE_MAX: 20,
  EMAIL_MIN: 5,
  EMAIL_MAX: 160,
  MESSAGE_MAX: 1000,
  SVG_MAX: 200000,
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  PHONE_REGEX: /^[0-9+()\-\s]{7,20}$/,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
} as const;
