import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader } from 'lucide-react';
import { Contest } from '../types';
import { supabase, isSupabaseConfigured, mockContests } from '../lib/supabase';

const ContestDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [contest, setContest] = useState<Contest | null>(null);
  const [problems, setProblems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [timer, setTimer] = useState<number | null>(null);
  const [timerEnded, setTimerEnded] = useState(false);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [solvedProblems, setSolvedProblems] = useState<Set<string>>(() => {
    const saved = localStorage.getItem('solvedProblems');
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });

  useEffect(() => {
    localStorage.setItem('solvedProblems', JSON.stringify(Array.from(solvedProblems)));
  }, [solvedProblems]);

  useEffect(() => {
    if (id) {
      loadContest();
      loadProblems(id);
    }
  }, [id]);

  useEffect(() => {
    if (contest && contest.time_limit) {
      setTimer(contest.time_limit * 60); // convert minutes to seconds
      setTimerEnded(false);
      setStarted(false);
      setPaused(false);
    }
  }, [contest]);

  useEffect(() => {
    if (!started || paused || timer === null || timerEnded) return;
    if (timer <= 0) {
      setTimerEnded(true);
      return;
    }
    const interval = setInterval(() => {
      setTimer((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => clearInterval(interval);
  }, [timer, timerEnded, started, paused]);

  const formatTime = (seconds: number | null) => {
    if (seconds === null) return '';
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Remove the TimerCircle SVG and use only the text timer

  const handleStartStop = () => {
    if (!started) {
      setStarted(true);
      setPaused(false);
    } else {
      setPaused((prev) => !prev);
    }
  };

  const handleEndContest = () => {
    setTimerEnded(true);
    setPaused(true);
  };

  const loadContest = async () => {
    try {
      let data;
      if (isSupabaseConfigured && supabase) {
        const result = await supabase
          .from('contests')
          .select('*')
          .eq('id', id)
          .single();
        data = result.data;
      } else {
        data = mockContests.find(contest => contest.id === id) || null;
      }
      if (data) {
        setContest(data);
      }
    } catch (error) {
      console.error('Error loading contest:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadProblems = async (contestId: string) => {
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase
          .from('problems')
          .select('*')
          .eq('contest_id', contestId);
        if (error) throw error;
        setProblems(data || []);
      } else {
        setProblems([]);
      }
    } catch (error) {
      console.error('Error loading problems:', error);
      setProblems([]);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="flex items-center space-x-3">
          <Loader className="w-6 h-6 animate-spin text-blue-500" />
          <span className="text-gray-600 dark:text-gray-400">Loading contest...</span>
        </div>
      </div>
    );
  }

  if (!contest) {
    return (
      <div className="container mx-auto px-4 py-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-blue-600 hover:text-blue-800 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Contests
        </button>
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-2">
            Contest not found
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            The requested contest could not be found or you don't have permission to view it.
          </p>
          <button
            onClick={() => navigate('/contests')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            View All Contests
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-blue-500 hover:text-blue-700 mb-6 font-medium"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Contests
      </button>
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-8 border border-gray-200 dark:border-none">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white tracking-wide">Contest Problems</h2>
          {contest && contest.time_limit && (
            <div className="flex items-center space-x-4 bg-blue-50 dark:bg-white/10 rounded-xl px-6 py-4 shadow-lg border border-blue-200 dark:border-blue-400/30">
              <span className={`font-mono text-2xl font-bold ${timerEnded ? 'text-red-500' : 'text-blue-700 dark:text-white'} drop-shadow-lg`}>
                {timerEnded ? 'Contest has ended' : formatTime(timer)}
              </span>
              <button
                onClick={handleStartStop}
                className={`px-5 py-2 rounded-xl font-semibold shadow transition-colors focus:outline-none text-lg ${!started ? 'bg-blue-600 hover:bg-blue-700 text-white' : paused ? 'bg-yellow-500 hover:bg-yellow-600 text-white' : 'bg-red-600 hover:bg-red-700 text-white'}`}
                disabled={timerEnded}
              >
                {!started ? 'Start' : paused ? 'Resume' : 'Pause'}
              </button>
              <button
                onClick={handleEndContest}
                className="px-5 py-2 rounded-xl font-semibold bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 hover:bg-gray-300 dark:hover:bg-gray-600 shadow transition-colors focus:outline-none text-lg"
                disabled={timerEnded}
              >
                End Contest
              </button>
            </div>
          )}
        </div>
        {timerEnded && (
          <div className="text-center text-2xl text-red-500 font-bold py-8">Contest has ended</div>
        )}
        <p className="text-lg text-gray-700 dark:text-gray-200 mb-8">
          Solve the problems below for this contest.
        </p>
        {problems.length === 0 ? (
          <div className="text-center text-gray-400">No problems found for this contest.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {problems.map((problem, idx) => {
              const problemKey = problem.id
                ? `${id}-${problem.id}`
                : `${id}-${problem.contestId ?? ''}-${problem.index ?? ''}`;
              const isSolved = solvedProblems.has(problemKey);
              return (
                <div
                  key={problem.id}
                  className={`relative group border-2 rounded-2xl p-6 shadow-lg transition-all duration-200 flex flex-col justify-between min-h-[200px] bg-gradient-to-br ${isSolved ? 'border-green-400 from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-900/10' : 'border-blue-200 from-blue-50 to-blue-100 dark:from-gray-800 dark:to-gray-900'} hover:border-blue-400 dark:hover:border-blue-400`}
                >
                  {/* Checkbox - top right */}
                  <div className="absolute top-4 right-4 flex items-center space-x-2 z-10">
                    <input
                      type="checkbox"
                      checked={isSolved}
                      onChange={() => {
                        setSolvedProblems(prev => {
                          const newSet = new Set(prev);
                          let solvedTimestamps: Record<string, number> = {};
                          try {
                            solvedTimestamps = JSON.parse(localStorage.getItem('solvedTimestamps') || '{}');
                          } catch { solvedTimestamps = {}; }
                          if (isSolved) {
                            newSet.delete(problemKey);
                            delete solvedTimestamps[problemKey];
                          } else {
                            newSet.add(problemKey);
                            solvedTimestamps[problemKey] = Date.now();
                          }
                          localStorage.setItem('solvedTimestamps', JSON.stringify(solvedTimestamps));
                          return newSet;
                        });
                      }}
                      id={`solved-checkbox-${problemKey}`}
                      className="accent-green-500 h-5 w-5 border-2 border-gray-300 rounded focus:ring-2 focus:ring-green-400 transition-all bg-white dark:bg-gray-800 shadow-sm"
                    />
                    <label htmlFor={`solved-checkbox-${problemKey}`} className="text-sm font-semibold text-green-600 dark:text-green-300 select-none">
                      Solved
                    </label>
                  </div>
                  {/* Problem index badge */}
                  <div className={`w-10 h-10 flex items-center justify-center rounded-full text-lg font-bold mb-4 shadow-md ${isSolved ? 'bg-green-500 text-white' : 'bg-blue-500 text-white'} transition-all`}>
                    {String.fromCharCode(65 + idx)}
                  </div>
                  {/* Problem name */}
                  <h3 className="font-semibold text-xl text-gray-900 dark:text-white mb-2 line-clamp-2">{problem.name}</h3>
                  {/* Rating and tags */}
                  <div className="mb-3 flex flex-wrap gap-2 items-center">
                    {problem.rating && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300">
                        {problem.rating}
                      </span>
                    )}
                    {problem.tags && problem.tags.slice(0, 3).map((tag: string) => (
                      <span key={tag} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200">
                        {tag}
                      </span>
                    ))}
                    {problem.tags && problem.tags.length > 3 && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200">
                        +{problem.tags.length - 3} more
                      </span>
                    )}
                  </div>
                  {/* Solve button */}
                  <a
                    href={problem.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow transition-colors text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    Solve
                  </a>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ContestDetail;