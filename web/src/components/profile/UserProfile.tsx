'use client';

import React, { useState, useEffect } from 'react';
import { authService } from '@/lib/authService';
import { supabase } from '@/lib/supabaseClient';

const UserProfile: React.FC = () => {
  const [profile, setProfile] = useState({
    full_name: '',
    email: '',
    phone_number: '',
    avatar_url: '',
    status: 'online',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const result = await authService.getProfile();
      if (result.success && result.data) {
        setProfile((prev) => ({ ...prev, ...result.data }));
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    setMessage('');

    try {
      const result = await authService.createOrUpdateProfile(profile);
      if (result.success) {
        setMessage('✅ Profile updated successfully!');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage('❌ Failed to update profile');
      }
    } catch (error: any) {
      setMessage(`❌ Error: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="text-slate-400 text-center py-8">Loading profile...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Your Profile</h1>
        <p className="text-slate-400">Manage your account information</p>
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

      {/* Avatar & Status */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 flex items-center gap-6">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold">
          {profile.full_name?.charAt(0).toUpperCase() || '👤'}
        </div>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-white mb-2">
            {profile.full_name || 'Add your name'}
          </h2>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-slate-400 text-sm capitalize">{profile.status}</span>
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 space-y-4">
        <div>
          <label className="block text-slate-300 text-sm font-medium mb-2">
            Full Name
          </label>
          <input
            type="text"
            value={profile.full_name}
            onChange={(e) =>
              setProfile({ ...profile, full_name: e.target.value })
            }
            placeholder="John Doe"
            className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>

        <div>
          <label className="block text-slate-300 text-sm font-medium mb-2">
            Email
          </label>
          <input
            type="email"
            value={profile.email}
            disabled
            className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-400 cursor-not-allowed"
          />
          <p className="text-slate-500 text-xs mt-1">Email cannot be changed</p>
        </div>

        <div>
          <label className="block text-slate-300 text-sm font-medium mb-2">
            Phone Number
          </label>
          <input
            type="tel"
            value={profile.phone_number}
            onChange={(e) =>
              setProfile({ ...profile, phone_number: e.target.value })
            }
            placeholder="+1 (555) 123-4567"
            className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>

        <div>
          <label className="block text-slate-300 text-sm font-medium mb-2">
            Status
          </label>
          <select
            value={profile.status}
            onChange={(e) =>
              setProfile({ ...profile, status: e.target.value })
            }
            className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500 transition-colors"
          >
            <option value="online">🟢 Online</option>
            <option value="away">🟡 Away</option>
            <option value="offline">⚫ Offline</option>
          </select>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex gap-3">
        <button
          onClick={handleSaveProfile}
          disabled={isSaving}
          className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 text-white rounded-lg transition-colors font-semibold"
        >
          {isSaving ? '💾 Saving...' : '💾 Save Profile'}
        </button>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-900 bg-opacity-20 border border-red-700 rounded-lg p-6">
        <h3 className="text-red-400 font-semibold mb-2">⚠️ Danger Zone</h3>
        <p className="text-slate-400 text-sm mb-4">
          Deleting your account is permanent and cannot be undone.
        </p>
        <button className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm">
          Delete Account
        </button>
      </div>
    </div>
  );
};

export default UserProfile;
