import { useState, useEffect } from 'react';
import { CodeforcesService } from '../services/codeforcesService';
import { ProblemWithLink } from '../types';

export type ContestSettings = {
  minRating: number;
  maxRating: number;
  tags: string[];
  problemCount: number;
};

export interface ProblemFetcherProps {
  contestSettings: ContestSettings;
}

// Export as default to fix import issues
export default function ProblemFetcher({ contestSettings }: ProblemFetcherProps) {
  const [problems, setProblems] = useState<ProblemWithLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProblems = async () => {
      try {
        setLoading(true);
        const fetchedProblems = await CodeforcesService.getRandomProblemsByPreferences(
          contestSettings.tags,
          contestSettings.minRating,
          contestSettings.maxRating,
          contestSettings.problemCount
        );
        setProblems(fetchedProblems);
      } catch (err) {
        console.error('Error fetching problems:', err);
        setError('Failed to fetch problems. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchProblems();
  }, [contestSettings]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-700 p-4 rounded-md mb-6">
        <p>{error}</p>
      </div>
    );
  }

  if (problems.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">No problems found matching the selected criteria.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900 dark:text-white">
        Recommended Problems
      </h3>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {problems.map((problem) => (
          <div 
            key={`${problem.contestId}-${problem.index}`}
            className="border rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">
                  {problem.name}
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {problem.rating} - {problem.tags.join(', ')}
                </p>
              </div>
              <a
                href={problem.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Solve
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
