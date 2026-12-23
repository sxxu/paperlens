import pLimit from "./lib/p-limit";
import pRetry from "./lib/p-retry";

const SEMANTIC_SCHOLAR_API = "https://api.semanticscholar.org/graph/v1";

interface SemanticScholarPaper {
  paperId: string;
  title: string;
  citationCount: number;
  year?: number;
  authors?: { name: string }[];
}

interface SearchResponse {
  total: number;
  data: SemanticScholarPaper[];
}

const limit = pLimit(1);

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchWithRetry(url: string): Promise<Response> {
  return pRetry(
    async () => {
      const response = await fetch(url, {
        headers: {
          "Accept": "application/json",
        },
      });

      if (response.status === 429) {
        await delay(5000);
        throw new Error("Rate limited");
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return response;
    },
    {
      retries: 2,
      minTimeout: 5000,
      maxTimeout: 15000,
      onFailedAttempt: (error) => {
        if (error.retriesLeft > 0) {
          console.log(`Semantic Scholar: retrying after ${error.attemptNumber} attempt(s)...`);
        }
      },
    }
  );
}

export async function searchPaperByTitle(title: string): Promise<SemanticScholarPaper | null> {
  return limit(async () => {
    try {
      await delay(3000);
      
      const encodedTitle = encodeURIComponent(title);
      const url = `${SEMANTIC_SCHOLAR_API}/paper/search?query=${encodedTitle}&fields=paperId,title,citationCount,year,authors&limit=5`;
      
      const response = await fetchWithRetry(url);
      const data: SearchResponse = await response.json();

      if (!data.data || data.data.length === 0) {
        return null;
      }

      const normalizedSearchTitle = title.toLowerCase().replace(/[^a-z0-9]/g, "");
      
      for (const paper of data.data) {
        const normalizedPaperTitle = paper.title.toLowerCase().replace(/[^a-z0-9]/g, "");
        
        if (normalizedPaperTitle.includes(normalizedSearchTitle.slice(0, 50)) ||
            normalizedSearchTitle.includes(normalizedPaperTitle.slice(0, 50))) {
          return paper;
        }
      }

      return data.data[0];
    } catch (error) {
      return null;
    }
  });
}

export async function getCitationCount(title: string): Promise<number | null> {
  const paper = await searchPaperByTitle(title);
  return paper?.citationCount ?? null;
}

export async function getCitationsForPapers(
  papers: { id: number; title: string }[]
): Promise<Map<number, number>> {
  const results = new Map<number, number>();
  
  console.log(`Fetching citations for ${papers.length} papers from Semantic Scholar...`);
  
  const promises = papers.map(async (paper) => {
    const citationCount = await getCitationCount(paper.title);
    if (citationCount !== null) {
      results.set(paper.id, citationCount);
    }
    return { id: paper.id, title: paper.title, citations: citationCount };
  });

  const resolvedResults = await Promise.all(promises);
  
  const found = resolvedResults.filter((r) => r.citations !== null).length;
  console.log(`Found citations for ${found}/${papers.length} papers`);

  return results;
}
