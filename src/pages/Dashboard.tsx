import React, { useState, useEffect } from 'react';
import { Trophy, Plus, TrendingUp, Calendar, Target} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Contest } from '../types';
import { supabase } from '../lib/supabase';
import { isSupabaseConfigured, mockContests } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [contests, setContests] = useState<Contest[]>([]);
  const [stats, setStats] = useState({
    totalContests: 0,
    totalProblems: 0,
    completedProblems: 0,
    averageRating: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      let contestsData;
      
      if (isSupabaseConfigured && supabase) {
        // Load contests from Supabase
        const { data } = await supabase
          .from('contests')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(6);
        contestsData = data;
      } else {
        // Use mock data when Supabase is not configured
        contestsData = mockContests;
      }

      if (contestsData) {
        setContests(contestsData);

        // Sum of all problems from all contests (like Analytics Per-Contest Breakdown)
        let totalProblems = 0;
        contestsData.forEach((contest) => {
          // Use the same logic as the contest cards for consistency
          const contestProblems = contest.num_questions ?? contest.settings?.problemCount ?? 0;
          totalProblems += contestProblems;
        });

        // Calculate average rating from all problems
        let allProblems: any[] = [];
        contestsData.forEach((contest) => {
          if (Array.isArray(contest.problems) && contest.problems.length > 0) {
            allProblems = allProblems.concat(contest.problems);
          }
        });
        const ratedProblems = allProblems.filter(p => typeof p.rating === 'number');
        const avgRating = ratedProblems.length > 0
          ? Math.round(ratedProblems.reduce((sum, p) => sum + p.rating, 0) / ratedProblems.length)
          : 0;

        setStats({
          totalContests: contestsData.length,
          totalProblems,
          completedProblems: 0, // Will be calculated from submissions if needed
          averageRating: avgRating,
        });
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const codeforcesRating = user?.user_metadata?.codeforces_rating ?? '—';
  const codeforcesRank = user?.user_metadata?.codeforces_rank ?? '';
  const codeforcesMaxRating = user?.user_metadata?.codeforces_maxRating ?? '';

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-96 space-y-4">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-500 dark:text-gray-400">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Welcome back! Track your coding contest progress.
          </p>
        </div>
        <button
          onClick={() => navigate('/create')}
          className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition-colors flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>New Contest</span>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-6 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Contests</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalContests}</p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Trophy className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        {/* Total Problems Card */}
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-6 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Problems</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalProblems}</p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <Target className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        {/* Codeforces Rating Card - Simple and Consistent */}
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-6 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Codeforces Rating</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-2xl font-bold text-gray-900 dark:text-white">{codeforcesRating}</span>
                {codeforcesRank && (
                  <span className="px-2 py-0.5 rounded bg-blue-500 text-white text-xs font-semibold ml-2">{codeforcesRank.charAt(0).toUpperCase() + codeforcesRank.slice(1)}</span>
                )}
              </div>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Contests */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-100 dark:border-gray-800">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Recent Contests</h2>
            <button
              onClick={() => navigate('/contests')}
              className="text-blue-500 hover:text-blue-600 font-medium"
            >
              View All
            </button>
          </div>
        </div>
        
        {contests.length === 0 ? (
          <div className="p-12 text-center">
            <Trophy className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No contests yet</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Create your first coding contest to get started
            </p>
            <button
              onClick={() => navigate('/create')}
              className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition-colors"
            >
              Create Contest
            </button>
          </div>
        ) : (
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {contests.map((contest) => (
                <div
                  key={contest.id}
                  className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-all"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                          <Trophy className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white">{contest.name}</h3>
                          <p className="text-gray-500 dark:text-gray-400">
                            {contest.description || 'Custom Codeforces Contest'}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => navigate(`/contests/${contest.id}`)}
                        className="ml-4 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow transition-colors"
                      >
                        View
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="bg-gray-200 dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col justify-center">
                        <div className="flex items-center space-x-2 mb-1">
                          <Target className="w-4 h-4 text-green-500" />
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Problems</span>
                        </div>
                        <span className="text-xl font-bold text-gray-800 dark:text-white">{contest.num_questions ?? contest.settings?.problemCount ?? 0}</span>
                      </div>
                      <div className="bg-gray-200 dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col justify-center">
                        <div className="flex items-center space-x-2 mb-1">
                          <Target className="w-4 h-4 text-blue-500" />
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Rating</span>
                        </div>
                        <span className="text-xl font-bold text-gray-800 dark:text-white">
                          {contest.lower_difficulty ?? contest.settings?.minRating ?? '-'}
                          {contest.lower_difficulty || contest.settings?.minRating ?
                            ` - ${contest.upper_difficulty ?? contest.settings?.maxRating ?? '-'}` :
                            ''}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-400">
                      <Calendar className="w-4 h-4" />
                      <span>Created {new Date(contest.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;