'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/authService';

interface Chat {
  id: string;
  chat_name: string;
  last_message_at: string;
  chat_members: { profiles: { full_name: string; avatar_url: string } }[];
}

const ChatDashboard: React.FC = () => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchChats();
    fetchCurrentUser();
    subscribeToChats();
  }, []);

  const fetchCurrentUser = async () => {
    const result = await authService.getCurrentUser();
    if (result.success) {
      const profileResult = await authService.getProfile();
      if (profileResult.success) {
        setCurrentUser(profileResult.data);
      }
    }
  };

  const fetchChats = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('chat_members')
        .select(
          `chat_id, chats(id, chat_name, last_message_at, chat_members(profiles(full_name, avatar_url)))`
        )
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedChats = data
        ?.map((item: any) => item.chats)
        .filter(Boolean) as Chat[];

      setChats(formattedChats || []);
    } catch (error) {
      console.error('Error fetching chats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const subscribeToChats = () => {
    const subscription = supabase
      .channel('public:chats')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'chats' },
        () => {
          fetchChats();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  };

  const handleSignOut = async () => {
    await authService.signOut();
    router.push('/auth/login');
  };

  const filteredChats = chats.filter((chat) =>
    chat.chat_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="bg-slate-900 bg-opacity-50 border-b border-slate-700 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">AchReply Smart</h1>
            <p className="text-slate-400 text-sm">Conversations</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/settings"
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            >
              ⚙️
            </Link>
            <Link
              href="/profile"
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            >
              👤
            </Link>
            <button
              onClick={handleSignOut}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Search and New Chat */}
        <div className="flex gap-3 mb-6">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
            <span className="absolute right-3 top-3 text-slate-400">🔍</span>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
          >
            + New Chat
          </button>
        </div>

        {/* Chats List */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin text-3xl">⏳</div>
            <p className="text-slate-400 mt-2">Loading conversations...</p>
          </div>
        ) : filteredChats.length === 0 ? (
          <div className="text-center py-12 bg-slate-800 bg-opacity-30 rounded-lg border border-slate-700">
            <p className="text-slate-400 text-lg mb-2">No conversations yet</p>
            <p className="text-slate-500 text-sm mb-4">Start a new chat to begin</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-block px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Create First Chat
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredChats.map((chat) => (
              <Link
                key={chat.id}
                href={`/chat/${chat.id}`}
                className="p-4 bg-slate-800 border border-slate-700 rounded-lg hover:border-blue-500 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                    {chat.chat_name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white truncate">
                      {chat.chat_name || 'Unnamed Chat'}
                    </h3>
                    <p className="text-slate-400 text-xs">
                      {chat.chat_members?.length || 0} members
                    </p>
                  </div>
                </div>
                <p className="text-slate-400 text-xs">
                  {new Date(chat.last_message_at).toLocaleDateString()}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Create Chat Modal */}
      {showCreateModal && (
        <CreateChatModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            fetchChats();
          }}
        />
      )}
    </div>
  );
};

interface CreateChatModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const CreateChatModal: React.FC<CreateChatModalProps> = ({ onClose, onSuccess }) => {
  const [chatName, setChatName] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase.from('profiles').select('*');
      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleCreateChat = async () => {
    setError('');
    setIsLoading(true);

    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('Not authenticated');

      const { data: chat, error: chatError } = await supabase
        .from('chats')
        .insert([
          {
            chat_name: chatName || 'New Chat',
            created_by: user.user.id,
            chat_type: 'group',
          },
        ])
        .select()
        .single();

      if (chatError) throw chatError;

      // Add current user and selected users to chat
      const members = [
        { chat_id: chat.id, user_id: user.user.id },
        ...selectedUsers.map((userId) => ({
          chat_id: chat.id,
          user_id: userId,
        })),
      ];

      const { error: memberError } = await supabase
        .from('chat_members')
        .insert(members);

      if (memberError) throw memberError;

      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to create chat');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-900 rounded-lg max-w-md w-full p-6 border border-slate-700">
        <h2 className="text-xl font-bold text-white mb-4">Create New Chat</h2>

        {error && (
          <div className="mb-4 p-3 bg-red-500 bg-opacity-10 border border-red-500 text-red-400 rounded text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-slate-300 text-sm font-medium mb-2">
              Chat Name
            </label>
            <input
              type="text"
              placeholder="My Awesome Chat"
              value={chatName}
              onChange={(e) => setChatName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 text-sm font-medium mb-2">
              Add Members
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {users.map((user) => (
                <label key={user.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedUsers.includes(user.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedUsers([...selectedUsers, user.id]);
                      } else {
                        setSelectedUsers(
                          selectedUsers.filter((id) => id !== user.id)
                        );
                      }
                    }}
                    className="w-4 h-4"
                  />
                  <span className="text-slate-300">{user.full_name}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleCreateChat}
            disabled={isLoading || !chatName}
            className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 text-white rounded-lg transition-colors"
          >
            {isLoading ? 'Creating...' : 'Create'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatDashboard;
