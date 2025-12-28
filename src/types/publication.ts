export interface Publication {
  id: string;
  year: string;
  title: string;
  journal: string;
  type: PublicationType;
  link: string;
  badge: PublicationBadge;
  doi?: string;
  citations?: number;
  abstract?: string;
  authors?: string[];
  keywords?: string[];
  volume?: string;
  issue?: string;
  pages?: string;
  status?: PublicationStatus;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
   updatedBy?: string;
}

export type PublicationType = 
  | 'Journal Article'
  | 'Conference Paper'
  | 'Book Chapter'
  | 'Book'
  | 'Preprint'
  | 'Technical Report';

export type PublicationBadge = 
  | 'q1'
  | 'nature'
  | 'conference'
  | 'book'
  | 'preprint'
  | 'report';

export type PublicationStatus = 
  | 'published'
  | 'under-review'
  | 'accepted'
  | 'in-press'
  | 'preprint';

export interface PublicationFilter {
  year?: string;
  type?: PublicationType;
  badge?: PublicationBadge;
  status?: PublicationStatus;
  search?: string;
}

export interface PublicationFormData {
  year: string;
  title: string;
  journal: string;
  type: PublicationType;
  link: string;
  badge: PublicationBadge;
  doi?: string;
  citations?: number;
  abstract?: string;
  authors?: string[];
  keywords?: string[];
  volume?: string;
  issue?: string;
  pages?: string;
  status?: PublicationStatus;
   createdBy?: string;
   updatedBy?: string;
}

export interface PublicationStats {
  total: number;
  byYear: Record<string, number>;
  byType: Record<PublicationType, number>;
  byBadge: Record<PublicationBadge, number>;
  totalCitations: number;
  averageCitations: number;
}

export const PUBLICATION_TYPES: PublicationType[] = [
  'Journal Article',
  'Conference Paper',
  'Book Chapter',
  'Book',
  'Preprint',
  'Technical Report'
];

export const PUBLICATION_BADGES: PublicationBadge[] = [
  'q1',
  'nature',
  'conference',
  'book',
  'preprint',
  'report'
];

export const PUBLICATION_STATUSES: PublicationStatus[] = [
  'published',
  'under-review',
  'accepted',
  'in-press',
  'preprint'
];

export const getBadgeColor = (badge: PublicationBadge): string => {
  switch (badge) {
    case 'q1':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100';
    case 'nature':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100';
    case 'conference':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100';
    case 'book':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100';
    case 'preprint':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100';
    case 'report':
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100';
  }
};

export const getBadgeLabel = (badge: PublicationBadge): string => {
  switch (badge) {
    case 'q1':
      return 'Q1';
    case 'nature':
      return 'Nature';
    case 'conference':
      return 'Conference';
    case 'book':
      return 'Book';
    case 'preprint':
      return 'Preprint';
    case 'report':
      return 'Report';
    default:
      return badge;
  }
}; 
