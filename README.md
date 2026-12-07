# Project Curious

A playful, mobile-first questionnaire with a private response dashboard. The app uses the existing classic-computers-dev Supabase project but stores data in its own isolated curious_responses table.

## Features
- Multi-step questionnaire with multiple-choice and free-text answers
- Clear consent notice before submission
- Private dashboard with email/password login
- Row Level Security: public visitors can insert consented responses only; only chicomkandawire0@gmail.com can read them

## Supabase setup already completed
- Created public.curious_responses in project classic-computers-dev (hguxnktqchseagjrvbws).
- Enabled Row Level Security.
- Added public insert policy requiring consent.
- Added a SELECT policy restricted to the admin email above.
- No existing Classic Computers tables were changed.

## Admin account
- chicomkandawire0@gmail.com already exists in Supabase Auth and its email is confirmed.
- Do not create a duplicate account.
- Sign in at /login with the existing account password.
- The private response dashboard is at /admin.
- Keep public sign-ups disabled in Supabase Authentication settings. Existing users must still be allowed to sign in.

## Run locally
1. Copy .env.example to .env.local.
2. Run npm install.
3. Run npm run dev.
4. Open http://localhost:3000.

## Deploy
1. Push the contents of this folder to MkandawireChico/project-curious on the main branch.
2. The Vercel project project-curious is connected to this GitHub repository.
3. The two environment variables shown in .env.example are configured in Vercel for production, preview, and development.
4. Each push to main triggers a Vercel deployment. Confirm the deployment succeeds before sharing the URL.
5. Test a response submission, then sign in at your deployed URL/login and confirm the response appears at /admin.

Do not place a Supabase service-role key in GitHub or Vercel environment variables for this browser-only app. The publishable key is the only key required.

## Security
- The publishable key is intended for browser use. Never add a Supabase secret or service-role key to this app.
- The public questionnaire does not expose response reads.
- Only the admin email is permitted to read response rows by the database policy.
- Participants are told their answers will be sent to the person who shared the link and must consent before submission.

## Cleanup after use
Delete only the public.curious_responses table and its policies if you no longer need Project Curious. Do not delete or reset the Classic Computers Supabase project.
