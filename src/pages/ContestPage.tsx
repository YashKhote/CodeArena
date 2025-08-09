import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, Clock, ExternalLink, ArrowLeft, Loader2 } from 'lucide-react';
import { ContestSettings, ProblemWithLink } from '../types';
import { useAuth } from '../contexts/AuthContext';
import CodeforcesService from '../services/codeforcesService';

interface ContestParams extends Record<string, string> {
  id: string;
}

const ContestPage: React.FC = () => {
  const { id } = useParams<ContestParams>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [contest, setContest] = useState<ContestSettings | null>(null);
  const [problems, setProblems] = useState<ProblemWithLink[]>([]);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [solvedProblems, setSolvedProblems] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch contest data and problems
  useEffect(() => {
    const fetchContest = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        // TODO: Replace with actual contest fetch from your backend
        const mockContest: ContestSettings = {
          contestName: 'Mock Contest',
          problemCount: 5,
          timeLimit: 120, // minutes
          minRating: 1200,
          maxRating: 1800,
          chooseDifficulty: 'false',
          diffArr: [],
          tags: ['dp'],
          shuffleOrder: false,
          startYear: '2022',
          contestantType: 'Individual',
          codeforcesId1: 'example1',
          startsIn: 'Immediately',
          allowVirtual: true,
          allowUpsolving: true,
          startTime: new Date().toISOString(),
          endTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString() // 2 hours from now
        };
        
        setContest(mockContest);
        
        // Fetch problems from Codeforces
        const fetchedProblems = await CodeforcesService.getRandomProblemsByTagAndRating(
          mockContest.tags[0],
          mockContest.minRating,
          mockContest.problemCount
        );
        
        if (fetchedProblems.length === 0) {
          throw new Error('No problems found with the specified criteria. Please try different settings.');
        }
        
        setProblems(fetchedProblems);
        setTimeLeft((mockContest.timeLimit || 120) * 60); // Convert to seconds, default to 120 if undefined
      } catch (err) {
        console.error('Error fetching contest:', err);
        setError('Failed to load contest. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchContest();
  }, [id]);

  // Check problem status periodically
  useEffect(() => {
    const codeforcesHandle = user?.user_metadata?.codeforces_handle || user?.email?.split('@')[0];
    if (!codeforcesHandle || problems.length === 0) return;

    const checkProblemStatuses = async () => {
      const updatedSolved = new Set(solvedProblems);
      let hasUpdates = false;

      for (const problem of problems) {
        const problemKey = `${problem.contestId}${problem.index}`;
        if (!solvedProblems.has(problemKey)) {
          const isSolved = await CodeforcesService.getProblemStatus(
            problem.contestId,
            problem.index,
            codeforcesHandle,
            1,
            50 // Check last 50 submissions
          );
          
          if (isSolved) {
            updatedSolved.add(problemKey);
            hasUpdates = true;
          }
        }
      }

      if (hasUpdates) {
        setSolvedProblems(updatedSolved);
      }
    };

    const intervalId = setInterval(checkProblemStatuses, 30000); // Check every 30 seconds
    return () => clearInterval(intervalId);
  }, [user, problems, solvedProblems]);

  // Timer countdown
  useEffect(() => {
    if (timeLeft <= 0) return;

    const timerId = setTimeout(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearTimeout(timerId);
  }, [timeLeft]);

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleBackClick = () => {
    navigate(-1);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-500 mx-auto mb-4" />
          <h2 className="text-xl font-medium text-gray-900 dark:text-white">Loading contest...</h2>
          <p className="text-gray-600 dark:text-gray-400">Please wait while we prepare your contest.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <button
          onClick={handleBackClick}
          className="flex items-center text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 mb-6"
        >
          <ArrowLeft className="h-5 w-5 mr-2" /> Back to contests
        </button>
        
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 p-4 rounded-lg">
          <h3 className="font-medium">Error loading contest</h3>
          <p className="mt-1">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-3 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={handleBackClick}
          className="flex items-center text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 mb-6"
        >
          <ArrowLeft className="h-5 w-5 mr-2" /> Back to contests
        </button>
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
              {`Contest #${id}`}
            </h1>
            {contest?.tags && (
              <div className="flex flex-wrap gap-2 mt-2">
                {contest.tags.map((tag) => (
                  <span 
                    key={tag} 
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex items-center bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-lg">
              <Clock className="h-5 w-5 mr-2 text-blue-500" />
              <span className="font-mono">{formatTime(timeLeft)}</span>
            </div>
            {user && (
              <div className="text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-md">
                CF: <span className="font-medium">{user.user_metadata?.codeforces_handle || user.email?.split('@')[0]}</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Problems
              <span className="ml-2 text-sm font-normal text-gray-500 dark:text-gray-400">
                ({solvedProblems.size} of {problems.length} solved)
              </span>
            </h2>
            
            {problems.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500 dark:text-gray-400">No problems available for this contest.</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {problems.map((problem, index) => {
                  const isSolved = solvedProblems.has(`${problem.contestId}${problem.index}`);
                  const problemUrl = `https://codeforces.com/problemset/problem/${problem.contestId}/${problem.index}`;
                  const contestUrl = `https://codeforces.com/contest/${problem.contestId}/problem/${problem.index}`;
                  
                  return (
                    <div 
                      key={`${problem.contestId}-${problem.index}`}
                      className={`group relative p-5 border rounded-xl transition-all transform hover:scale-[1.02] ${
                        isSolved 
                          ? 'border-green-200 dark:border-green-900/50 bg-green-50/50 dark:bg-green-900/5' 
                          : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700 bg-white dark:bg-gray-800/50 hover:bg-blue-50/50 dark:hover:bg-gray-700/50'
                      }`}
                    >
                      <div className="flex items-start">
                        <div className={`w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-full text-lg font-bold ${
                          isSolved 
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' 
                            : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                        } mr-4`}>
                          {String.fromCharCode(65 + index)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <a
                              href={problemUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-lg font-medium text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors line-clamp-1"
                              title={problem.name}
                            >
                              {problem.name}
                            </a>
                            {isSolved && (
                              <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                                <CheckCircle className="h-3.5 w-3.5 mr-1" />
                                Solved
                              </span>
                            )}
                          </div>
                          
                          <div className="mt-2 flex flex-wrap gap-2 items-center">
                            {problem.rating && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300">
                                Difficulty: {problem.rating}
                              </span>
                            )}
                            
                            {problem.timeLimitSeconds && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-300">
                                Time: {problem.timeLimitSeconds}s
                              </span>
                            )}
                            
                            {problem.solvedCount && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
                                {problem.solvedCount.toLocaleString()} solved
                              </span>
                            )}
                          </div>
                          
                          {problem.tags && problem.tags.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {problem.tags.map((tag) => (
                                <span 
                                  key={tag} 
                                  className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                          
                          <div className="mt-4 flex flex-wrap gap-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                            <a
                              href={problemUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                            >
                              <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                              View Problem
                            </a>
                            <a
                              href={`${problemUrl}#submit`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-xs font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                            >
                              Submit Solution
                            </a>
                            <a
                              href={contestUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 inline-flex items-center ml-auto"
                              title="View in contest"
                            >
                              Contest
                              <ExternalLink className="h-3 w-3 ml-1" />
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          
          <div className="bg-gray-50 dark:bg-gray-800/50 px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Problems will be automatically checked for submissions every 30 seconds.
            </div>
            <button
              onClick={() => {
                setIsRefreshing(true);
                window.location.reload();
              }}
              className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
              disabled={isRefreshing}
            >
              {isRefreshing ? (
                <span className="flex items-center">
                  <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                  Refreshing...
                </span>
              ) : 'Refresh Now'}
            </button>
          </div>
        </div>
        
        <div className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>Having issues? Contact support if you need assistance with the contest.</p>
        </div>
      </div>
    </div>
  );
};

export default ContestPage;
