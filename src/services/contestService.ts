import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Contest, ContestSettings, ApiResponse } from '../types';
// import { CodeforcesAPI } from '../lib/codeforces';

class ContestService {
  /**
   * Creates a new contest with the specified settings and problems
   */
  static async createContest(
    name: string,
    settings: ContestSettings,
    userId: string
  ): Promise<ApiResponse<Contest & { problems: any[] }>> {
    if (!isSupabaseConfigured || !supabase) {
      return this.createMockContest(name, settings, userId);
    }

    try {
      // Create the contest in the database
      const payload = {
        name,
        codeforces_id1: settings.codeforcesId1,
        codeforces_id2: settings.codeforcesId2 || null,
        codeforces_id3: settings.codeforcesId3 || null,
        num_questions: settings.problemCount,
        lower_difficulty: settings.minRating,
        upper_difficulty: settings.maxRating,
        time_limit: settings.timeLimit,
        tags: settings.tags,
        contestant_type: settings.contestantType,
        selected_team: settings.selectedTeam || null,
        starts_in: settings.startsIn,
        start_year: settings.startYear,
        choose_difficulty: settings.chooseDifficulty,
        diff_arr: settings.diffArr || null,
        user_id: userId,
      };

      const { data: contest, error: contestError } = await supabase
        .from('contests')
        .insert([payload])
        .select()
        .single();

      if (contestError) throw contestError;

      // Generate problems for the contest
      const problems = await import('../lib/codeforces').then(mod =>
        mod.CodeforcesAPI.getFilteredProblems(
          settings.minRating,
          settings.maxRating,
          settings.tags,
          settings.problemCount
        )
      );

      // Insert problems into the problems table
      if (problems && problems.length > 0) {
        const problemRows = problems.map((problem: any) => ({
          contest_id: contest.id,
          name: problem.name,
          url: `https://codeforces.com/problemset/problem/${problem.contestId}/${problem.index}`,
          rating: problem.rating,
          tags: problem.tags,
        }));
        await supabase.from('problems').insert(problemRows);
      }

      return { data: { ...contest, problems }, success: true };
    } catch (error) {
      console.error('Error creating contest:', error);
      return {
        error: {
          message: error instanceof Error ? error.message : 'Failed to create contest',
        },
        success: false,
      };
    }
  }

  /**
   * Gets a contest by ID
   */
  static async getContest(contestId: string): Promise<ApiResponse<Contest>> {
    if (!isSupabaseConfigured || !supabase) {
      return this.getMockContest(contestId);
    }

    try {
      const { data, error } = await supabase
        .from('contests')
        .select('*')
        .eq('id', contestId)
        .single();

      if (error) throw error;
      return { data, success: true };
    } catch (error) {
      console.error(`Error getting contest ${contestId}:`, error);
      return {
        error: {
          message: error instanceof Error ? error.message : 'Failed to fetch contest',
        },
        success: false,
      };
    }
  }

  /**
   * Gets all contests for a user
   */
  static async getUserContests(userId: string): Promise<ApiResponse<Contest[]>> {
    if (!isSupabaseConfigured || !supabase) {
      return this.getMockUserContests(userId);
    }

    try {
      const { data, error } = await supabase
        .from('contests')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { data, success: true };
    } catch (error) {
      console.error('Error fetching user contests:', error);
      return {
        error: {
          message: error instanceof Error ? error.message : 'Failed to fetch contests',
        },
        success: false,
      };
    }
  }

  /**
   * Permanently deletes a contest and its problems from the database
   */
  static async deleteContest(contestId: string): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured || !supabase) {
      return { success: false, error: 'Supabase client not initialized.' };
    }
    try {
      // Delete problems associated with the contest
      await supabase.from('problems').delete().eq('contest_id', contestId);
      // Delete the contest itself
      await supabase.from('contests').delete().eq('id', contestId);
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Failed to delete contest.' };
    }
  }

  // Mock data and methods for demo/offline mode
  private static async createMockContest(
    name: string,
    settings: ContestSettings,
    userId: string
  ): Promise<ApiResponse<Contest>> {
    console.log('Demo mode: Creating mock contest');
    const mockContest: Contest = {
      id: `mock-${Date.now()}`,
      name,
      settings,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      user_id: userId,
      problems: [],
      is_public: true,
    };
    return { data: mockContest, success: true };
  }

  private static async getMockContest(contestId: string): Promise<ApiResponse<Contest>> {
    console.log('Demo mode: Returning mock contest');
    const mockContest: Contest = {
      id: contestId,
      name: 'Mock Contest',
      settings: {
        contestName: 'Mock Contest',
        problemCount: 5,
        timeLimit: 120,
        minRating: 1200,
        maxRating: 1800,
        chooseDifficulty: 'false',
        diffArr: [],
        tags: ['greedy', 'math'],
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
      },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      user_id: 'mock-user',
      problems: [],
      is_public: true,
    };
    return { data: mockContest, success: true };
  }

  private static async getMockUserContests(userId: string): Promise<ApiResponse<Contest[]>> {
    console.log('Demo mode: Returning mock user contests');
    const mockContests: Contest[] = [
      {
        id: 'mock-contest-1',
        name: 'Beginner Contest',
        settings: {
          contestName: 'Beginner Contest',
          problemCount: 5,
          timeLimit: 90,
          minRating: 800,
          maxRating: 1200,
          chooseDifficulty: 'false',
          diffArr: [],
          tags: ['implementation', 'math'],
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
          endTime: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        user_id: userId,
        problems: [],
        is_public: true,
      },
      {
        id: 'mock-contest-2',
        name: 'Intermediate Challenge',
        settings: {
          contestName: 'Intermediate Challenge',
          problemCount: 5,
          timeLimit: 120,
          minRating: 1400,
          maxRating: 1800,
          chooseDifficulty: 'false',
          diffArr: [],
          tags: ['greedy', 'dp', 'graphs'],
          shuffleOrder: true,
          startYear: '2022',
          contestantType: 'Individual',
          codeforcesId1: '',
          codeforcesId2: '',
          codeforcesId3: '',
          startsIn: 'Immediately',
          allowVirtual: false,
          allowUpsolving: true,
          startTime: new Date(Date.now() - 86400000).toISOString(),
          endTime: new Date(Date.now() - 86400000 + 120 * 60 * 1000).toISOString(),
        },
        created_at: new Date(Date.now() - 86400000).toISOString(),
        updated_at: new Date(Date.now() - 86400000).toISOString(),
        user_id: userId,
        problems: [],
        is_public: true,
      },
    ];
    return { data: mockContests, success: true };
  }
}

export default ContestService;
