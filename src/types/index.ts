export interface ProblemWithLink extends Omit<CodeforcesProblem, 'contestId' | 'index'> {
  contestId: number;
  index: string;
  link: string;
}

export interface CodeforcesProblem {
  contestId: number;
  index: string;
  name: string;
  type?: string;
  points?: number;
  rating?: number;
  tags: string[];
  solvedCount?: number;
  timeLimitSeconds?: number;
  memoryLimitBytes?: number;
}

export interface Contest {
  id: string;
  name: string;
  description?: string;
  problems: CodeforcesProblem[];
  created_at: string;
  updated_at?: string;
  user_id: string;
  settings: ContestSettings;
  is_public?: boolean;
  min_rating?: number;
  max_rating?: number;
  tags?: string[];
  problem_count?: number;
  time_limit?: number;
  contestant_type?: string;
  starts_in?: string;
  start_year?: string;
  choose_difficulty?: string | boolean;
  diff_arr?: number[];
  allow_virtual?: boolean;
  allow_upsolving?: boolean;
  start_time?: string;
  end_time?: string;
  shuffle_order?: boolean;
  lower_difficulty?: number;
  upper_difficulty?: number;
  num_questions?: number;
}

export interface ContestSettings {
  // Basic settings
  contestName: string;
  problemCount: number;
  timeLimit: number;
  
  // Difficulty settings
  minRating: number;
  maxRating: number;
  chooseDifficulty: 'true' | 'false' | 'distributeRandomly';
  diffArr?: number[];
  
  // Problem selection
  tags: string[];
  shuffleOrder: boolean;
  startYear: '2018' | '2019' | '2020' | '2021' | '2022';
  
  // Contestants
  contestantType: 'Individual' | 'Team';
  codeforcesId1: string;
  codeforcesId2?: string;
  codeforcesId3?: string;
  selectedTeam?: string;
  
  // Timing
  startsIn: 'Immediately' | '5' | '10' | '15' | '30' | '60';
  
  // Additional options
  allowVirtual: boolean;
  allowUpsolving: boolean;
  startTime: string; // ISO date string
  endTime: string;   // ISO date string
}

export interface UserSubmission {
  id: string;
  contest_id: string;
  problem_id: string; // Format: "contestId_index" (e.g., "4_A")
  user_id: string;
  status: 'pending' | 'accepted' | 'wrong_answer' | 'compilation_error' | 'time_limit_exceeded' | 'runtime_error';
  submitted_at: string;
  code?: string;
  language?: string;
  execution_time?: number; // in ms
  memory_used?: number;    // in KB
  test_cases_passed?: number;
  total_test_cases?: number;
}

export interface ContestProblem {
  id: string;
  contest_id: string;
  problem_data: CodeforcesProblem;
  order_index: number;
  points?: number;
  is_required?: boolean;
}

export interface User {
  id: string;
  email: string;
  username: string;
  full_name?: string;
  avatar_url?: string;
  codeforces_handle?: string;
  created_at: string;
  updated_at: string;
}

export interface ContestParticipant {
  user_id: string;
  contest_id: string;
  joined_at: string;
  is_owner: boolean;
  user: User;
}

export interface UserPreferences {
  user_id: string;
  tags: string[];
  min_rating: number;
  max_rating: number;
  problem_count: number;
  created_at?: string;
  updated_at?: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: {
    message: string;
    code?: string;
    details?: unknown;
  };
  success: boolean;
}