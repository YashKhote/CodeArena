import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User as SupabaseUser } from '@supabase/supabase-js';

// Use the Supabase User type directly
type User = SupabaseUser;
import { supabase } from '../lib/supabase';

type UserData = {
  full_name?: string;
  codeforces_handle?: string;
  codeforces_rating?: number | string;
  codeforces_maxRating?: number | string;
  codeforces_rank?: string;
  // Add other user metadata fields as needed
};

type UpdateUserData = {
  data?: UserData;
  email?: string;
  password?: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ user: User | null; error: unknown }>;
  signUp: (email: string, password: string) => Promise<{ user: User | null; error: unknown }>;
  signOut: () => Promise<void>;
  updateUser: (data: UpdateUserData) => Promise<{ data: User | null; error: unknown }>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check active sessions and set the user
    supabase?.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for changes in auth state
    const { data: { subscription } } = supabase?.auth.onAuthStateChange(async (_, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    }) || { data: { subscription: null } };

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    if (!supabase) return { user: null, error: new Error('Supabase client not initialized') };
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    return { 
      user: data?.user ?? null, 
      error 
    };
  };

  const signUp = async (email: string, password: string) => {
    if (!supabase) return { user: null, error: new Error('Supabase client not initialized') };
    const { data, error } = await supabase.auth.signUp({ email, password });
    return { 
      user: data?.user ?? null, 
      error 
    };
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  const updateUser = async (data: UpdateUserData) => {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };
    
    const updates: Record<string, unknown> = {};
    if (data.data) updates.data = data.data;
    if (data.email) updates.email = data.email;
    if (data.password) updates.password = data.password;
    
    const { data: { user }, error } = await supabase.auth.updateUser(updates);
    
    if (user) {
      setUser(user);
    }
    
    return { data: user || null, error };
  };

  const value = {
    user,
    loading,
    signIn,
    signUp,
    signOut,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
