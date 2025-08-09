import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import ProblemFetcher from '../components/ProblemFetcher';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { toast } from 'react-hot-toast';
import { Contest } from '../types';

const PracticePage = () => {
  const { contestId } = useParams<{ contestId: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('recommended');
  const [contest, setContest] = useState<Contest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchContest = async () => {
      if (!contestId) {
        setError('No contest ID provided');
        setLoading(false);
        return;
      }

      if (!isSupabaseConfigured || !supabase) {
        setError('Supabase is not configured');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('contests')
          .select('*')
          .eq('id', contestId)
          .single();

        if (error) throw error;
        setContest(data);
      } catch (err) {
        console.error('Error fetching contest:', err);
        setError('Failed to load contest data');
        toast.error('Failed to load contest data');
      } finally {
        setLoading(false);
      }
    };

    fetchContest();
  }, [contestId]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Practice</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Solve problems to improve your coding skills
            </p>
          </div>
          <Button onClick={() => navigate('/contests')} variant="outline">
            View Contests
          </Button>
        </div>

        <Tabs 
          value={activeTab} 
          onValueChange={setActiveTab}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2 max-w-md mb-6">
            <TabsTrigger value="recommended">Recommended</TabsTrigger>
            <TabsTrigger value="browse">Browse All</TabsTrigger>
          </TabsList>

          <TabsContent value="recommended">
            <Card>
              <CardHeader>
                <CardTitle>Recommended Problems</CardTitle>
                <CardDescription>
                  Problems tailored to your skill level and preferences
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex justify-center items-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                  </div>
                ) : error ? (
                  <div className="text-red-500 text-center py-4">{error}</div>
                ) : contest ? (
                  <ProblemFetcher 
                    contestSettings={{
                      minRating: contest.min_rating || 800,
                      maxRating: contest.max_rating || 2000,
                      tags: contest.tags || [],
                      problemCount: contest.problem_count || 5
                    }} 
                  />
                ) : (
                  <div className="text-center py-4">No contest data available</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="browse">
            <Card>
              <CardHeader>
                <CardTitle>Browse Problems</CardTitle>
                <CardDescription>
                  Explore problems by tags and difficulty
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <p className="text-gray-500 dark:text-gray-400">
                    Browse all problems feature coming soon!
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default PracticePage;
