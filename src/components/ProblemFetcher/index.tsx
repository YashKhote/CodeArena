import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { CodeforcesService } from '../../services/codeforcesService';
import { ProblemWithLink } from '../../types';
import { Loader, AlertCircle, ExternalLink } from 'lucide-react';

// Add null check for supabase
if (!supabase) {
  throw new Error('Supabase client is not initialized');
}

const ProblemFetcher = () => {
  // User authentication is available via useAuth() if needed
  const [problems, setProblems] = useState<ProblemWithLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [preferences] = useState<{
    tags: string[];
    minRating: number;
    maxRating: number;
    problemCount: number;
  }>({
    tags: ['greedy', 'implementation', 'math'],
    minRating: 1200,
    maxRating: 1600,
    problemCount: 5
  });

  // Commenting out the preferences fetch for now since we're using defaults
  // Uncomment this when user preferences are properly set up in the database
  /*
  useEffect(() => {
    const fetchUserPreferences = async () => {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from('user_preferences')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (error) throw error;
        
        if (data) {
          setPreferences({
            tags: data.tags || [],
            minRating: data.min_rating || 800,
            maxRating: data.max_rating || 3500,
            problemCount: data.problem_count || 5
          });
        }
      } catch (err) {
        console.error('Error fetching user preferences:', err);
        setError('Failed to load user preferences');
        // Use default preferences if there's an error
        setPreferences({
          tags: ['greedy', 'implementation', 'math'],
          minRating: 1200,
          maxRating: 1600,
          problemCount: 5
        });
      }
    };

    fetchUserPreferences();
  }, [user]);
  */

  useEffect(() => {
    const fetchProblems = async () => {
      if (!preferences) return;

      try {
        setLoading(true);
        setError('');

        // Fetch problems based on user preferences
        const fetchedProblems = await CodeforcesService.getRandomProblemsByPreferences(
          preferences.tags,
          preferences.minRating,
          preferences.maxRating,
          preferences.problemCount
        );

        setProblems(fetchedProblems);
      } catch (err) {
        console.error('Error fetching problems:', err);
        setError('Failed to fetch problems from Codeforces. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchProblems();
  }, [preferences]);

  // Temporarily allowing access without authentication for testing
  // Uncomment this when authentication is required
  /*
  if (!user) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600 dark:text-gray-400">
          Please sign in to view recommended problems.
        </p>
      </div>
    );
  }
  */

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader className="w-6 h-6 animate-spin text-blue-500 mr-2" />
        <span className="text-gray-600 dark:text-gray-400">Loading problems...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-lg flex items-start">
        <AlertCircle className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" />
        <div>
          <p className="font-medium">Error loading problems</p>
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (problems.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600 dark:text-gray-400">
          No problems found matching your preferences. Try adjusting your settings.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
        Recommended Problems
      </h3>
      <div className="space-y-2">
        {problems.map((problem) => (
          <div 
            key={`${problem.contestId}-${problem.index}`}
            className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-sm transition-shadow"
          >
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white">
                {problem.name}
              </h4>
              <div className="flex items-center mt-1 text-sm text-gray-500 dark:text-gray-400">
                <span className="mr-3">Rating: {problem.rating || 'N/A'}</span>
                {problem.tags && problem.tags.length > 0 && (
                  <span className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded">
                    {problem.tags[0]}
                  </span>
                )}
              </div>
            </div>
            <a
              href={problem.link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 hover:underline flex items-center"
            >
              Solve
              <ExternalLink className="w-4 h-4 ml-1" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProblemFetcher;
