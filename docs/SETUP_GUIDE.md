# AchReply Smart Assistant - Complete Setup Guide

## Project Overview
**AchReply Smart Assistant** is an AI-powered app that automatically replies to messages with:
- Beautiful dashboard for viewing incoming messages and AI-generated replies
- Phone + SMS OTP authentication
- Facebook OAuth login
- Gmail/Email authentication
- Investment encouragement settings
- Web + Mobile (React Native) support

---

## 🔧 Phase 1: Supabase Project Setup

### Step 1: Create Supabase Project
1. Go to [supabase.com](https://supabase.com) and sign up/log in
2. Click **New Project**
3. Name: `acreply-smart-assistant`
4. Save your **Project URL** and **API Keys** (you'll need these)

### Step 2: Enable Authentication Methods

#### Phone Authentication (SMS OTP)
1. Go to **Authentication** → **Providers**
2. Click **Phone**
3. Toggle **Enabled**
4. Choose SMS provider (Twilio recommended, but Supabase has built-in support)
5. Save credentials if using external provider

#### Facebook OAuth
1. Go to **Authentication** → **Providers**
2. Click **Facebook**
3. Get Facebook App ID and Secret from [Facebook Developers](https://developers.facebook.com)
4. Set **Redirect URL**: `https://[YOUR-PROJECT-REF].supabase.co/auth/v1/callback`
5. In Facebook app settings, add Redirect URI: `https://[YOUR-PROJECT-REF].supabase.co/auth/v1/callback`
6. Paste Facebook App ID and Secret into Supabase
7. Save

#### Gmail/Email Authentication
1. Go to **Authentication** → **Providers**
2. Click **Email**
3. Toggle **Enabled** (this is default)
4. No additional config needed for basic email/password

### Step 3: Configure Email Templates (Optional but Recommended)
1. Go to **Authentication** → **Email Templates**
2. Customize confirmation and reset email templates

---

## 📊 Phase 2: Database Schema Setup

Run the SQL migration file in your Supabase dashboard:
**SQL Editor** → Paste contents of `database/migrations/001_initial_schema.sql`

This creates:
- `profiles` - User profiles
- `chats` - Chat threads/conversations
- `chat_members` - Who's in each chat
- `messages` - Individual messages
- `ai_replies` - AI-generated reply suggestions
- `investment_settings` - Per-user investment prompt settings

---

## 🔐 Phase 3: Row-Level Security (RLS) Policies

Run the SQL file in **SQL Editor**:
**Paste contents of `database/migrations/002_rls_policies.sql`**

This ensures:
- Users can only read messages they're part of
- Users can only insert messages into chats they belong to
- Users can only see/edit their own settings
- WhatsApp-style security (no access without membership)

---

## 🚀 Phase 4: Environment Setup

### Web (Next.js)
Create `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://[YOUR-PROJECT-REF].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[YOUR-ANON-KEY]
```

### Mobile (React Native/Expo)
Create `.env`:
```
EXPO_PUBLIC_SUPABASE_URL=https://[YOUR-PROJECT-REF].supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=[YOUR-ANON-KEY]
```

---

## 📦 Phase 5: Install Dependencies

### Web
```bash
cd web
npm install @supabase/supabase-js @supabase/auth-helpers-nextjs @supabase/auth-ui-react
```

### Mobile
```bash
cd mobile
npm install @supabase/supabase-js @react-native-async-storage/async-storage
```

---

## ✅ Next Steps
1. Follow Phase 1-3 above in Supabase dashboard
2. Set environment variables (Phase 4)
3. Install dependencies (Phase 5)
4. Copy auth service files to your project
5. Implement auth components (see component documentation)
6. Test authentication flows

---

## 📚 File Structure
```
project/
├── docs/
│   ├── SETUP_GUIDE.md (this file)
│   ├── AUTH_GUIDE.md
│   └── DATABASE_SCHEMA.md
├── database/
│   └── migrations/
│       ├── 001_initial_schema.sql
│       └── 002_rls_policies.sql
├── web/
│   ├── src/
│   │   ├── lib/
│   │   │   ├── supabaseClient.ts
│   │   │   └── authService.ts
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   │   ├── LoginScreen.tsx
│   │   │   │   ├── PhoneOTPFlow.tsx
│   │   │   │   ├── FacebookLogin.tsx
│   │   │   │   └── GmailLogin.tsx
│   │   │   └── chat/
│   │   │       ├── ChatDashboard.tsx
│   │   │       └── MessageThread.tsx
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   └── callback.tsx
│   │   │   └── chat/
│   │   │       └── index.tsx
│   │   └── middleware/
│   │       └── auth.ts
│   └── .env.local
├── mobile/
│   ├── src/
│   │   ├── lib/
│   │   │   ├── supabaseClient.ts
│   │   │   └── authService.ts
│   │   ├── screens/
│   │   │   ├── LoginScreen.tsx
│   │   │   ├── PhoneOTPScreen.tsx
│   │   │   └── ChatScreen.tsx
│   │   ├── navigation/
│   │   │   └── RootNavigator.tsx
│   │   └── hooks/
│   │       └── useAuth.ts
│   └── .env
└── README.md
```

---

## 🆘 Troubleshooting

### SMS OTP not sending?
- Check Twilio/SMS provider credentials in Supabase
- Verify phone number format (international)
- Check SMS provider logs

### Facebook login not working?
- Verify redirect URI matches exactly in Facebook app settings
- Check Facebook app is in Development/Live mode
- Verify permissions include `public_profile` and `email`

### Cannot read messages?
- Check RLS policies are applied
- Verify user is added to `chat_members` table
- Test with Supabase dashboard directly

---

## 📞 Support
Refer to:
- Supabase Auth Docs: https://supabase.com/docs/guides/auth
- Supabase RLS Docs: https://supabase.com/docs/guides/auth/row-level-security
