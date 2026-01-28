
import { GoogleGenAI } from "@google/genai";
import { 
  NormalizedResource, 
  YearTrend, 
  TopicAnalysis, 
  MaturityLevel, 
  AuthorEntity, 
  InstitutionEntity, 
  Metrics,
  GapStatus,
  NewsEntity
} from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const OPENALEX_BASE = 'https://api.openalex.org';
const OPEN_LIBRARY_BASE = 'https://openlibrary.org';
const NEWS_API_ENDPOINT = 'https://endpoint.api2.news/'; // Provided placeholder
const POLITE_MAIL = 'hackathon@scholarlens.io';

const safeFetch = async (url: string, fallback: any = {}) => {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    // Graceful logging for hackathon placeholder endpoints
    console.warn(`Primary News API (${url}) is unreachable (likely CORS or Placeholder). Scholarlens is pivoting to Intelligence Synthesis Fallback.`);
    return fallback;
  }
};

/**
 * GEMINI INTELLIGENCE SYNTHESIS
 * Uses Google Search Grounding to get real-world news when the placeholder API fails.
 */
export const synthesizeNewsIntelligence = async (query: string): Promise<NewsEntity[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Search for recent (last 6 months) news, breakthroughs, and public interest trends regarding: ${query}. Return the results as a JSON array of news articles with: title, source, url, publishedAt, description.`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json"
      },
    });

    const newsData = JSON.parse(response.text || "[]");
    return newsData.map((n: any, idx: number) => ({
      id: `syn-${idx}`,
      title: n.title || "Recent Development",
      source: n.source || "Intelligence Synthesis",
      url: n.url || "#",
      publishedAt: n.publishedAt || new Date().toISOString(),
      description: n.description || "Synthesized momentum signal.",
      momentumScore: 8.5
    }));
  } catch (err) {
    console.error("Gemini News Synthesis failed:", err);
    return [];
  }
};

/**
 * STAGE 1: PARALLEL DISCOVERY
 */
export const fetchDiscoveryData = async (query: string) => {
  const encodedQuery = encodeURIComponent(query);
  const [works, trends, books, newsResponse] = await Promise.all([
    safeFetch(`${OPENALEX_BASE}/works?search=${encodedQuery}&sort=cited_by_count:desc&per_page=40&mailto=${POLITE_MAIL}`, { results: [] }),
    safeFetch(`${OPENALEX_BASE}/works?search=${encodedQuery}&group_by=publication_year&mailto=${POLITE_MAIL}`, { group_by: [] }),
    safeFetch(`${OPEN_LIBRARY_BASE}/search.json?q=${encodedQuery}&limit=30`, { docs: [] }),
    safeFetch(`${NEWS_API_ENDPOINT}?q=${encodedQuery}`, { articles: [] })
  ]);
  
  let articles = newsResponse.articles || [];
  
  // FALLBACK: If mandatory News API fails or returns nothing, use Gemini Search Grounding
  if (articles.length === 0) {
    articles = await synthesizeNewsIntelligence(query);
  }
  
  return { 
    works: works.results || [], 
    trends: trends.group_by || [], 
    books: books.docs || [],
    news: articles
  };
};

/**
 * STAGE 2: SEQUENTIAL ENRICHMENT
 */
export const enrichEntities = async (authorIds: string[], institutionIds: string[]) => {
  const authorBatch = authorIds.slice(0, 15).join('|');
  const instBatch = institutionIds.slice(0, 10).join('|');

  const [authorsData, instData] = await Promise.all([
    authorBatch 
      ? safeFetch(`${OPENALEX_BASE}/authors?filter=openalex:${authorBatch}&mailto=${POLITE_MAIL}`, { results: [] }) 
      : Promise.resolve({ results: [] }),
    instBatch 
      ? safeFetch(`${OPENALEX_BASE}/institutions?filter=openalex:${instBatch}&mailto=${POLITE_MAIL}`, { results: [] }) 
      : Promise.resolve({ results: [] })
  ]);

  return {
    authors: (authorsData.results || []).map((a: any) => ({
      id: a.id,
      name: a.display_name,
      worksCount: a.works_count,
      citedByCount: a.cited_by_count,
      lastKnownInstitution: a.last_known_institution?.display_name,
      hIndex: a.summary_stats?.h_index
    })),
    institutions: (instData.results || []).map((i: any) => ({
      id: i.id,
      name: i.display_name,
      type: i.type,
      countryCode: i.country_code,
      worksCount: i.works_count
    }))
  };
};

/**
 * STAGE 3: INTELLIGENCE ENGINE
 */
export const runIntelligence = (
  works: any[], 
  books: any[], 
  trends: any[],
  news: any[]
): { resources: NormalizedResource[]; metrics: Metrics; yearTrends: YearTrend[]; newsEntities: NewsEntity[] } => {
  const currentYear = new Date().getFullYear();
  
  const resources: NormalizedResource[] = [
    ...works.map((w: any): NormalizedResource => ({
      id: w.id,
      title: w.display_name,
      type: 'paper' as const,
      authors: (w.authorships || []).map((a: any) => ({ name: a.author?.display_name || 'Unknown', id: a.author?.id })),
      year: w.publication_year,
      impactScore: (w.cited_by_count * 0.8) * Math.max(0.1, 1 - ((currentYear - w.publication_year) * 0.05)),
      url: w.doi || w.id,
      externalCount: w.cited_by_count,
      description: `Academic research published in ${w.primary_location?.source?.display_name || 'peer-review'}.`,
      subjects: (w.concepts || []).slice(0, 3).map((c: any) => c.display_name),
      institutionIds: (w.authorships || []).flatMap((a: any) => (a.institutions || []).map((i: any) => i.id)).filter(Boolean),
      relevanceTag: w.cited_by_count > 400 ? 'Review' : ((currentYear - w.publication_year) < 2 ? 'SOTA' : undefined)
    })),
    ...books.map((b: any): NormalizedResource => ({
      id: b.key,
      title: b.title,
      type: 'book' as const,
      authors: (b.author_name || []).map((name: string) => ({ name })),
      year: b.first_publish_year || currentYear,
      impactScore: (b.edition_count || 1) * 12,
      url: `https://openlibrary.org${b.key}`,
      externalCount: b.edition_count || 1,
      description: b.first_sentence?.[0] || 'Comprehensive literary resource.',
      subjects: (b.subject || []).slice(0, 3),
      institutionIds: [],
      relevanceTag: 'Foundational' as const
    }))
  ].sort((a, b) => b.impactScore - a.impactScore);

  const newsEntities: NewsEntity[] = news.map((n: any, idx: number) => ({
    id: n.id || `news-${idx}`,
    title: n.title,
    source: n.source?.name || n.source || 'Intelligence Synthesis',
    url: n.url,
    publishedAt: n.publishedAt,
    description: n.description,
    momentumScore: n.momentumScore || 5
  }));

  const yearMap: Record<number, YearTrend> = {};
  trends.forEach(t => {
    const y = parseInt(t.key);
    if (!isNaN(y) && y >= 1990) yearMap[y] = { year: y, papers: t.count, books: 0, news: 0 };
  });
  books.forEach(b => {
    const y = b.first_publish_year;
    if (y && y >= 1990) {
      if (!yearMap[y]) yearMap[y] = { year: y, papers: 0, books: 0, news: 0 };
      yearMap[y].books += 1;
    }
  });
  const yearTrends = Object.values(yearMap).sort((a, b) => a.year - b.year);

  const recentTrends = yearTrends.slice(-5);
  const historicTrends = yearTrends.slice(0, -5);
  const recentAvg = recentTrends.length ? recentTrends.reduce((a, b) => a + b.papers, 0) / recentTrends.length : 0;
  const historicAvg = historicTrends.length ? historicTrends.reduce((a, b) => a + b.papers, 0) / historicTrends.length : 1;
  const growthFactor = historicAvg > 0 ? (recentAvg - historicAvg) / historicAvg : 0;

  const totalPapers = resources.filter(r => r.type === 'paper').length;
  const totalBooks = resources.filter(r => r.type === 'book').length;
  const newsIntensity = newsEntities.length;

  const metrics: Metrics = {
    impact: resources.length ? resources.reduce((a, b) => a + b.impactScore, 0) / resources.length : 0,
    velocity: Math.min(10, Math.max(0, growthFactor * 10)),
    momentum: Math.min(10, (newsIntensity / 10) * 10),
    maturity: growthFactor > 0.5 && totalBooks < 5 ? 'Emerging' : (growthFactor > 0.2 ? 'Growing' : 'Mature'),
    confidence: Math.min(100, (resources.length / 30) * 100),
    gapStatus: totalPapers > totalBooks * 15 ? 'Research-Heavy' : (totalBooks > totalPapers ? 'Book-Heavy' : 'Balanced'),
    correlation: newsIntensity > 5 && growthFactor < 0.2 ? 'Media-Driven' : (growthFactor > 0.4 && newsIntensity > 4 ? 'Synergistic' : 'High-Academic')
  };

  return { resources, metrics, yearTrends, newsEntities };
};
