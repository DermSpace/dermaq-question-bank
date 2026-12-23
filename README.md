# DERMAQ – Supabase authentication update

Upload all files in this folder to the root of the existing GitHub repository, replacing older files, then commit.

## Supabase configuration
In Authentication → URL Configuration:
- Site URL: https://dermspace.github.io/dermaq-question-bank/
- Add that same URL to Redirect URLs.

In Authentication → Sign In / Providers → Email, ensure email/password is enabled.

`config.js` contains the project URL and public publishable key supplied by the owner. Never add a secret/service_role key.

## Current functionality
- Email/password registration
- Sign in and sign out
- Email confirmation flow (if enabled in Supabase)
- Password reset email request
- Automatic profile creation through the SQL trigger already installed

## Limitations
- Question attempts and bookmarks still use browser local storage and are not synced across devices.
- Sample question content is still in questions.js.
- Sample answer keys are visible in front-end JavaScript; do not use for a real high-stakes or paid examination.
- Secure server-side marking, admin provisioning and question management are still required.
- Verify all medical content and references before public release.
