import React, { useState, useEffect } from 'react';
import { Trophy, Calendar, Clock, Target } from 'lucide-react';
import { Contest, ProblemWithLink } from '../../types';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import ProblemCard from './ProblemCard';

interface ContestViewProps {
  contest: Contest | null;
}

const ContestView: React.FC<ContestViewProps> = ({ contest }) => {
  const { user } = useAuth();
  const [completedProblems, setCompletedProblems] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (contest?.id && user) {
      loadCompletedProblems();
    } else {
      setIsLoading(false);
    }
  }, [contest?.id, user]);

  // If contest is null or undefined, show an error message
  if (!contest) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-red-600 dark:text-red-400 mb-4">Contest Not Found</h2>
        <p className="text-gray-600 dark:text-gray-400">The requested contest could not be loaded.</p>
      </div>
    );
  }
  
  // Ensure problems is always an array and properly typed
  const problems: ProblemWithLink[] = Array.isArray(contest.problems) 
    ? contest.problems.filter((p): p is ProblemWithLink => 
        p && typeof p === 'object' && 'contestId' in p && 'index' in p
      )
    : [];
  
  const loadCompletedProblems = async () => {
    try {
      setIsLoading(true);
      if (isSupabaseConfigured && supabase && user) {
        const { data, error } = await supabase
          .from('user_submissions')
          .select('problem_id')
          .eq('contest_id', contest.id)
          .eq('user_id', user.id)
          .eq('status', 'accepted');
      
        if (!error && data) {
          setCompletedProblems(new Set(data.map(sub => sub.problem_id)));
        }
      }
    } catch (error) {
      console.error('Error loading completed problems:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkComplete = async (problem: ProblemWithLink) => {
    if (!user) return;
    
    const problemId = `${problem.contestId}${problem.index}`;
    const isCompleted = completedProblems.has(problemId);
    
    try {
      if (isSupabaseConfigured && supabase) {
        if (isCompleted) {
          // Remove from completed
          await supabase
            .from('user_submissions')
            .delete()
            .eq('contest_id', contest.id)
            .eq('problem_id', problemId)
            .eq('user_id', user.id);
          
          setCompletedProblems(prev => {
            const newSet = new Set(prev);
            newSet.delete(problemId);
            return newSet;
          });
        } else {
          // Add to completed
          await supabase.from('user_submissions').upsert({
            contest_id: contest.id,
            problem_id: problemId,
            status: 'accepted',
            user_id: user.id,
            solved_at: new Date().toISOString()
          });
          
          setCompletedProblems(prev => new Set([...prev, problemId]));
        }
      }
    } catch (error) {
      console.error('Error updating problem status:', error);
    }
  };

  // Calculate completion rate safely
  const completionRate = problems.length > 0 ? (completedProblems.size / problems.length) * 100 : 0;
  
  // If there are no problems, show a message
  if (problems.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">No Problems Available</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          This contest doesn't have any problems yet. Please check back later or contact the contest creator.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-6">
          <div className="flex items-start space-x-4 mb-4 md:mb-0">
            <div className="p-3 bg-blue-500 rounded-lg flex-shrink-0">
              <Trophy className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">{contest.name}</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                {contest.settings?.tags?.join(', ') || 'Custom Codeforces Contest'}
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg">
              <div className="text-sm text-blue-600 dark:text-blue-400">Problems</div>
              <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">{problems.length}</div>
            </div>
            <div className="bg-green-50 dark:bg-green-900/30 p-3 rounded-lg">
              <div className="text-sm text-green-600 dark:text-green-400">Completed</div>
              <div className="text-2xl font-bold text-green-700 dark:text-green-300">
                {completedProblems.size}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Target className="w-5 h-5 text-blue-500" />
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Problems</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{contest.problems.length}</p>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Trophy className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Completed</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{completedProblems.size}</p>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Calendar className="w-5 h-5 text-orange-500" />
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Rating Range</span>
            </div>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {contest.settings.minRating}-{contest.settings.maxRating}
            </p>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Clock className="w-5 h-5 text-purple-500" />
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Progress</span>
            </div>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {Math.round(completionRate)}%
            </p>
          </div>
        </div>

        <div className="mb-4">
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${completionRate}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {problems.length > 0 ? (
            problems.map((problem, index) => {
              const problemId = `${problem.contestId}${problem.index}`;
              return (
                <ProblemCard
                  key={`${problem.contestId}-${problem.index}`}
                  problem={problem}
                  index={index}
                  isCompleted={completedProblems.has(problemId)}
                  onMarkComplete={() => handleMarkComplete(problem)}
                />
              );
            })
          ) : (
            <div className="col-span-3 text-center py-12">
              <p className="text-gray-500 dark:text-gray-400">
                No problems found for this contest. Please try again later.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContestView;