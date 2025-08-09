import axios from 'axios';
import { CodeforcesProblem, ProblemWithLink } from '../types';

const CODEFORCES_API_URL = 'https://codeforces.com/api';
const CACHE_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

// Simple in-memory cache
const problemCache: {
  lastFetched: number | null;
  problems: CodeforcesProblem[];
} = {
  lastFetched: null,
  problems: []
};

export const CodeforcesService = {
  async getProblemsByTagAndRating(tag: string, rating: number): Promise<ProblemWithLink[]> {
    try {
      const response = await axios.get(`${CODEFORCES_API_URL}/problemset.problems`);
      
      if (response.data.status !== 'OK') {
        throw new Error('Failed to fetch problems from Codeforces');
      }

      const problems: CodeforcesProblem[] = response.data.result.problems;
      
      return problems
        .filter(problem => 
          problem.rating === rating && 
          problem.tags.includes(tag.toLowerCase())
        )
        .map(problem => ({
          ...problem,
          link: `https://codeforces.com/problemset/problem/${problem.contestId}/${problem.index}`
        }));
    } catch (error) {
      console.error('Error fetching problems from Codeforces:', error);
      throw error;
    }
  },

  async getRandomProblemsByTagAndRating(tag: string, rating: number, count: number): Promise<ProblemWithLink[]> {
    const problems = await this.getProblemsByTagAndRating(tag, rating);
    
    // Shuffle array and take first 'count' problems
    const shuffled = [...problems].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  },

  async getAllProblems(): Promise<CodeforcesProblem[]> {
    // Return cached problems if still valid
    if (problemCache.lastFetched && 
        Date.now() - problemCache.lastFetched < CACHE_EXPIRY && 
        problemCache.problems.length > 0) {
      return problemCache.problems;
    }

    try {
      const response = await axios.get(`${CODEFORCES_API_URL}/problemset.problems`);
      
      if (response.data.status !== 'OK') {
        throw new Error('Failed to fetch problems from Codeforces');
      }

      const problems: CodeforcesProblem[] = response.data.result.problems;
      
      // Update cache
      problemCache.problems = problems;
      problemCache.lastFetched = Date.now();
      
      return problems;
    } catch (error) {
      console.error('Error fetching all problems from Codeforces:', error);
      throw error;
    }
  },

  async getProblemsByRatingRange(minRating: number, maxRating: number): Promise<ProblemWithLink[]> {
    try {
      const allProblems = await this.getAllProblems();
      
      return allProblems
        .filter(problem => 
          problem.rating && 
          problem.rating >= minRating && 
          problem.rating <= maxRating
        )
        .map(problem => ({
          ...problem,
          link: `https://codeforces.com/problemset/problem/${problem.contestId}/${problem.index}`
        }));
    } catch (error) {
      console.error('Error getting problems by rating range:', error);
      throw error;
    }
  },

  async getRandomProblemsByPreferences(
    tags: string[],
    minRating: number,
    maxRating: number,
    count: number
  ): Promise<ProblemWithLink[]> {
    try {
      // First get all problems in the rating range
      const problemsInRange = await this.getProblemsByRatingRange(minRating, maxRating);
      
      // If no tags provided, return random problems from the rating range
      if (!tags || tags.length === 0) {
        return this.getRandomProblems(problemsInRange, count);
      }
      
      // Filter by tags (case-insensitive)
      const lowerCaseTags = tags.map(tag => tag.toLowerCase());
      const filteredProblems = problemsInRange.filter(problem => 
        problem.tags?.some(tag => 
          lowerCaseTags.includes(tag.toLowerCase())
        )
      );
      
      // If no problems found with the exact tags, try to find problems with similar tags
      if (filteredProblems.length === 0) {
        console.warn('No problems found with exact tags, trying similar tags...');
        const allProblems = await this.getAllProblems();
        const allTags = new Set<string>();
        
        allProblems.forEach(problem => {
          problem.tags?.forEach(tag => allTags.add(tag.toLowerCase()));
        });
        
        // Find similar tags (partial match)
        const similarTags = Array.from(allTags).filter(tag => 
          lowerCaseTags.some(selectedTag => 
            tag.includes(selectedTag) || selectedTag.includes(tag)
          )
        );
        
        if (similarTags.length > 0) {
          const similarProblems = problemsInRange.filter(problem => 
            problem.tags?.some(tag => 
              similarTags.includes(tag.toLowerCase())
            )
          );
          
          if (similarProblems.length > 0) {
            return this.getRandomProblems(similarProblems, count);
          }
        }
        
        // If still no problems, return random problems from the rating range
        console.warn('No problems found with similar tags, returning random problems');
        return this.getRandomProblems(problemsInRange, count);
      }
      
      return this.getRandomProblems(filteredProblems, count);
    } catch (error) {
      console.error('Error getting problems by preferences:', error);
      throw error;
    }
  },
  
  getRandomProblems(problems: ProblemWithLink[], count: number): ProblemWithLink[] {
    if (problems.length <= count) return [...problems];
    
    const shuffled = [...problems].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  },

  async getProblemStatus(
    contestId: number, 
    problemIndex: string, 
    handle: string
  ): Promise<boolean> {
    try {
      const response = await axios.get(`${CODEFORCES_API_URL}/user.status`, {
        params: {
          handle,
          from: 1,
          count: 50 // Check last 50 submissions
        }
      });

      if (response.data.status !== 'OK') {
        return false;
      }

      return response.data.result.some((submission: unknown) => {
        if (
          typeof submission === 'object' && submission !== null &&
          'problem' in submission &&
          typeof (submission as { problem?: unknown }).problem === 'object' &&
          (submission as { problem?: unknown }).problem !== null &&
          'contestId' in (submission as { problem: { contestId?: unknown } }).problem &&
          'index' in (submission as { problem: { index?: unknown } }).problem &&
          'verdict' in submission
        ) {
          const s = submission as {
            problem: { contestId: number; index: string };
            verdict: string;
          };
          return (
            s.problem.contestId === contestId &&
            s.problem.index === problemIndex &&
            s.verdict === 'OK'
          );
        }
        return false;
      });
    } catch (error) {
      console.error('Error checking problem status:', error);
      return false;
    }
  }
};

export default CodeforcesService;
