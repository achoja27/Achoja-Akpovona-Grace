# AchReply Smart Assistant 🚀

**AI-Powered Auto Reply App** - Intelligently reply to messages across all platforms with a beautiful UI.

## Features ✨

- **Multi-Auth Support**: Phone OTP, Facebook, Gmail, Email/Password
- **Real-time Chat**: Live message updates with Supabase Realtime
- **AI Reply Suggestions**: Get smart reply suggestions powered by AI
- **Investment Settings**: Configure AI behavior for investment encouragement
- **Cross-Platform**: Works seamlessly on Web, iOS, and Android
- **Enterprise Security**: Row-Level Security (RLS) policies built-in
- **Beautiful UI**: Modern gradient design with responsive layouts

## Tech Stack 🛠️

### Backend
- **Supabase** - Open-source Firebase alternative
  - PostgreSQL database with RLS
  - Authentication (Phone, Email, OAuth)
  - Real-time subscriptions
  - Row-Level Security policies

### Frontend
- **Web**: Next.js 14+ with TypeScript
- **Mobile**: React Native/Expo with TypeScript
- **UI**: Tailwind CSS (web), React Native StyleSheet (mobile)

## Quick Start 🚀

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account (free tier works)

### Step 1: Supabase Setup

1. Create a [Supabase project](https://supabase.com)
2. Run database migrations in SQL Editor:
   - `database/migrations/001_initial_schema.sql`
   - `database/migrations/002_rls_policies.sql`
3. Enable Auth methods in **Authentication** → **Providers**:
   - [x] Phone (SMS OTP)
   - [x] Facebook
   - [x] Google/Gmail
   - [x] Email

### Step 2: Environment Setup

**Web** - Create `web/.env.local`:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Mobile** - Create `mobile/.env`:
```bash
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### Step 3: Install Dependencies

```bash
# Web
cd web
npm install

# Mobile
cd mobile
npm install
```

### Step 4: Run the App

**Web Development**
```bash
cd web
npm run dev
# Opens at http://localhost:3000
```

**Mobile Development**
```bash
cd mobile
npm start
# Scan QR code with Expo Go app
```

## Project Structure 📁

```
Achoja-Akpovona-Grace/
├── docs/
│   ├── SETUP_GUIDE.md          # Complete setup instructions
│   ├── AUTH_GUIDE.md           # Authentication details
│   └── DATABASE_SCHEMA.md      # Database schema documentation
├── database/
│   └── migrations/
│       ├── 001_initial_schema.sql
│       └── 002_rls_policies.sql
├── web/                        # Next.js app
│   ├── src/
│   │   ├── lib/
│   │   │   ├── supabaseClient.ts
│   │   │   └── authService.ts
│   │   ├── components/
│   │   │   ├── auth/           # Login screens
│   │   │   └── chat/           # Chat UI components
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   └── chat/
│   │   └── middleware/         # Auth middleware
│   └── .env.local.example
├── mobile/                     # React Native/Expo app
│   ├── src/
│   │   ├── lib/
│   │   │   ├── supabaseClient.ts
│   │   │   └── authService.ts
│   │   ├── screens/            # Login & chat screens
│   │   ├── navigation/         # Stack navigator
│   │   └── hooks/              # Custom hooks (useAuth)
│   └── .env.example
└── README.md
```

## Authentication Flows 🔐

### Phone OTP Flow
1. User enters phone number
2. Supabase sends SMS with OTP
3. User enters 6-digit code
4. Authenticated and redirected to chat

### Facebook/Gmail OAuth
1. User taps "Continue with Facebook/Gmail"
2. Redirected to Facebook/Google's official login
3. User consents to permissions
4. Redirected back to app as authenticated user

### Email/Password
1. User signs up with email and password
2. Confirmation email sent
3. After confirmation, can sign in with email/password

## Security 🔒

### Row-Level Security (RLS)
All database tables have RLS policies:
- Users can only read/write messages in chats they're members of
- Users can't self-add to chats
- AI replies are backend-only
- Investment settings are user-specific

### Frontend Guards
- Protected routes require authentication
- No chat UI shown before login
- Session validation on app startup

## Database Schema 📊

### Main Tables
- `profiles` - User profiles
- `chats` - Conversation threads
- `chat_members` - Chat membership
- `messages` - Messages (with RLS)
- `ai_replies` - AI suggestions
- `investment_settings` - Per-user AI config

See `database/migrations/` for full schema with indexes and triggers.

## Debugging 🐛

### Check Supabase Logs
- Go to Supabase dashboard → **Logs**
- Check **Auth** logs for login issues
- Check **Edge Functions** if using serverless

### Enable Debug Mode

**Web**:
```typescript
// In supabaseClient.ts
export const supabase = createClient(url, key, {
  auth: { debug: true }
})
```

**Mobile**:
```typescript
import * as Sentry from 'sentry-expo';
Sentry.captureException(error);
```

## Common Issues 🆘

### SMS OTP not sending?
- Check SMS provider (Twilio/Built-in) is configured
- Verify phone number format: `+1234567890`
- Check Supabase logs for errors

### Facebook login redirect loop?
- Verify redirect URI in Supabase matches Facebook app settings
- Check Facebook app permissions include `public_profile` and `email`
- Ensure app is in Development/Live mode (not Sandbox)

### Can't see messages after login?
- Verify RLS policies are applied
- Check user is in `chat_members` table
- Test query directly in Supabase dashboard

## Contributing 🤝

Pull requests welcome! Please:
1. Create a feature branch
2. Make your changes
3. Test on both web and mobile
4. Submit PR with description

## License 📄

GPL-2.0 - See LICENSE file

## Support 💬

For issues, open a GitHub issue or check:
- [Supabase Docs](https://supabase.com/docs)
- [Next.js Docs](https://nextjs.org/docs)
- [React Native Docs](https://reactnative.dev/docs)

---

**Built with ❤️ by AchReply Team**
