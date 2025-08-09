import React from 'react';
import { ExternalLink, CheckCircle } from 'lucide-react';
import { CodeforcesProblem } from '../../types';
import { CodeforcesAPI } from '../../lib/codeforces';

interface ProblemCardProps {
  problem: CodeforcesProblem;
  index: number;
  isCompleted?: boolean;
  onMarkComplete?: () => void;
}

const ProblemCard: React.FC<ProblemCardProps> = ({
  problem,
  index,
  isCompleted = false,
  onMarkComplete
}) => {
  const getRatingColor = (rating?: number) => {
    if (!rating) return 'text-gray-500';
    if (rating < 1200) return 'text-green-500';
    if (rating < 1600) return 'text-blue-500';
    if (rating < 2000) return 'text-yellow-500';
    if (rating < 2400) return 'text-orange-500';
    return 'text-red-500';
  };

  const handleOpenProblem = () => {
    window.open(CodeforcesAPI.getProblemUrl(problem), '_blank');
  };

  return (
    <div className={`bg-white dark:bg-gray-900 rounded-xl border-2 transition-all duration-200 ${
      isCompleted 
        ? 'border-green-500 shadow-green-100 dark:shadow-green-900/20' 
        : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600'
    } shadow-lg hover:shadow-xl relative`}>
      {/* Solved Checkbox - top right */}
      <div className="absolute top-4 right-4 flex items-center z-10">
        <input
          type="checkbox"
          checked={isCompleted}
          onChange={onMarkComplete}
          id={`solved-checkbox-${problem.contestId}-${problem.index}`}
          className="mr-2 h-6 w-6 text-green-600 focus:ring-green-500 border-gray-300 rounded bg-white dark:bg-gray-800"
        />
        <label htmlFor={`solved-checkbox-${problem.contestId}-${problem.index}`} className="text-base font-bold text-green-700 dark:text-green-300 select-none">
          Solved
        </label>
      </div>
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
              isCompleted ? 'bg-green-500' : 'bg-blue-500'
            }`}>
              {isCompleted ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                String.fromCharCode(65 + index)
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {problem.name}
              </h3>
              <div className="flex items-center space-x-2 text-sm">
                <span className="text-gray-500 dark:text-gray-400">
                  {problem.contestId}{problem.index}
                </span>
                {problem.rating && (
                  <>
                    <span className="text-gray-400">•</span>
                    <span className={`font-medium ${getRatingColor(problem.rating)}`}>
                      {problem.rating}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
          
          {isCompleted && (
            <div className="text-green-500">
              <CheckCircle className="w-6 h-6" />
            </div>
          )}
        </div>

        <div className="mb-4">
          <div className="flex flex-wrap gap-2">
            {problem.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-md"
              >
                {tag}
              </span>
            ))}
            {problem.tags.length > 4 && (
              <span className="px-2 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-md">
                +{problem.tags.length - 4} more
              </span>
            )}
          </div>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={handleOpenProblem}
            className="flex-1 py-2 px-4 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors flex items-center justify-center space-x-2"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Solve Problem</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProblemCard;