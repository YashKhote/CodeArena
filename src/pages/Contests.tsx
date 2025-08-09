import React, { useState, useEffect } from 'react';
import { Trophy, Calendar, Target, Plus, Loader } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Contest } from '../types';
import { supabase, isSupabaseConfigured, mockContests } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import ContestService from '../services/contestService';

const Contests: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [contests, setContests] = useState<Contest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadContests();
  }, []);

  const loadContests = async () => {
    try {
      let data;
      
      if (isSupabaseConfigured && supabase && user) {
        const { data: contestData, error } = await supabase
          .from('contests')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
          
        if (error) throw error;
        data = contestData;
      } else {
        // Use mock data when Supabase is not configured or user is not logged in
        data = mockContests;
      }

      if (data) {
        setContests(data);
      }
    } catch (error) {
      console.error('Error loading contests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (contestId: string) => {
    if (!window.confirm('Are you sure you want to delete this contest? This action cannot be undone.')) return;
    const result = await ContestService.deleteContest(contestId);
    if (result.success) {
      setContests((prev) => prev.filter((c) => c.id !== contestId));
    } else {
      alert('Failed to delete contest. ' + (result.error || ''));
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-96 space-y-4">
        <Loader className="w-8 h-8 animate-spin text-blue-500" />
        <p className="text-gray-500 dark:text-gray-400">Loading your contests...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Contests</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            All your created coding contests in one place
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

      {contests.length === 0 ? (
        <div className="text-center py-12">
          <Trophy className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">No contests yet</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Create your first coding contest to start practicing with Codeforces problems
          </p>
          <button
            onClick={() => navigate('/create')}
            className="px-8 py-4 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition-colors"
          >
            Create Your First Contest
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {contests.map((contest) => (
            <div
              key={contest.id}
              className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-all cursor-pointer"
              onClick={() => navigate(`/contests/${contest.id}`)}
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
                    onClick={e => { e.stopPropagation(); handleDelete(contest.id); }}
                    className="ml-4 px-3 py-1.5 text-xs font-semibold rounded-lg shadow border border-red-300 dark:border-red-700 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800 transition-colors"
                  >
                    Delete
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-gray-200 dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col justify-center">
                    <div className="flex items-center space-x-2 mb-1">
                      <Target className="w-4 h-4 text-green-500" />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Problems</span>
                    </div>
                    <span className="text-xl font-bold text-gray-800 dark:text-white">
                      {contest.num_questions ?? contest.settings?.problemCount ?? 0}
                    </span>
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

                <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4" />
                    <span>Created {new Date(contest.created_at).toLocaleDateString()}</span>
                  </div>
                  
                  {contest.settings?.tags && contest.settings.tags.length > 0 && (
                    <div className="flex items-center space-x-2">
                      <span>{contest.settings.tags.length} tags</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Contests;