import React, { useState, useEffect } from 'react';
import { UserCircle, User, Save, TrendingUp } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Settings: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [cfHandle, setCfHandle] = useState('');
  const [cfHandleInput, setCfHandleInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [error, setError] = useState('');
  const [cfRating, setCfRating] = useState<string | number>('—');
  const [cfMaxRating, setCfMaxRating] = useState<string | number>('—');
  const [cfRank, setCfRank] = useState<string>('—');
  const [cfLoading, setCfLoading] = useState(false);
  const [cfError, setCfError] = useState('');

  // Load user info on mount or when user changes
  useEffect(() => {
    if (user) {
      setDisplayName(user.user_metadata?.full_name || '');
      setCfHandle(user.user_metadata?.codeforces_handle || '');
      setCfHandleInput(user.user_metadata?.codeforces_handle || '');
    }
  }, [user]);

  // Fetch Codeforces rating when handle changes
  useEffect(() => {
    if (!cfHandle) {
      setCfRating('—');
      setCfMaxRating('—');
      setCfRank('—');
      setCfError('');
      return;
    }
    setCfLoading(true);
    setCfError('');
    fetch(`https://codeforces.com/api/user.info?handles=${cfHandle}`)
      .then(res => res.json())
      .then(async data => {
        if (data.status === 'OK') {
          const info = data.result[0];
          const rating = info.rating ?? 'Unrated';
          const maxRating = info.maxRating ?? 'Unrated';
          const rank = info.rank ? info.rank.charAt(0).toUpperCase() + info.rank.slice(1) : 'Unknown';
          setCfRating(rating);
          setCfMaxRating(maxRating);
          setCfRank(rank);
          // Save to user metadata if changed
          if (
            user &&
            (user.user_metadata?.codeforces_rating !== rating ||
             user.user_metadata?.codeforces_maxRating !== maxRating ||
             user.user_metadata?.codeforces_rank !== rank)
          ) {
            await updateUser({ data: {
              codeforces_rating: rating,
              codeforces_maxRating: maxRating,
              codeforces_rank: rank
            }});
          }
        } else {
          setCfRating('—');
          setCfMaxRating('—');
          setCfRank('—');
          setCfError(data.comment || 'Could not fetch Codeforces info');
        }
      })
      .catch(() => {
        setCfRating('—');
        setCfMaxRating('—');
        setCfRank('—');
        setCfError('Could not fetch Codeforces info');
      })
      .finally(() => setCfLoading(false));
  }, [cfHandle, user, updateUser]);

  const handleSave = async () => {
    setIsSaving(true);
    setError('');
    setSaveMsg('');
    try {
      const { error } = await updateUser({ data: { full_name: displayName, codeforces_handle: cfHandleInput } });
      if (error) throw error;
      setCfHandle(cfHandleInput);
      setSaveMsg('Settings saved!');
      setTimeout(() => setSaveMsg(''), 2000);
    } catch (err) {
      setError('Failed to save settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 w-full">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 flex items-center gap-3">
        <UserCircle className="w-8 h-8 text-blue-500" /> Settings
      </h1>

      {/* Account Settings */}
      <section className="bg-white dark:bg-gray-900 rounded-xl shadow p-6 mb-10 border border-gray-100 dark:border-gray-800">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
          <User className="w-6 h-6 text-blue-400" /> Account Settings
        </h2>
        <div className="flex flex-col gap-6">
          {/* Username (email) */}
          <div className="flex flex-col md:flex-row md:items-center gap-2">
            <span className="w-40 text-gray-600 dark:text-gray-400 font-medium">Username</span>
            <span className="text-base font-semibold text-gray-900 dark:text-white">{user?.email || '-'}</span>
          </div>
          {/* Display Name */}
          <div className="flex flex-col md:flex-row md:items-center gap-2">
            <label htmlFor="displayName" className="w-40 text-gray-600 dark:text-gray-400 font-medium">Display Name</label>
            <input
              id="displayName"
              type="text"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-400 focus:outline-none"
              placeholder="Enter display name"
            />
          </div>
          {/* Codeforces Handle */}
          <div className="flex flex-col md:flex-row md:items-center gap-2">
            <label htmlFor="cfHandle" className="w-40 text-gray-600 dark:text-gray-400 font-medium">Codeforces Handle</label>
            <input
              id="cfHandle"
              type="text"
              value={cfHandleInput}
              onChange={e => setCfHandleInput(e.target.value)}
              className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-400 focus:outline-none"
              placeholder="Enter Codeforces handle"
            />
            <button
              onClick={handleSave}
              disabled={isSaving || (cfHandleInput === cfHandle && displayName === (user?.user_metadata?.full_name || ''))}
              className={`ml-2 px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition-colors
                ${isSaving || (cfHandleInput === cfHandle && displayName === (user?.user_metadata?.full_name || ''))
                  ? 'bg-blue-300 dark:bg-blue-800 text-white cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Saving...' : 'Save'}
            </button>
            {saveMsg && <span className="ml-3 text-green-600 dark:text-green-400 text-sm font-medium">{saveMsg}</span>}
            {error && <span className="ml-3 text-red-600 dark:text-red-400 text-sm font-medium">{error}</span>}
          </div>
          {/* Codeforces Rating (live) */}
          <div className="flex flex-col md:flex-row md:items-center gap-2">
            <span className="w-40 text-gray-600 dark:text-gray-400 font-medium">Codeforces Rating</span>
            <span className="inline-flex flex-col md:flex-row md:items-center gap-2 text-base font-semibold text-purple-700 dark:text-purple-300">
              <TrendingUp className="w-5 h-5" />
              {cfLoading ? <span className="animate-pulse">Loading...</span> : cfRating}
              {cfRank !== '—' && (
                <span className="ml-2 px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-xs font-medium">{cfRank}</span>
              )}
              {cfMaxRating !== '—' && (
                <span className="ml-2 px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-200 text-xs font-medium">Max: {cfMaxRating}</span>
              )}
            </span>
            {cfError && <span className="ml-3 text-red-600 dark:text-red-400 text-sm font-medium">{cfError}</span>}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Settings; 