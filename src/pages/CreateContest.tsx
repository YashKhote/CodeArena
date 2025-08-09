import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ContestForm from '../components/Contest/ContestForm';
import { ContestSettings } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';
import ContestService from '../services/contestService';

interface Team {
  _id: string;
  name: string;
  members: string[];
}

const CreateContest: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Teams functionality is currently not implemented in the backend
  const teams: Team[] = [];
  const isLoadingTeams = false;

  const handleContestCreate = async (settings: ContestSettings, name: string) => {
    if (!user) {
      setError('You must be logged in to create a contest');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      // Add default values for required settings
      const contestSettings: ContestSettings = {
        ...settings,
        codeforcesId1: settings.codeforcesId1 || '',
        codeforcesId2: settings.codeforcesId2 || '',
        codeforcesId3: settings.codeforcesId3 || '',
        problemCount: settings.problemCount || 5,
        minRating: settings.minRating || 800,
        maxRating: settings.maxRating || 2000,
        timeLimit: settings.timeLimit || 120,
        tags: settings.tags || [],
        contestantType: settings.contestantType || 'Individual',
        startsIn: settings.startsIn || 'Immediately',
        startYear: settings.startYear || '2022',
        chooseDifficulty: settings.chooseDifficulty || 'false',
        diffArr: settings.diffArr || [],
        allowVirtual: settings.allowVirtual || false,
        allowUpsolving: settings.allowUpsolving || true,
        startTime: new Date().toISOString(),
        endTime: new Date(Date.now() + (settings.timeLimit || 120) * 60 * 1000).toISOString(),
        shuffleOrder: settings.shuffleOrder !== undefined ? settings.shuffleOrder : true
      };

      // Create the contest using the contest service
      const result = await ContestService.createContest(name, contestSettings, user.id);
      
      if (!result.success || !result.data) {
        throw new Error(result.error?.message || 'Failed to create contest');
      }
      
      const contestDataResult = result.data;

      toast.success('Contest created successfully!');
      navigate(`/contests/${contestDataResult.id}`);
    } catch (err) {
      console.error('Error creating contest:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to create contest';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      <ContestForm 
        onSubmit={handleContestCreate} 
        isSubmitting={isLoading}
        teams={teams}
        isLoadingTeams={isLoadingTeams}
      />
    </div>
  );
};

export default CreateContest;