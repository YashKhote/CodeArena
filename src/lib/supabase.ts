import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if Supabase is properly configured
export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey && 
  supabaseUrl !== 'https://your-project-id.supabase.co' && 
  supabaseAnonKey !== 'your-anon-key');

// Create Supabase client only if properly configured
export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

// Mock data for demo mode
export const mockContests = [
  {
    id: '1',
    name: 'Demo Contest 1',
    description: 'A sample contest with mixed difficulty problems',
    problems: [
      {
        contestId: 1000,
        index: 'A',
        name: 'A+B Problem',
        type: 'PROGRAMMING',
        rating: 800,
        tags: ['math', 'implementation']
      },
      {
        contestId: 1000,
        index: 'B',
        name: 'Queue at the School',
        type: 'PROGRAMMING',
        rating: 900,
        tags: ['implementation', 'constructive algorithms']
      }
    ],
    settings: {
      minRating: 800,
      maxRating: 1200,
      problemCount: 2,
      tags: []
    },
    created_at: new Date().toISOString(),
    user_id: 'demo_user'
  }
];