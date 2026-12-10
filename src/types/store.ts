export type Language = 'ar' | 'en';

export type CategoryId = string; // 'all' | 'electronics' | 'home' | custom branch IDs

export type SortOption = 'popular' | 'price-asc' | 'price-desc';

export interface CategoryDefinition {
  id: string;
  nameAr: string;
  nameEn: string;
  iconKey?: 'electronics' | 'home' | 'custom';
}

export interface ProductReview {
  id: string;
  authorAr: string;
  authorEn: string;
  cityAr: string;
  cityEn: string;
  rating: number;
  commentAr: string;
  commentEn: string;
  dateAr: string;
  dateEn: string;
}

export interface Product {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  fullDetailsAr?: string;
  fullDetailsEn?: string;
  category: string;
  categoryCustomAr?: string;
  categoryCustomEn?: string;
  price: number;
  oldPrice?: number;
  discountPercent?: number;
  rating: number;
  popularityScore?: number;
  stockNoteAr: string;
  stockNoteEn: string;
  fastDelivery: boolean;
  isSpecialOffer?: boolean;
  image: string;
  extraImages?: string[];
  reviews?: ProductReview[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Governorate {
  id: string;
  nameAr: string;
  nameEn: string;
  deliveryFee: number;
}

export interface HeroSlide {
  id: string;
  badgeAr: string;
  badgeEn: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  ctaAr: string;
  ctaEn: string;
  targetCategory: CategoryId;
  image: string;
}

export interface SheetSyncState {
  csvUrl: string;
  lastSyncedAt: string | null;
  status: 'idle' | 'syncing' | 'success' | 'error';
  errorMessage?: string;
  source: 'default' | 'sheets' | 'custom';
}
