-- AchReply Smart Assistant - Row Level Security (RLS) Policies
-- Run this in Supabase SQL Editor AFTER running 001_initial_schema.sql

-- ============================================
-- PROFILES TABLE RLS
-- ============================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
ON profiles FOR SELECT
USING (auth.uid() = id);

-- Users can see other profiles (for discovery, friend lists, etc.)
CREATE POLICY "Users can view other profiles"
ON profiles FOR SELECT
USING (TRUE);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
USING (auth.uid() = id);

-- Users can insert their own profile (auto-created)
CREATE POLICY "Users can insert own profile"
ON profiles FOR INSERT
WITH CHECK (auth.uid() = id);

-- ============================================
-- CHATS TABLE RLS
-- ============================================
ALTER TABLE chats ENABLE ROW LEVEL SECURITY;

-- Users can see chats they're a member of
CREATE POLICY "Users can see chats they're in"
ON chats FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM chat_members
    WHERE chat_members.chat_id = chats.id
    AND chat_members.user_id = auth.uid()
  )
);

-- Users can insert chats (create new conversation)
CREATE POLICY "Users can create chats"
ON chats FOR INSERT
WITH CHECK (auth.uid() = created_by);

-- Users can update chats if they're in it
CREATE POLICY "Users can update chats they're in"
ON chats FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM chat_members
    WHERE chat_members.chat_id = chats.id
    AND chat_members.user_id = auth.uid()
    AND chat_members.role IN ('admin', 'member')
  )
);

-- ============================================
-- CHAT_MEMBERS TABLE RLS
-- ============================================
ALTER TABLE chat_members ENABLE ROW LEVEL SECURITY;

-- Users can see chat membership if they're in the chat
CREATE POLICY "Users can see members of their chats"
ON chat_members FOR SELECT
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM chat_members cm
    WHERE cm.chat_id = chat_members.chat_id
    AND cm.user_id = auth.uid()
  )
);

-- Users can only insert themselves as chat members (admin joins them)
CREATE POLICY "Users can't self-add to chats"
ON chat_members FOR INSERT
WITH CHECK (FALSE); -- Only backend/admin can add members

-- Users can update their own membership (mute notifications, last_read_at)
CREATE POLICY "Users can update own membership"
ON chat_members FOR UPDATE
USING (auth.uid() = user_id);

-- ============================================
-- MESSAGES TABLE RLS
-- ============================================
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Users can read messages only in chats they're part of
CREATE POLICY "Users can read messages in their chats"
ON messages FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM chat_members
    WHERE chat_members.chat_id = messages.chat_id
    AND chat_members.user_id = auth.uid()
  )
);

-- Users can insert messages only in chats they're part of
CREATE POLICY "Users can send messages to their chats"
ON messages FOR INSERT
WITH CHECK (
  auth.uid() = user_id
  AND EXISTS (
    SELECT 1 FROM chat_members
    WHERE chat_members.chat_id = messages.chat_id
    AND chat_members.user_id = auth.uid()
  )
);

-- Users can update their own messages
CREATE POLICY "Users can edit their own messages"
ON messages FOR UPDATE
USING (auth.uid() = user_id);

-- ============================================
-- AI_REPLIES TABLE RLS
-- ============================================
ALTER TABLE ai_replies ENABLE ROW LEVEL SECURITY;

-- Users can read AI replies for messages in their chats
CREATE POLICY "Users can read AI replies in their chats"
ON ai_replies FOR SELECT
USING (
  auth.uid() = user_id
  AND EXISTS (
    SELECT 1 FROM chat_members
    WHERE chat_members.chat_id = ai_replies.chat_id
    AND chat_members.user_id = auth.uid()
  )
);

-- Only backend/service can insert AI replies
CREATE POLICY "Backend can insert AI replies"
ON ai_replies FOR INSERT
WITH CHECK (auth.role() = 'service_role');

-- Users can update AI replies they requested
CREATE POLICY "Users can update own AI replies"
ON ai_replies FOR UPDATE
USING (auth.uid() = user_id);

-- ============================================
-- INVESTMENT_SETTINGS TABLE RLS
-- ============================================
ALTER TABLE investment_settings ENABLE ROW LEVEL SECURITY;

-- Users can read their own settings
CREATE POLICY "Users can read own investment settings"
ON investment_settings FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own settings
CREATE POLICY "Users can create own investment settings"
ON investment_settings FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own settings
CREATE POLICY "Users can update own investment settings"
ON investment_settings FOR UPDATE
USING (auth.uid() = user_id);

COMMIT;
