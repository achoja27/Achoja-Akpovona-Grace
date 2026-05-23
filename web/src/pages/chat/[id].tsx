'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import MessageThread from '@/components/chat/MessageThread';
import { supabase } from '@/lib/supabaseClient';

interface Chat {
  id: string;
  chat_name: string;
}

const ChatDetailPage: React.FC = () => {
  const params = useParams();
  const chatId = params?.id as string;
  const [chat, setChat] = useState<Chat | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (chatId) {
      fetchChat();
    }
  }, [chatId]);

  const fetchChat = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('chats')
        .select('*')
        .eq('id', chatId)
        .single();

      if (error) throw error;
      setChat(data);
    } catch (error) {
      console.error('Error fetching chat:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-950">
        <div className="text-slate-400">Loading chat...</div>
      </div>
    );
  }

  if (!chat) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-950">
        <div className="text-center">
          <p className="text-slate-400 mb-4">Chat not found</p>
          <Link href="/chat" className="text-blue-400 hover:text-blue-300">
            Back to chats
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-slate-950">
      {/* Back Button */}
      <div className="px-4 py-2 border-b border-slate-700 flex items-center gap-3">
        <Link href="/chat" className="text-slate-400 hover:text-slate-300">
          ← Back
        </Link>
      </div>

      {/* Message Thread */}
      <MessageThread chatId={chatId} chatName={chat.chat_name} />
    </div>
  );
};

export default ChatDetailPage;
