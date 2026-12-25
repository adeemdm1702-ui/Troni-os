export type Language = 'en' | 'fr' | 'ar';
export type DataMode = 'demo' | 'production';
export type RegionType = 'domestic' | 'international';
export type PackageCategory = 'package' | 'special_offer' | 'domestic' | 'honeymoon' | 'family';
export type BookingStatus = 'pending' | 'contacted' | 'confirmed' | 'cancelled';
export type RequestStatus = 'pending' | 'quoted' | 'confirmed' | 'cancelled';
export type MessageStatus = 'new' | 'read' | 'replied';
export type TravelType =
  | 'leisure'
  | 'family'
  | 'honeymoon'
  | 'business'
  | 'domestic'
  | 'umrah_inquiry';
export type CabinClass = 'economy' | 'business' | 'first';
export type StarPreference = '3_star' | '4_star' | '5_star' | 'luxury_resort';
export type MessageTopic = 'general' | 'visa' | 'group' | 'partnership';

export const LIMITS = {
  SLUG_MAX: 80,
  NAME_MAX: 100,
  TITLE_MAX: 120,
  COUNTRY_MAX: 80,
  SUMMARY_MAX: 400,
  PACKAGE_SUMMARY_MAX: 360,
  DURATION_MAX: 60,
  EMAIL_MAX: 120,
  PHONE_MAX: 30,
  NOTES_MAX: 800,
  SUBJECT_MAX: 140,
  MESSAGE_MAX: 1200,
  ANNOUNCEMENT_MAX: 200,
  MAX_LIST_ITEMS: 6,
  MAX_PRICE: 100000000,
  MAX_TRAVELERS: 20,
  MAX_PASSENGERS: 15,
  MAX_ROOMS: 10,
} as const;

export const PATTERNS = {
  SLUG: /^[a-z0-9-]+$/,
  EMAIL: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
  REF_CODE: /^[A-Z0-9-]+$/,
} as const;

export const AGENCY_CONTACT = {
  primaryPhoneDisplay: '0672 11 65 62',
  secondaryPhoneDisplay: '0665 01 76 44',
  primaryPhoneTel: '+213672116562',
  secondaryPhoneTel: '+213665017644',
  whatsappPrimary: '213672116562',
  whatsappSecondary: '213665017644',
  logoPath: '/assets/aistudio/1798216738933_8bd50219.jpg',
} as const;

export interface Destination {
  id: string;
  slug: string;
  nameEn: string;
  nameFr: string;
  nameAr: string;
  countryEn: string;
  countryFr: string;
  countryAr: string;
  region: RegionType;
  summaryEn: string;
  summaryFr: string;
  summaryAr: string;
  durationEn: string;
  durationFr: string;
  durationAr: string;
  priceDzd: number;
  imageUrl: string;
  visualKey: string;
  highlightsEn: string[];
  highlightsFr: string[];
  highlightsAr: string[];
  dataMode: DataMode;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TravelPackage {
  id: string;
  titleEn: string;
  titleFr: string;
  titleAr: string;
  category: PackageCategory;
  destinationName: string;
  durationLabel: string;
  summaryEn: string;
  summaryFr: string;
  summaryAr: string;
  inclusionsEn: string[];
  inclusionsFr: string[];
  inclusionsAr: string[];
  priceDzd: number;
  originalPriceDzd: number;
  isSpecialOffer: boolean;
  dataMode: DataMode;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookingRequest {
  id: string;
  referenceCode: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  travelers: number;
  travelType: TravelType;
  fullName: string;
  phone: string;
  email: string;
  notes: string;
  status: BookingStatus;
  dataMode: DataMode;
  language: Language;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FlightRequest {
  id: string;
  referenceCode: string;
  tripType: 'round_trip' | 'one_way';
  origin: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  passengers: number;
  cabinClass: CabinClass;
  fullName: string;
  phone: string;
  email: string;
  status: RequestStatus;
  dataMode: DataMode;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface HotelRequest {
  id: string;
  referenceCode: string;
  city: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: number;
  starPreference: StarPreference;
  fullName: string;
  phone: string;
  email: string;
  status: RequestStatus;
  dataMode: DataMode;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CustomerMessage {
  id: string;
  topic: MessageTopic;
  fullName: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  dataMode: DataMode;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteSettings {
  heroHeadlineEn: string;
  heroHeadlineFr: string;
  heroHeadlineAr: string;
  heroSubtitleEn: string;
  heroSubtitleFr: string;
  heroSubtitleAr: string;
  announcementEn: string;
  announcementFr: string;
  announcementAr: string;
  primaryPhone: string;
  secondaryPhone: string;
  whatsappPrimary: string;
  whatsappSecondary: string;
  demoModeActive: boolean;
  defaultInquiryMode: DataMode;
  updatedAt?: unknown;
}

export function formatDzd(value: number, lang: Language): string {
  const formatted = new Intl.NumberFormat(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-US', {
    maximumFractionDigits: 0,
  }).format(value);
  if (lang === 'ar') return `${formatted} دج`;
  return `${formatted} DZD`;
}

export function sanitizeString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

export function clampNumber(val: number, min: number, max: number): number {
  if (Number.isNaN(val)) return min;
  return Math.min(max, Math.max(min, Math.round(val)));
}
