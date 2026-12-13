export type Language = 'fr' | 'ar' | 'en';

export type ListingCategory = 'supplier' | 'lab' | 'repair' | 'waste' | 'furniture' | 'formation';

export type AdPlacement = 'hero_banner' | 'directory_top' | 'featured_chair';

export interface DentalChair {
  modelName: string;
  brand: string;
  priceDzd: string;
  imageUrl: string;
  warranty: string;
  origin: string;
}

export interface DirectoryListing {
  id: string;
  category: ListingCategory;
  name: string;
  wilayaCode: string;
  wilayaName: string;
  commune?: string;
  address: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  coordinates?: string;
  descriptionFr: string;
  descriptionAr?: string;
  descriptionEn?: string;
  productsFr?: string[];
  productsAr?: string[];
  productsEn?: string[];
  hasDentalChairs: boolean;
  chairs?: DentalChair[];
  certifications?: string;
  serviceWilayas?: string[];
  verified: boolean;
  featured: boolean;
  status: 'published' | 'draft' | 'archived';
  viewsCount: number;
  contactClicksCount: number;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  isSeedPreview?: boolean;
}

export interface AdCampaign {
  id: string;
  titleFr: string;
  titleAr?: string;
  titleEn?: string;
  subtitleFr?: string;
  subtitleAr?: string;
  subtitleEn?: string;
  advertiserName: string;
  placement: AdPlacement;
  targetCategory: 'all' | ListingCategory;
  targetWilaya: string;
  imageUrl?: string;
  ctaLabelFr?: string;
  ctaLabelAr?: string;
  ctaLabelEn?: string;
  ctaUrl?: string;
  linkedListingId?: string;
  active: boolean;
  priority: number;
  impressions: number;
  clicks: number;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  isSeedPreview?: boolean;
}

export interface AnalyticsEventRecord {
  id: string;
  eventType:
    | 'directory_view'
    | 'ad_impression'
    | 'ad_click'
    | 'listing_view'
    | 'contact_reveal'
    | 'search_filter';
  targetId: string;
  category: 'all' | ListingCategory;
  wilayaCode: string;
  language: Language;
  createdAt?: unknown;
}

export interface PartnerSubmission {
  id: string;
  businessName: string;
  category: ListingCategory;
  wilayaCode: string;
  address: string;
  phone: string;
  email?: string;
  productsSummary: string;
  hasDentalChairs: boolean;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: unknown;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName?: string;
  role: 'super_admin' | 'admin';
  createdAt?: unknown;
}

export interface SiteAdSettings {
  adsEnabled: boolean;
  showHeroAd: boolean;
  showDirectoryAd: boolean;
  updatedBy?: string;
  updatedAt?: unknown;
}
