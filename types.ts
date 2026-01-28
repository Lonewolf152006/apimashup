
export type ResourceType = 'paper' | 'book' | 'news';
export type MaturityLevel = 'Emerging' | 'Growing' | 'Mature' | 'Declining';
export type GapStatus = 'Research-Heavy' | 'Book-Heavy' | 'Balanced';

export interface NewsEntity {
  id: string;
  title: string;
  source: string;
  url: string;
  publishedAt: string;
  description: string;
  momentumScore: number;
}

export interface AuthorEntity {
  id: string;
  name: string;
  worksCount: number;
  citedByCount: number;
  lastKnownInstitution?: string;
  hIndex?: number;
}

export interface InstitutionEntity {
  id: string;
  name: string;
  type: string;
  countryCode: string;
  worksCount: number;
}

export interface Metrics {
  impact: number;
  velocity: number;
  momentum: number; // News Momentum
  maturity: MaturityLevel;
  confidence: number;
  gapStatus: GapStatus;
  correlation: 'High-Academic' | 'Media-Driven' | 'Synergistic' | 'Niche';
}

export interface NormalizedResource {
  id: string;
  title: string;
  type: ResourceType;
  authors: { name: string; id?: string }[];
  year: number;
  impactScore: number;
  url: string;
  externalCount: number;
  description: string;
  publisher?: string;
  subjects: string[];
  institutionIds: string[];
  relevanceTag?: 'Foundational' | 'Review' | 'SOTA';
}

export interface YearTrend {
  year: number;
  papers: number;
  books: number;
  news: number;
}

export interface TopicAnalysis {
  query: string;
  metrics: Metrics;
  resources: NormalizedResource[];
  news: NewsEntity[];
  trends: YearTrend[];
  topAuthors: AuthorEntity[];
  topInstitutions: InstitutionEntity[];
  subjectDistribution: { name: string; value: number }[];
  learningPath: {
    foundational: NormalizedResource[];
    review: NormalizedResource[];
    cuttingEdge: NormalizedResource[];
  };
  relatedTopics: string[];
}

export interface ComparisonData {
  topicA: TopicAnalysis | null;
  topicB: TopicAnalysis | null;
}
