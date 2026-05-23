'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import PhoneOTPFlow from './PhoneOTPFlow';
import FacebookLogin from './FacebookLogin';
import GmailLogin from './GmailLogin';
import EmailPasswordAuth from './EmailPasswordAuth';

type AuthMethod = 'phone' | 'facebook' | 'gmail' | 'email' | null;

const LoginScreen: React.FC = () => {
  const [selectedMethod, setSelectedMethod] = useState<AuthMethod>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (selectedMethod === 'phone') {
    return <PhoneOTPFlow onBack={() => setSelectedMethod(null)} />;
  }

  if (selectedMethod === 'facebook') {
    return <FacebookLogin onBack={() => setSelectedMethod(null)} />;
  }

  if (selectedMethod === 'gmail') {
    return <GmailLogin onBack={() => setSelectedMethod(null)} />;
  }

  if (selectedMethod === 'email') {
    return <EmailPasswordAuth onBack={() => setSelectedMethod(null)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo & Title */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-4 shadow-lg">
            <span className="text-2xl font-bold text-white">⚡</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">AchReply Smart</h1>
          <p className="text-purple-300 text-sm">AI-Powered Auto Replies</p>
        </div>

        {/* Auth Method Buttons */}
        <div className="space-y-3 mb-6">
          {/* Phone OTP */}
          <button
            onClick={() => setSelectedMethod('phone')}
            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2 shadow-lg"
            disabled={isLoading}
          >
            <span>📱</span>
            Continue with Phone Number
          </button>

          {/* Facebook */}
          <button
            onClick={() => setSelectedMethod('facebook')}
            className="w-full py-3 px-4 bg-blue-800 hover:bg-blue-900 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2 shadow-lg"
            disabled={isLoading}
          >
            <span>f</span>
            Continue with Facebook
          </button>

          {/* Gmail */}
          <button
            onClick={() => setSelectedMethod('gmail')}
            className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2 shadow-lg"
            disabled={isLoading}
          >
            <span>📧</span>
            Continue with Gmail
          </button>

          {/* Email/Password */}
          <button
            onClick={() => setSelectedMethod('email')}
            className="w-full py-3 px-4 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2 shadow-lg"
            disabled={isLoading}
          >
            <span>✉️</span>
            Email & Password
          </button>
        </div>

        {/* Divider */}
        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-700"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-slate-900 text-slate-400">or</span>
          </div>
        </div>

        {/* Info Section */}
        <div className="bg-slate-800 bg-opacity-50 rounded-lg p-4 mb-6 border border-slate-700">
          <p className="text-slate-300 text-sm text-center">
            Choose your preferred login method. Your data is encrypted and secure.
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-slate-400 text-xs">
          By signing in, you agree to our{' '}
          <Link href="/terms" className="text-blue-400 hover:text-blue-300">
            Terms
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="text-blue-400 hover:text-blue-300">
            Privacy Policy
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginScreen;
