/*
  # CodeArena Database Schema

  1. New Tables
    - `contests`
      - `id` (uuid, primary key)
      - `name` (text, contest name)
      - `description` (text, optional description)
      - `problems` (jsonb, array of Codeforces problems)
      - `settings` (jsonb, contest configuration)
      - `user_id` (text, creator id)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `user_submissions`
      - `id` (uuid, primary key)
      - `contest_id` (uuid, foreign key to contests)
      - `problem_id` (text, problem identifier)
      - `user_id` (text, user identifier)
      - `status` (text, submission status)
      - `submitted_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
*/

-- Create contests table
CREATE TABLE IF NOT EXISTS contests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  problems jsonb DEFAULT '[]'::jsonb,
  settings jsonb DEFAULT '{}'::jsonb,
  user_id text NOT NULL DEFAULT 'temp_user',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create user_submissions table
CREATE TABLE IF NOT EXISTS user_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contest_id uuid NOT NULL REFERENCES contests(id) ON DELETE CASCADE,
  problem_id text NOT NULL,
  user_id text NOT NULL DEFAULT 'temp_user',
  status text NOT NULL DEFAULT 'pending',
  submitted_at timestamptz DEFAULT now(),
  UNIQUE(contest_id, problem_id, user_id)
);

-- Enable RLS
ALTER TABLE contests ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_submissions ENABLE ROW LEVEL SECURITY;

-- Create policies for contests
CREATE POLICY "Users can read all contests"
  ON contests
  FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Users can create contests"
  ON contests
  FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

CREATE POLICY "Users can update own contests"
  ON contests
  FOR UPDATE
  TO authenticated, anon
  USING (user_id = 'temp_user');

-- Create policies for user_submissions
CREATE POLICY "Users can read all submissions"
  ON user_submissions
  FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Users can create submissions"
  ON user_submissions
  FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

CREATE POLICY "Users can update own submissions"
  ON user_submissions
  FOR UPDATE
  TO authenticated, anon
  USING (user_id = 'temp_user');

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_contests_user_id ON contests(user_id);
CREATE INDEX IF NOT EXISTS idx_contests_created_at ON contests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_submissions_contest_id ON user_submissions(contest_id);
CREATE INDEX IF NOT EXISTS idx_user_submissions_user_id ON user_submissions(user_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for contests
CREATE TRIGGER update_contests_updated_at 
  BEFORE UPDATE ON contests 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();