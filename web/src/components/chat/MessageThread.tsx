'use client';

import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { authService } from '@/lib/authService';

interface Message {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  profiles: { full_name: string; avatar_url: string };
}

interface MessageThreadProps {
  chatId: string;
  chatName: string;
}

const MessageThread: React.FC<MessageThreadProps> = ({ chatId, chatName }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [showAIReply, setShowAIReply] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchMessages();
    fetchCurrentUser();
    subscribeToMessages();
  }, [chatId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchCurrentUser = async () => {
    const result = await authService.getCurrentUser();
    if (result.success) {
      setCurrentUser(result.data);
    }
  };

  const fetchMessages = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('messages')
        .select('*, profiles(full_name, avatar_url)')
        .eq('chat_id', chatId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages(data || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const subscribeToMessages = () => {
    const subscription = supabase
      .channel(`messages:${chatId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `chat_id=eq.${chatId}`,
        },
        (payload) => {
          const newMsg = payload.new as Message;
          setMessages((prev) => [...prev, newMsg]);
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setIsSending(true);
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('Not authenticated');

      const { error } = await supabase.from('messages').insert([
        {
          chat_id: chatId,
          user_id: user.user.id,
          content: newMessage,
          message_type: 'text',
        },
      ]);

      if (error) throw error;
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsSending(false);
    }
  };

  const handleGenerateAIReply = async (message: Message) => {
    setSelectedMessage(message);
    setShowAIReply(true);
    // AI reply generation will be handled by AIReplyGenerator component
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-950 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="bg-slate-900 bg-opacity-50 border-b border-slate-700 p-4">
        <h2 className="text-xl font-bold text-white">{chatName}</h2>
        <p className="text-slate-400 text-sm">Active now</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-slate-400">Loading messages...</div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-slate-400">
              <p className="text-lg mb-2">No messages yet</p>
              <p className="text-sm">Start the conversation!</p>
            </div>
          </div>
        ) : (
          messages.map((message) => {
            const isOwnMessage = currentUser && message.user_id === currentUser.id;
            return (
              <div
                key={message.id}
                className={`flex gap-3 ${isOwnMessage ? 'flex-row-reverse' : ''}`}
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xs font-bold">
                    {message.profiles.full_name?.charAt(0)}
                  </span>
                </div>
                <div className={`flex-1 max-w-xs ${isOwnMessage ? 'text-right' : ''}`}>
                  <p className="text-slate-400 text-xs mb-1">
                    {message.profiles.full_name}
                  </p>
                  <div
                    className={`inline-block px-4 py-2 rounded-lg ${
                      isOwnMessage
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-100'
                    }`}
                  >
                    <p>{message.content}</p>
                  </div>
                  {!isOwnMessage && (
                    <button
                      onClick={() => handleGenerateAIReply(message)}
                      className="text-xs text-blue-400 hover:text-blue-300 mt-1 ml-2"
                    >
                      💡 AI Reply
                    </button>
                  )}
                  <p className="text-slate-500 text-xs mt-1">
                    {new Date(message.created_at).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="border-t border-slate-700 bg-slate-900 bg-opacity-50 p-4">
        <form onSubmit={handleSendMessage} className="flex gap-3">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
            disabled={isSending}
          />
          <button
            type="submit"
            disabled={isSending || !newMessage.trim()}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 text-white rounded-lg transition-colors font-medium"
          >
            {isSending ? '⏳' : '📤'}
          </button>
        </form>
      </div>

      {/* AI Reply Modal */}
      {showAIReply && selectedMessage && (
        <AIReplyGenerator
          message={selectedMessage}
          chatId={chatId}
          onClose={() => setShowAIReply(false)}
          onReplyGenerated={(reply) => {
            // Update messages or handle reply
            console.log('AI Reply:', reply);
          }}
        />
      )}
    </div>
  );
};

interface AIReplyGeneratorProps {
  message: Message;
  chatId: string;
  onClose: () => void;
  onReplyGenerated: (reply: string) => void;
}

const AIReplyGenerator: React.FC<AIReplyGeneratorProps> = ({
  message,
  onClose,
  onReplyGenerated,
}) => {
  const [replies, setReplies] = useState<string[]>([
    "That sounds great! I'm interested.",
    'Thanks for the update! Let me get back to you.',
    "I'll check that out and get back to you soon.",
    'Appreciate you sharing this. Great opportunity!',
  ]);
  const [selectedReply, setSelectedReply] = useState(0);
  const [isCustom, setIsCustom] = useState(false);
  const [customReply, setCustomReply] = useState('');

  const handleSendReply = async () => {
    const finalReply = isCustom ? customReply : replies[selectedReply];
    if (!finalReply.trim()) return;

    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('Not authenticated');

      // Insert AI reply record and the message
      await supabase.from('ai_replies').insert([
        {
          message_id: message.id,
          chat_id: message.id,
          user_id: user.user.id,
          suggested_reply: finalReply,
          was_sent: true,
        },
      ]);

      onReplyGenerated(finalReply);
      onClose();
    } catch (error) {
      console.error('Error sending reply:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-900 rounded-lg max-w-md w-full p-6 border border-slate-700">
        <h2 className="text-xl font-bold text-white mb-2">💡 AI Reply Suggestions</h2>
        <p className="text-slate-400 text-sm mb-4">Original message:</p>
        <div className="bg-slate-800 p-3 rounded-lg mb-4 border-l-4 border-blue-500">
          <p className="text-slate-100 text-sm italic">"{message.content}"</p>
        </div>

        <div className="space-y-2 mb-4">
          {replies.map((reply, idx) => (
            <label key={idx} className="flex items-start gap-3 p-2 hover:bg-slate-800 rounded cursor-pointer">
              <input
                type="radio"
                name="reply"
                checked={selectedReply === idx && !isCustom}
                onChange={() => {
                  setSelectedReply(idx);
                  setIsCustom(false);
                }}
                className="mt-1"
              />
              <span className="text-slate-300 text-sm">{reply}</span>
            </label>
          ))}
          <label className="flex items-start gap-3 p-2 hover:bg-slate-800 rounded cursor-pointer">
            <input
              type="radio"
              name="reply"
              checked={isCustom}
              onChange={() => setIsCustom(true)}
              className="mt-1"
            />
            <span className="text-slate-300 text-sm">Custom reply...</span>
          </label>
        </div>

        {isCustom && (
          <textarea
            value={customReply}
            onChange={(e) => setCustomReply(e.target.value)}
            placeholder="Type your custom reply..."
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 mb-4 text-sm"
            rows={3}
          />
        )}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors text-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleSendReply}
            className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm"
          >
            Send Reply
          </button>
        </div>
      </div>
    </div>
  );
};

export default MessageThread;
