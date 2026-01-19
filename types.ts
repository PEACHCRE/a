export interface Benefit {
  id: string;
  title: string;
  titleKo?: string;
  category: BenefitCategory;
  description: string;
  descriptionKo?: string;
  tags: string[];
  imageUrl: string;
  isOfficial: boolean;
  link?: string;
  conditions?: EligibilityConditions;
  region?: string; // e.g. 'Nationwide', 'Seoul', 'Gyeonggi'
  comparisonData?: Array<{
    provider: string;
    providerKo: string;
    summary: string;
    summaryKo: string;
    benefits: string[];
    benefitsKo: string[];
    specialBonus: string;
    specialBonusKo: string;
    themeColor: string;
  }>;
}

export interface EligibilityConditions {
  minAge?: number;
  maxAge?: number;
  gender?: 'All' | 'Male' | 'Female';
  incomeQuintile?: number; // 0 for all, 1-10 for specific max quintile (e.g. 8 means 1~8 supported)
  gpa?: number; // Minimum GPA required (e.g. 3.0)
}

export enum BenefitCategory {
  ALL = 'All',
  HOUSING = 'Housing',
  FINANCE = 'Finance',
  EMPLOYMENT = 'Employment',
  CULTURE = 'Culture',
  EDUCATION = 'Education',
  SCHOLARSHIP = 'Scholarship',
  MILITARY = 'Military',
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  sources?: Array<{
    title: string;
    uri: string;
  }>;
  isTyping?: boolean;
}

export interface SearchResult {
  web: {
    uri: string;
    title: string;
  }
}

export type Language = 'en' | 'ko';

export interface FilterState {
  age: string; // empty string for no filter
  gender: 'All' | 'Male' | 'Female';
  incomeQuintile: string; // empty string for no filter
  region: string; // empty string for Nationwide only/All, or specific region
}