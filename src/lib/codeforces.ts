import { CodeforcesProblem } from '../types';

const CODEFORCES_API_BASE = 'https://codeforces.com/api';

// Simple in-memory cache to store problems
let cachedProblems: CodeforcesProblem[] | null = null;
const CACHE_DURATION = 3600000; // 1 hour in milliseconds
let lastFetchTime = 0;

export class CodeforcesAPI {
  /**
   * Fetches all problems from Codeforces API with caching
   */
  static async getProblems(forceRefresh = false): Promise<CodeforcesProblem[]> {
    const now = Date.now();
    
    // Return cached problems if they exist and cache is still valid
    if (cachedProblems && !forceRefresh && (now - lastFetchTime < CACHE_DURATION)) {
      return cachedProblems;
    }

    try {
      const response = await fetch(`${CODEFORCES_API_BASE}/problemset.problems`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.status !== 'OK') {
        throw new Error(data.comment || 'Failed to fetch problems');
      }
      
      // Cache the results
      cachedProblems = data.result.problems;
      lastFetchTime = now;
      
      return cachedProblems || [];
    } catch (error) {
      console.error('Error fetching Codeforces problems:', error);
      // Return cached data if available, even if it's stale
      return cachedProblems || [];
    }
  }

  /**
   * Gets problems filtered by rating and tags
   */
  static async getFilteredProblems(
    minRating: number,
    maxRating: number,
    tags: string[] = [],
    count: number = 10
  ): Promise<CodeforcesProblem[]> {
    try {
      const allProblems = await this.getProblems();
      
      // Filter problems based on criteria
      const filteredProblems = allProblems.filter(problem => {
        // Skip problems without rating
        if (!problem.rating) return false;
        
        // Filter by rating range
        if (problem.rating < minRating || problem.rating > maxRating) {
          return false;
        }
        
        // Filter by tags if any are specified
        if (tags.length > 0 && !tags.some(tag => problem.tags.includes(tag))) {
          return false;
        }
        
        return true;
      });
      
      // Shuffle and take requested count
      const shuffled = [...filteredProblems].sort(() => 0.5 - Math.random());
      return shuffled.slice(0, count);
      
    } catch (error) {
      console.error('Error filtering problems:', error);
      throw error; // Re-throw to handle in the UI
    }
  }

  /**
   * Gets a single problem by its contest ID and index
   */
  static async getProblem(contestId: number, index: string): Promise<CodeforcesProblem | null> {
    try {
      const problems = await this.getProblems();
      return problems.find(p => p.contestId === contestId && p.index === index) || null;
    } catch (error) {
      console.error(`Error fetching problem ${contestId}${index}:`, error);
      return null;
    }
  }

  /**
   * Gets the URL for a problem
   */
  static getProblemUrl(problem: CodeforcesProblem): string {
    return `https://codeforces.com/problemset/problem/${problem.contestId}/${problem.index}`;
  }

  /**
   * Gets available problem tags from Codeforces
   */
  static getAvailableTags(): string[] {
    return [
      'implementation', 'math', 'greedy', 'dp', 'data structures', 
      'brute force', 'constructive algorithms', 'graphs', 'sortings',
      'binary search', 'dfs and similar', 'trees', 'strings', 'number theory',
      'combinatorics', 'geometry', 'bitmasks', 'two pointers', 'dsu',
      'shortest paths', 'probabilities', 'divide and conquer'
    ];
  }
}