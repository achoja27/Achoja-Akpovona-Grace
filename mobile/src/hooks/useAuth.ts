import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { authService } from '../lib/authService';

interface User {
  id: string;
  email?: string;
  phone?: string;
}

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
    subscribeToAuth();
  }, []);

  const checkAuth = async () => {
    try {
      setIsLoading(true);
      const result = await authService.getCurrentSession();
      if (result.success && result.data) {
        setSession(result.data);
        const userResult = await authService.getCurrentUser();
        if (userResult.success) {
          setUser(userResult.data);
        }
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const subscribeToAuth = () => {
    const { data: subscription } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        if (session?.user) {
          setUser(session.user);
        } else {
          setUser(null);
        }
      }
    );

    return () => {
      subscription?.unsubscribe();
    };
  };

  return {
    user,
    session,
    isLoading,
    error,
    isAuthenticated: !!user,
  };
};
