# Bloom — Pastel Digital Planner

A responsive daily, weekly and monthly planner with a cute pastel look, account login, account creation, password reset, editable past dates, cloud-saved tasks, and a growing bean-to-tree reward.

## Important: GitHub Pages is not an account database
GitHub Pages only hosts static website files. It cannot securely store user accounts or passwords. This project uses **Supabase Auth + a Supabase database** for accounts and private task storage. Never put a Supabase `service_role` key in website code. Only use the public `anon` key in `app.js`; Row Level Security protects each user's rows.

## Setup

1. Create a free project at https://supabase.com/.
2. In Supabase, open **Project Settings → API**. Copy the Project URL and `anon` / publishable key.
3. Open `app.js` and replace:
   - `YOUR_SUPABASE_PROJECT_URL`
   - `YOUR_SUPABASE_ANON_PUBLIC_KEY`
4. In Supabase **SQL Editor**, run the contents of `supabase_schema.sql`.
5. In Supabase **Authentication → URL Configuration**, add your GitHub Pages URL to Site URL / Redirect URLs, for example:
   `https://YOUR-GITHUB-USERNAME.github.io/YOUR-REPOSITORY/`
6. In Authentication → Providers, enable Email. Configure the email confirmation and password-reset email templates as desired.
7. Test locally using a local web server (for example VS Code Live Server), then upload all files to a GitHub repository.
8. In GitHub, open **Settings → Pages**, choose deploy from your main branch and `/ (root)`, then save.

## Included

- Login, create account and email password-reset flow.
- Daily, weekly and monthly views.
- Pick any date to add, complete or delete tasks, including previous dates.
- Tasks are saved to the signed-in user's Supabase account.
- Completing tasks grows the reward from a bean → sprout → plant → potted tree → tree.
- Mobile-friendly layout.

## British Council study task

The planner is ready for you to add your British Council speaking practice as a Study task. Use this link:
https://learnenglish.britishcouncil.org/free-resources/speaking/a1/checking-understandingif

The task title can be “British Council — Checking understanding (A1)”. Open the resource from your task list separately; the planner does not embed or reproduce the lesson.

## Notes / next improvements

This is a clean starter version. It currently supports task title, category, time, completion and deletion. Editing an existing task's text, recurring reminders, drag-and-drop scheduling and a dedicated reset-password page can be added next.
