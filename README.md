# Robotics Club 2027 Recruitment

A pixel-art 3D recruitment portal for the Robotics Club. Choose **Explore demo** to open the planet hub. Select Earth, Mars, or Neptune to zoom into its landscape and open either challenge. The demo requires no credentials or applicant information.

## Run locally

Install Node.js 22, run `npm ci`, then `npm run dev`. Open `http://localhost:3000`. Use `npm run typecheck` and `npm run build` for the TypeScript and production build checks.

## AMR and application mode

The Supabase migrations in `supabase/migrations` create dedicated 2027 applicant and submission tables with row-level security and the private `recruitment-2027` upload bucket. The database blocks application writes during the draft. To enable accounts in a controlled test project, set `applications_open` to `true` in `recruitment_2027_private.settings` as the migration owner, set the Supabase URL and publishable key, and set `NEXT_PUBLIC_RECRUITMENT_OPEN=true` before building. Keep both switches closed for the public draft. Only the publishable key belongs in this app.

Before opening recruitment, configure the approved site origin in AMR Auth redirect URLs, verify signup and email delivery with test accounts, and verify cross-account access denial for profiles and attachments. Login currently uses the entry number, personal Gmail, and password. Supporting login with only entry number and password requires a private identity lookup.

## Challenge previews

The demo opens all six shortcuts from the planet surfaces. Earth includes a bounded math grader and a command-driven drone farm, Mars includes two file-based challenges, and Neptune includes a circuit brief and a playable filter puzzle. Replace the draft model and PDFs with organizer-approved originals and verify the live submission paths before opening recruitment.
