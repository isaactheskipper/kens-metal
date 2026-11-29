# Kens Metal Enquiry Management Dashboard — setup guide

The dashboard is an extension of the existing public website. It lives at `/dashboard/*` in the same React application; the public site and Smart Quote Builder are unchanged.

> No Supabase credentials were available while this code was written. The live GitHub Pages deployment therefore reports **“Dashboard unavailable”** until the steps below are completed. Do not treat the deployed dashboard as connected to a real database.

## 1. Create the Supabase project

1. Create a Supabase project.
2. In the SQL editor, run migrations in order: `0001_enquiry_dashboard.sql`, `0002_structured_location.sql`, `0003_secure_enquiry_submission.sql`, `0004_enquiry_lifecycle.sql`.
   - Migration 0001 creates the enquiry tables, the collision-safe `KM-YYYY-NNNNN` reference function, RLS policies (including anonymous insert for the public form), activity triggers, and the **private** `enquiry-files` storage bucket.
   - Migration 0002 adds `county`, `town` and `site_location` columns without affecting existing enquiries. If it has not been applied, the Quote Builder still stores those values in the enquiry's `specifications` and combined `location` fields.
   - Migration 0001 also enables Realtime for `enquiries` where supported.
   - Migration 0003 adds one `SECURITY DEFINER` RPC: `submit_enquiry(jsonb)`. It validates file metadata, verifies staged objects exist in the private bucket, detects duplicates by `client_request_id`, generates the reference, and inserts the enquiry plus file metadata atomically. Files are staged under `incoming/<client_request_id>/`; the bucket enforces MIME types and a 10 MB size limit. There is no anonymous enquiry lookup function: a retry re-stages files and the RPC returns `created: false` without creating a duplicate record (the newly staged files may be orphaned). Anonymous visitors have no SELECT, UPDATE or direct metadata INSERT privileges, and no service-role key is used in the browser. The previous `attach_enquiry_pdf` helper is removed because it relied on an unguessable UUID for authorization. This migration is required for public submissions.
   - Upload limitation: a UUID path is **not** authentication. Anonymous visitors can still create junk objects in a folder whose UUID they know. The path/MIME/size restrictions reduce but do not eliminate this. For strong ownership guarantees, move staging to an Edge Function that issues short-lived signed upload URLs or uploads server-side.
   - Migration 0004 maps legacy statuses onto the managed lifecycle (New→Received, Awaiting Customer→Quotation Sent, Won→Approved, Lost→Declined), adds the new status check constraint, and adds `previous_status`/`new_status` columns to `enquiry_activity` for status-change history. Apply it before using the new dashboard status selector.
   - If a customer sees an error about `submit_enquiry`, migration 0003 has not been applied yet. If they see “new row violates row-level security policy”, the anonymous insert policy from migration 0001 is missing; re-run it before using the live form.
3. In **Authentication → Providers → Email**, keep email/password enabled and **disable public sign-ups**. Staff accounts must be created by an administrator.

## 2. Create the first staff account securely

1. In **Authentication → Users**, use **Add user** to create the administrator with an email and a strong password.
2. In the SQL editor, grant that account access:
   ```sql
   insert into public.app_staff (email, role)
   values ('admin@yourcompany.example', 'admin')
   on conflict (email) do nothing;
   ```
3. Repeat for each additional staff member. Only emails in `app_staff` can read private enquiry data; RLS enforces this even if someone signs in.

## 3. Environment variables

Copy `.env.example` to `.env.local` and fill in:

```
VITE_SUPABASE_URL=https://YOURPROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_ANON_KEY
VITE_DEV_DASHBOARD=false
```

- Only the **anon/publishable** key is used in frontend code. It is safe to include in a browser build **because RLS is enabled on every private table and the storage bucket is private**.
- **Never** put the service-role key, database password or any private token in `.env.local`, source code, or GitHub.
- `.env` files are not committed.

## 4. Local development

```
npm install
npm run dev
```

Visit `/dashboard/login`. With credentials configured, sign in with a provisioned staff account.

If you do not have credentials, you can use the explicitly local development mode:

```
VITE_DEV_DASHBOARD=true npm run dev
```

Development mode:
- signs in with any non-empty email/password locally;
- stores submitted enquiries, files, notes and follow-ups in this browser's `localStorage` only;
- is clearly labelled in the UI;
- must **never** be used with real customer information.

## 5. GitHub Pages deployment

The existing workflow (`.github/workflows/deploy.yml`) builds and tests from `main`. To connect the deployed dashboard:

1. In the GitHub repository, add **Actions secrets** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. Pass them to the build step, for example:
   ```yaml
   - run: npm run build
     env:
       VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
       VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}
   ```
3. Leave `VITE_DEV_DASHBOARD` unset/false in production.
4. Verify `/dashboard/login` loads, unauthenticated `/dashboard/enquiries` redirects to login, and a provisioned staff account can sign in and see enquiries.

Do not commit a filled `.env` file or print secrets in logs.

## 6. How the Quote Builder submits

The customer-facing Quote Builder retains its PDF preview/download and `wa.me/254799203089` handoff. On the review step there is a separate **Submit enquiry to Kens Metal** action:

- it generates or reuses the current PDF;
- validates and stores customer/project fields, relevant specifications and reference file metadata;
- uploads the PDF and selected files to the private bucket under the assigned reference;
- creates the enquiry with status **New** and an activity record;
- uses a one-time client request ID so retrying after a failure cannot create duplicates.

If the backend is not configured, this action is replaced with an honest explanation and WhatsApp/PDF remain fully usable. A failed submission keeps all form data and shows a retryable error; it never claims success.

## 7. Security notes and limitations

- Anonymous visitors have an insert-only policy on `enquiries` and a scoped upload policy on the private storage bucket. They cannot select enquiries, notes, follow-ups or files.
- Signed URLs (60 seconds) are used for staff file access; there are no public file URLs.
- The public insert policy is necessary for the customer form. Add captcha/rate limiting at the edge if abuse becomes a concern.
- No automatic customer emails or WhatsApp messages are sent by the dashboard.
- Realtime is enabled for `enquiries`; the UI currently refreshes on navigation/Refresh rather than streaming live rows.
- The dashboard assumes a modest enquiry volume; filtering and pagination happen client-side after a limited query.
