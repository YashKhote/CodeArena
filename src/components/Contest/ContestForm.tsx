import React, { useState } from 'react';
import { ContestSettings } from '../../types';
import { Loader2 } from 'lucide-react';

interface Team {
  _id: string;
  name: string;
  members: string[];
}

interface ContestFormProps {
  onSubmit: (settings: ContestSettings, name: string) => Promise<void>;
  isSubmitting: boolean;
  teams: Team[];
  isLoadingTeams: boolean;
}

const ContestForm: React.FC<ContestFormProps> = ({
  onSubmit,
  isSubmitting,
  teams = [],
  isLoadingTeams,
}) => {
  const [contestName, setContestName] = useState('');
  const [settings, setSettings] = useState<ContestSettings>({
    contestName: '',
    problemCount: 5,
    timeLimit: 60,
    minRating: 1200,
    maxRating: 1800,
    chooseDifficulty: 'false',
    tags: [],
    shuffleOrder: true,
    startYear: '2022',
    contestantType: 'Individual',
    codeforcesId1: '',
    codeforcesId2: '',
    codeforcesId3: '',
    startsIn: 'Immediately',
    allowVirtual: false,
    allowUpsolving: true,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contestName.trim()) {
      alert('Please enter a contest name');
      return;
    }
    onSubmit(settings, contestName);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-lg mt-8">
      <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-white text-center">Create New Contest</h1>
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Contest Name */}
        <div>
          <label htmlFor="contestName" className="block text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Contest Name
          </label>
          <input
            type="text"
            id="contestName"
            value={contestName}
            onChange={(e) => setContestName(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-gray-400 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white px-4 py-3 focus:border-blue-500 focus:ring-blue-500 text-lg shadow-sm"
            required
          />
        </div>

        {/* Problem Settings */}
        <div className="space-y-6">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Problem Settings</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="problemCount" className="block text-md font-medium text-gray-900 dark:text-white mb-1">
                Number of Problems
              </label>
              <input
                type="number"
                id="problemCount"
                name="problemCount"
                min="1"
                max="10"
                value={settings.problemCount}
                onChange={handleInputChange}
                className="block w-full rounded-lg border border-gray-400 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 focus:border-blue-500 focus:ring-blue-500 text-md shadow-sm"
              />
            </div>
            <div>
              <label htmlFor="timeLimit" className="block text-md font-medium text-gray-900 dark:text-white mb-1">
                Time Limit (minutes)
              </label>
              <input
                type="number"
                id="timeLimit"
                name="timeLimit"
                min="1"
                value={settings.timeLimit}
                onChange={handleInputChange}
                className="block w-full rounded-lg border border-gray-400 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 focus:border-blue-500 focus:ring-blue-500 text-md shadow-sm"
              />
            </div>
            <div>
              <label htmlFor="minRating" className="block text-md font-medium text-gray-900 dark:text-white mb-1">
                Minimum Difficulty
              </label>
              <input
                type="number"
                id="minRating"
                name="minRating"
                min="800"
                max="3500"
                step="100"
                value={settings.minRating}
                onChange={handleInputChange}
                className="block w-full rounded-lg border border-gray-400 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 focus:border-blue-500 focus:ring-blue-500 text-md shadow-sm"
              />
            </div>
            <div>
              <label htmlFor="maxRating" className="block text-md font-medium text-gray-900 dark:text-white mb-1">
                Maximum Difficulty
              </label>
              <input
                type="number"
                id="maxRating"
                name="maxRating"
                min="800"
                max="3500"
                step="100"
                value={settings.maxRating}
                onChange={handleInputChange}
                className="block w-full rounded-lg border border-gray-400 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 focus:border-blue-500 focus:ring-blue-500 text-md shadow-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-md font-medium text-gray-900 dark:text-white mb-2">
              Problem Tags (select at least one)
            </label>
            <div className="flex flex-wrap gap-3">
              {['greedy', 'implementation', 'math', 'dp', 'graphs', 'trees', 'sortings', 'binary search', 'brute force', 'data structures'].map(tag => (
                <label key={tag} className="inline-flex items-center text-gray-900 dark:text-white bg-gray-200 dark:bg-gray-700 px-3 py-1 rounded-lg cursor-pointer">
                  <input
                    type="checkbox"
                    name="tags"
                    value={tag}
                    checked={settings.tags.includes(tag)}
                    onChange={(e) => {
                      const { checked, value } = e.target;
                      setSettings(prev => ({
                        ...prev,
                        tags: checked
                          ? [...prev.tags, value]
                          : prev.tags.filter(t => t !== value)
                      }));
                    }}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mr-2"
                  />
                  <span>{tag}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Contest Options */}
        <div className="space-y-6">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Contest Options</h3>
          <div className="flex flex-col md:flex-row md:space-x-8 gap-4">
            <label className="flex items-center text-gray-900 dark:text-white">
              <input
                type="checkbox"
                name="shuffleOrder"
                checked={settings.shuffleOrder}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mr-2"
              />
              Shuffle problem order
            </label>
            <label className="flex items-center text-gray-900 dark:text-white">
              <input
                type="checkbox"
                name="allowVirtual"
                checked={settings.allowVirtual}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mr-2"
              />
              Allow virtual participation
            </label>
            <label className="flex items-center text-gray-900 dark:text-white">
              <input
                type="checkbox"
                name="allowUpsolving"
                checked={settings.allowUpsolving}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mr-2"
              />
              Allow upsolving after contest
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="startYear" className="block text-md font-medium text-gray-900 dark:text-white mb-1">
                Start Year
              </label>
              <select
                id="startYear"
                name="startYear"
                value={settings.startYear}
                onChange={handleInputChange}
                className="block w-full rounded-lg border border-gray-400 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 focus:border-blue-500 focus:ring-blue-500 text-md shadow-sm"
              >
                {[2018, 2019, 2020, 2021, 2022].map(year => (
                  <option key={year} value={String(year)}>{year}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="startsIn" className="block text-md font-medium text-gray-900 dark:text-white mb-1">
                Contest Starts
              </label>
              <select
                id="startsIn"
                name="startsIn"
                value={settings.startsIn}
                onChange={handleInputChange}
                className="block w-full rounded-lg border border-gray-400 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 focus:border-blue-500 focus:ring-blue-500 text-md shadow-sm"
              >
                <option value="Immediately">Immediately</option>
                <option value="5">In 5 minutes</option>
                <option value="10">In 10 minutes</option>
                <option value="15">In 15 minutes</option>
                <option value="30">In 30 minutes</option>
                <option value="60">In 1 hour</option>
              </select>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-6 flex justify-center">
          <button
            type="submit"
            disabled={isSubmitting || settings.tags.length === 0}
            className={`inline-flex justify-center py-3 px-8 border border-transparent shadow-lg text-lg font-bold rounded-xl text-white ${
              isSubmitting || settings.tags.length === 0
                ? 'bg-indigo-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin -ml-1 mr-2 h-6 w-6 text-white" />
                Creating...
              </>
            ) : (
              'Create Contest'
            )}
          </button>
        </div>
        {/* {settings.tags.length === 0 && (
          // <p className="mt-2 text-md text-red-400 text-center">Please select at least one problem tag</p>
        )} */}
      </form>
    </div>
  );
};

export default ContestForm;
