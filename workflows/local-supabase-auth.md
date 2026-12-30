# Local signup — Supabase Auth (no confirmation email)

Kitchen sign-up uses Supabase Auth. If **“Confirm email”** is on but you never get mail,
sign-up looks broken: the app shows “Check your email” and you cannot reach onboarding.

## Fix for local development (recommended)

In the [Supabase Dashboard](https://supabase.com/dashboard) for your project:

1. **Authentication → URL configuration**
   - **Site URL:** `http://localhost:3000`
   - **Redirect URLs** (add each):
     - `http://localhost:3000/auth/callback`
     - `http://localhost:3000/**` (optional wildcard for dev)

2. **Authentication → Providers → Email**
   - Turn **off** “Confirm email” (wording may be “Enable email confirmations”).
   - Save.

3. Restart the web dev server: `npm run dev -w apps/web`.

4. Sign up again with a **new email** (or delete the user under **Authentication → Users** and retry).

You should go straight to **Set up your kitchen** after **Create account** (no inbox step).

## If you want confirmation emails in production

1. **Authentication → Providers → Email** — keep confirmations on.
2. **Project Settings → Authentication → SMTP** — configure your own SMTP (Resend, SendGrid, etc.). Supabase’s built-in mail is rate-limited and often lands in spam.
3. Use the same **Site URL** and **Redirect URLs** as your production domain (e.g. `https://app.yourdomain.com/auth/callback`).

## “Auth session missing!”

Usually the confirmation or password-reset link opened **`/auth/callback`** but the browser never got session cookies (wrong redirect URLs, or an old callback handler). After pulling latest code, restart dev server and open the email link again—or disable confirm email and sign up fresh.

Required redirect URL: `http://localhost:3000/auth/callback`

## Still stuck?

- **Authentication → Logs** — look for `signup` / `user_confirmation_requested` errors.
- Confirm `apps/web/.env.local` URL and anon key match **Project Settings → API** (same project you edited above).
- Run SQL migrations `0001`–`0005` if onboarding fails after login with a database error.