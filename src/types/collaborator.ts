export interface Collaborator {
  id: string;
  name: string;
  institution: string;
  department?: string;
  position?: string;
  email?: string;
  phone?: string;
  profile: string;
  website?: string;
  orcid?: string;
  googleScholar?: string;
  researchGate?: string;
  linkedin?: string;
  image?: string;
  bio?: string;
  expertise?: string[];
  projects?: string[];
  publications?: string[];
  startDate?: string;
  endDate?: string;
  status: CollaboratorStatus;
  createdAt?: string;
  updatedAt?: string;
}

export type CollaboratorStatus = 
  | 'active'
  | 'inactive'
  | 'former'
  | 'visiting';

export type CollaboratorRole = 
  | 'Principal Investigator'
  | 'Co-Investigator'
  | 'Research Associate'
  | 'PhD Student'
  | 'Masters Student'
  | 'Research Assistant'
  | 'Industry Partner'
  | 'Academic Partner'
  | 'International Collaborator';

export interface CollaboratorFilter {
  institution?: string;
  status?: CollaboratorStatus;
  role?: CollaboratorRole;
  search?: string;
}

export interface CollaboratorFormData {
  name: string;
  institution: string;
  department?: string;
  position?: string;
  email?: string;
  phone?: string;
  profile: string;
  website?: string;
  orcid?: string;
  googleScholar?: string;
  researchGate?: string;
  linkedin?: string;
  image?: string;
  bio?: string;
  expertise?: string[];
  projects?: string[];
  publications?: string[];
  startDate?: string;
  endDate?: string;
  status: CollaboratorStatus;
  role?: CollaboratorRole;
   createdBy?: string;
   updatedBy?: string;
}

export interface CollaboratorStats {
  total: number;
  byStatus: Record<CollaboratorStatus, number>;
  byInstitution: Record<string, number>;
  byRole: Record<CollaboratorRole, number>;
}

export const COLLABORATOR_STATUSES: CollaboratorStatus[] = [
  'active',
  'inactive',
  'former',
  'visiting'
];

export const COLLABORATOR_ROLES: CollaboratorRole[] = [
  'Principal Investigator',
  'Co-Investigator',
  'Research Associate',
  'PhD Student',
  'Masters Student',
  'Research Assistant',
  'Industry Partner',
  'Academic Partner',
  'International Collaborator'
];

export const INSTITUTIONS = [
  'University of Galway',
  'ADAPT Centre',
  'CRT-AI',
  'University of Gothenburg',
  'University of Europe',
  'University of Peshawar',
  'UET Peshawar',
  'Riphah International University',
  'Other'
];

export const getStatusColor = (status: CollaboratorStatus): string => {
  switch (status) {
    case 'active':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100';
    case 'inactive':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100';
    case 'former':
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100';
    case 'visiting':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100';
  }
};

export const getRoleColor = (role: CollaboratorRole): string => {
  switch (role) {
    case 'Principal Investigator':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100';
    case 'Co-Investigator':
      return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-100';
    case 'Research Associate':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100';
    case 'PhD Student':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100';
    case 'Masters Student':
      return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100';
    case 'Research Assistant':
      return 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-100';
    case 'Industry Partner':
      return 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100';
    case 'Academic Partner':
      return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-100';
    case 'International Collaborator':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100';
  }
}; 
