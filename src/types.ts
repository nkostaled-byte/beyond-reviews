export type CategoryId =
  | 'all'
  | 'restaurants'
  | 'shopping'
  | 'home-services'
  | 'automotive'
  | 'financial-services'
  | 'technology'
  | 'travel'
  | 'health-wellness';

export type Province =
  | 'All Provinces'
  | 'Gauteng'
  | 'Western Cape'
  | 'KwaZulu-Natal'
  | 'Eastern Cape'
  | 'Free State';

export interface CategoryInfo {
  id: Exclude<CategoryId, 'all'>;
  name: string;
  description: string;
}

export interface BusinessReply {
  authorName: string;
  authorRole: string;
  dateLabel: string;
  message: string;
}

export interface Review {
  id: string;
  slug: string;
  businessId: string;
  businessSlug: string;
  businessName: string;
  businessCity: string;
  reviewerName: string;
  reviewerCity: string;
  reviewerReviewCount: number;
  reviewerMemberSince: string;
  rating: number;
  title: string;
  body: string;
  fullContent: string[];
  reviewDate: string;
  publishedAtIso: string;
  experienceDate: string;
  helpfulCount: number;
  isUserSubmitted?: boolean;
  businessReply?: BusinessReply;
}

export interface Business {
  id: string;
  slug: string;
  name: string;
  monogram: string;
  monogramBg: string;
  monogramText: string;
  categoryId: Exclude<CategoryId, 'all'>;
  categoryName: string;
  profileStatus: 'claimed-demo' | 'unclaimed-demo';
  services: string[];
  city: string;
  province: Exclude<Province, 'All Provinces'>;
  provinceCode: string;
  address: string;
  contactPhone: string;
  contactEmail: string;
  operatingHours: string;
  establishedYear: number;
  domain: string;
  summary: string;
  aboutLong: string;
  typicalSpendZar: string;
  responseNote: string;
  baseRating: number;
  baseReviewCount: number;
  baseDistribution: Record<1 | 2 | 3 | 4 | 5, number>;
  isDemo: true;
}

export type InfoModalTopic =
  | 'about'
  | 'how-reviews-work'
  | 'contact'
  | 'privacy'
  | 'terms';
