// src/types/index.ts

// User type
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'editor' | 'viewer';
  status: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminUser extends User {
  isAdmin: boolean;
  permissions?: string[];
}

// Collaborator type
export interface Collaborator {
  id: string;
  name: string;
  title?: string;
  affiliation?: string;
  institution?: string;
  role?: string;
  image?: string;
  profile?: string;
  email?: string;
  phone?: string;
  website?: string;
  bio?: string;
  researchInterests?: string[];
  collaborationAreas?: string[];
  publications?: string[];
  status?: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
}

// Institution type
export interface Institution {
  id: string;
  name: string;
  type?: 'university' | 'research_center' | 'hospital' | 'industry' | 'government';
  location: string;
  country?: string;
  website?: string;
  logo?: string;
  description?: string;
  establishedYear?: number;
  ranking?: string;
  departments?: string[];
  collaborations?: string[];
  status?: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
   createdBy?: string;
   updatedBy?: string;
}

// ResearchFocus type
export interface ResearchFocus {
  id: string;
  title: string;
  description: string;
  icon: string;
  projects?: string[];
  keyProjects?: string[];
  publications?: string[];
  collaborators?: string[];
  status?: 'active' | 'inactive';
  order?: number;
  createdAt?: string;
  updatedAt?: string;
   createdBy?: string;
   updatedBy?: string;
}

// Publication types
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