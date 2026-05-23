'use client';

import React, { useState } from 'react';
import { authService } from '@/lib/authService';
import { useRouter } from 'next/navigation';

interface FacebookLoginProps {
  onBack: () => void;
}

const FacebookLogin: React.FC<FacebookLoginProps> = ({ onBack }) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFacebookLogin = async () => {
    setError('');
    setIsLoading(true);

    const result = await authService.signInWithFacebook();

    if (result.success) {
      // Supabase redirects to Facebook, then back to /auth/callback
      // The router will automatically redirect to /chat after successful auth
    } else {
      setError(result.error || 'Failed to sign in with Facebook');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="mb-6 text-slate-400 hover:text-slate-200 flex items-center gap-2 text-sm"
        >
          ← Back
        </button>

        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-white mb-2">Sign In with Facebook</h2>
          <p className="text-slate-400 text-sm">
            You'll be redirected to Facebook to authenticate securely
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-500 bg-opacity-10 border border-red-500 text-red-400 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Info Box */}
        <div className="bg-blue-900 bg-opacity-30 border border-blue-500 rounded-lg p-4 mb-6">
          <p className="text-blue-200 text-sm text-center">
            We will never post on your behalf. Only your email and public profile will be shared.
          </p>
        </div>

        {/* Login Button */}
        <button
          onClick={handleFacebookLogin}
          disabled={isLoading}
          className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2 mb-6"
        >
          {isLoading ? (
            <>
              <span className="animate-spin">⏳</span>
              Redirecting...
            </>
          ) : (
            <>
              <span>f</span>
              Continue with Facebook
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default FacebookLogin;
