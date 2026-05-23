import { supabase } from './supabaseClient';
import { AuthError } from '@supabase/supabase-js';

export interface AuthResponse {
  success: boolean;
  error?: string;
  data?: any;
}

/**
 * PHONE AUTHENTICATION
 */
export const authService = {
  // ==========================================
  // PHONE OTP AUTHENTICATION
  // ==========================================

  async sendPhoneOTP(phoneNumber: string): Promise<AuthResponse> {
    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: phoneNumber,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  async verifyPhoneOTP(
    phoneNumber: string,
    token: string
  ): Promise<AuthResponse> {
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone: phoneNumber,
        token: token,
        type: 'sms',
      });

      if (error) {
        return { success: false, error: error.message };
      }

      // Create or update user profile
      await authService.createOrUpdateProfile({
        phone_number: phoneNumber,
      });

      return { success: true, data: data.session };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  // ==========================================
  // EMAIL/PASSWORD AUTHENTICATION
  // ==========================================

  async signUpWithEmail(
    email: string,
    password: string,
    fullName?: string
  ): Promise<AuthResponse> {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      // Create user profile
      await authService.createOrUpdateProfile({
        email,
        full_name: fullName,
      });

      return { success: true, data: data.user };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  async signInWithEmail(email: string, password: string): Promise<AuthResponse> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, data: data.session };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  // ==========================================
  // FACEBOOK OAUTH
  // ==========================================

  async signInWithFacebook(): Promise<AuthResponse> {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'facebook',
        options: {
          redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
        },
      });

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  // ==========================================
  // GMAIL/GOOGLE OAUTH
  // ==========================================

  async signInWithGoogle(): Promise<AuthResponse> {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
        },
      });

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  // ==========================================
  // PROFILE MANAGEMENT
  // ==========================================

  async createOrUpdateProfile(profileData: any): Promise<AuthResponse> {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return { success: false, error: 'User not authenticated' };
      }

      const { error } = await supabase.from('profiles').upsert([
        {
          id: user.id,
          ...profileData,
        },
      ]);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  async getProfile(): Promise<AuthResponse> {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return { success: false, error: 'User not authenticated' };
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  // ==========================================
  // SESSION MANAGEMENT
  // ==========================================

  async getCurrentSession(): Promise<AuthResponse> {
    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, data: session };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  async getCurrentUser(): Promise<AuthResponse> {
    try {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, data: user };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  // ==========================================
  // SIGN OUT
  // ==========================================

  async signOut(): Promise<AuthResponse> {
    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  // ==========================================
  // PASSWORD RESET
  // ==========================================

  async resetPassword(email: string): Promise<AuthResponse> {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password`,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  // ==========================================
  // INVESTMENT SETTINGS
  // ==========================================

  async getInvestmentSettings(): Promise<AuthResponse> {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return { success: false, error: 'User not authenticated' };
      }

      const { data, error } = await supabase
        .from('investment_settings')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        // PGRST116 = no rows
        return { success: false, error: error.message };
      }

      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  async updateInvestmentSettings(settings: any): Promise<AuthResponse> {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return { success: false, error: 'User not authenticated' };
      }

      const { error } = await supabase.from('investment_settings').upsert([
        {
          user_id: user.id,
          ...settings,
        },
      ]);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
};
