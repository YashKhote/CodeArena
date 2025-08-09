import { User as SupabaseUser } from '@supabase/supabase-js';

declare module '@supabase/supabase-js' {
  interface User extends SupabaseUser {
    user_metadata?: {
      codeforces_handle?: string;
      full_name?: string;
    };
  }
}

declare module '@supabase/auth-helpers-react' {
  interface User extends SupabaseUser {
    user_metadata?: {
      codeforces_handle?: string;
      full_name?: string;
    };
  }
}
