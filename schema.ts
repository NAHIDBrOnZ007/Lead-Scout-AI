
export type ContactCategory = 'Leadership' | 'HR' | 'Marketing' | 'Sales' | 'Tech' | 'Support' | 'Design' | 'Other';

export interface CompanySocials {
  linkedin?: string;
  instagram?: string;
  twitter?: string;
  facebook?: string;
}

export interface Contact {
  name: string;
  role: string;
  category: ContactCategory;
  phone?: string;
  linkedinUrl?: string;
  instagramUrl?: string;
  twitterUrl?: string;
  facebookUrl?: string;
  description: string;
  relevanceReason?: string;
  confidenceScore: number; // 1-100
}

export interface CompanyInfo {
  name: string;
  industry: string;
  summary: string;
  locations: string[];
  socials?: CompanySocials;
}

export interface SearchSource {
  title: string;
  uri: string;
}

export interface DiscoveryResult {
  company: CompanyInfo;
  contacts: Contact[];
  sources: SearchSource[];
}
