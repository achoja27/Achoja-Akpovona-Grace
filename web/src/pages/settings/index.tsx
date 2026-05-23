'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import InvestmentSettings from '@/components/settings/InvestmentSettings';

const SettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('investment');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="bg-slate-900 bg-opacity-50 border-b border-slate-700 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Settings</h1>
          <Link
            href="/chat"
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors text-sm"
          >
            ← Back
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-700 bg-slate-900 bg-opacity-30">
        <div className="max-w-4xl mx-auto px-4 flex gap-8">
          <button
            onClick={() => setActiveTab('investment')}
            className={`py-4 px-4 font-medium transition-colors border-b-2 ${
              activeTab === 'investment'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-300'
            }`}
          >
            Investment Settings
          </button>
          <button
            onClick={() => setActiveTab('notifications')}
            className={`py-4 px-4 font-medium transition-colors border-b-2 ${
              activeTab === 'notifications'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-300'
            }`}
          >
            Notifications
          </button>
          <button
            onClick={() => setActiveTab('privacy')}
            className={`py-4 px-4 font-medium transition-colors border-b-2 ${
              activeTab === 'privacy'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-300'
            }`}
          >
            Privacy
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {activeTab === 'investment' && <InvestmentSettings />}
        {activeTab === 'notifications' && (
          <div className="text-slate-400 text-center py-8">
            Notification settings coming soon...
          </div>
        )}
        {activeTab === 'privacy' && (
          <div className="text-slate-400 text-center py-8">
            Privacy settings coming soon...
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsPage;
