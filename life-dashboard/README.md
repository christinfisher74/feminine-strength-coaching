# Feminine Strength Co. Life Dashboard

This is a separate dashboard under `/life-dashboard/`; it does not replace the coaching platform files in the repository root.

## One-time Supabase setup
1. In the existing Supabase project, open SQL Editor.
2. Run the contents of `SETUP.sql`.
3. In Supabase Authentication, create a user for the dashboard (email + password). Keep public sign-ups disabled if this is for personal use.
4. Once GitHub Pages publishes the folder, open the dashboard URL and sign in.

The app uses the existing root `config.js` publishable key and Supabase URL. The publishable key is intended for browser use; do not place a service-role key in this app.

## Privacy
Dashboard rows are protected by row-level security and scoped to the authenticated user. The GitHub repository is public, so the HTML/CSS/JS source is publicly readable. Do not put secrets or highly sensitive financial credentials in dashboard notes.
