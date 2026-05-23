'use client';

import React, { useState, useEffect } from 'react';
import { authService } from '@/lib/authService';
import { supabase } from '@/lib/supabaseClient';

const InvestmentSettings: React.FC = () => {
  const [settings, setSettings] = useState({
    ai_prompt: '',
    encouragement_level: 'moderate',
    include_benefits: true,
    include_success_stories: true,
    include_testimonials: false,
    custom_investment_text: '',
    auto_reply_enabled: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setIsLoading(true);
      const result = await authService.getInvestmentSettings();
      if (result.success && result.data) {
        setSettings((prev) => ({ ...prev, ...result.data }));
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    setIsSaving(true);
    setMessage('');

    try {
      const result = await authService.updateInvestmentSettings(settings);
      if (result.success) {
        setMessage('✅ Settings saved successfully!');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage('❌ Failed to save settings');
      }
    } catch (error: any) {
      setMessage(`❌ Error: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="text-slate-400 text-center py-8">Loading settings...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Investment Settings</h1>
        <p className="text-slate-400">Configure how your AI responds to investment opportunities</p>
      </div>

      {/* Status Message */}
      {message && (
        <div className={`p-4 rounded-lg border ${
          message.includes('✅')
            ? 'bg-green-500 bg-opacity-10 border-green-500 text-green-400'
            : 'bg-red-500 bg-opacity-10 border-red-500 text-red-400'
        }`}>
          {message}
        </div>
      )}

      {/* Custom AI Prompt */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span>🤖</span> Custom AI Prompt
        </h2>
        <p className="text-slate-400 text-sm mb-3">
          Define your unique rules for the AI to follow when generating replies
        </p>
        <textarea
          value={settings.ai_prompt}
          onChange={(e) =>
            setSettings({ ...settings, ai_prompt: e.target.value })
          }
          placeholder="Example: Always be friendly and professional. Focus on building long-term relationships..."
          rows={4}
          className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 text-sm"
        />
      </div>

      {/* Encouragement Level */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span>📈</span> Encouragement Level
        </h2>
        <p className="text-slate-400 text-sm mb-4">
          How directly should the AI encourage investment opportunities?
        </p>
        <div className="space-y-3">
          {[
            {
              value: 'subtle',
              label: 'Subtle',
              description: 'Gently hint at opportunities',
            },
            {
              value: 'moderate',
              label: 'Moderate',
              description: 'Balance between interest and professionalism',
            },
            {
              value: 'aggressive',
              label: 'Aggressive',
              description: 'Strongly encourage taking action',
            },
          ].map((level) => (
            <label
              key={level.value}
              className="flex items-start gap-3 p-3 hover:bg-slate-700 rounded cursor-pointer transition-colors"
            >
              <input
                type="radio"
                name="encouragement"
                value={level.value}
                checked={settings.encouragement_level === level.value}
                onChange={(e) =>
                  setSettings({ ...settings, encouragement_level: e.target.value })
                }
                className="mt-1"
              />
              <div className="flex-1">
                <p className="text-white font-medium">{level.label}</p>
                <p className="text-slate-400 text-sm">{level.description}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Content Toggles */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span>📚</span> Content Options
        </h2>
        <div className="space-y-3">
          {[
            {
              key: 'include_benefits',
              label: 'Include Benefits',
              description: 'Show advantages of the investment',
            },
            {
              key: 'include_success_stories',
              label: 'Include Success Stories',
              description: 'Share testimonials and case studies',
            },
            {
              key: 'include_testimonials',
              label: 'Include Testimonials',
              description: 'Add real user quotes',
            },
            {
              key: 'auto_reply_enabled',
              label: 'Auto-Reply Enabled',
              description: 'Automatically send AI replies to incoming messages',
            },
          ].map((option) => (
            <label
              key={option.key}
              className="flex items-center gap-3 p-3 hover:bg-slate-700 rounded cursor-pointer transition-colors"
            >
              <input
                type="checkbox"
                checked={settings[option.key as keyof typeof settings] as boolean}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    [option.key]: e.target.checked,
                  })
                }
                className="w-4 h-4"
              />
              <div className="flex-1">
                <p className="text-white font-medium">{option.label}</p>
                <p className="text-slate-400 text-sm">{option.description}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Custom Investment Text */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span>✨</span> Custom Investment Text
        </h2>
        <p className="text-slate-400 text-sm mb-3">
          Add personalized investment-related text that appears in replies
        </p>
        <textarea
          value={settings.custom_investment_text}
          onChange={(e) =>
            setSettings({ ...settings, custom_investment_text: e.target.value })
          }
          placeholder="Example: Our platform has helped 10,000+ users achieve their financial goals..."
          rows={4}
          className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 text-sm"
        />
      </div>

      {/* Save Button */}
      <div className="flex gap-3">
        <button
          onClick={handleSaveSettings}
          disabled={isSaving}
          className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 text-white rounded-lg transition-colors font-semibold"
        >
          {isSaving ? '💾 Saving...' : '💾 Save Settings'}
        </button>
      </div>

      {/* Info Box */}
      <div className="bg-blue-900 bg-opacity-30 border border-blue-500 rounded-lg p-4">
        <p className="text-blue-200 text-sm">
          <strong>💡 Tip:</strong> These settings control how your AI assistant generates replies.
          Updates take effect immediately for new messages.
        </p>
      </div>
    </div>
  );
};

export default InvestmentSettings;
