# BMSCE Lost & Found Portal

A React web application for reporting and finding lost property at BMS College of Engineering (BMSCE). Students can submit lost and found reports, browse approved reports, and claim items. Administrators can verify reports and claims, manage physical custody, and record disposal and recovery activity.

> **Important Supabase setup note:** This repository does not contain the original/base database schema or the server-side profile provisioning setup. The SQL scripts in `supabase/` extend existing `profiles`, `items`, and `claims` tables and rely on `public.is_admin()`. A new Supabase project cannot support the portal by running these scripts alone. See [Supabase Setup](#supabase-setup) before configuring a project.

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture and Project Structure](#architecture-and-project-structure)
- [Run Locally](#run-locally)
- [Supabase Setup](#supabase-setup)
- [Authentication and Roles](#authentication-and-roles)
- [Build and Workflow Checks](#build-and-workflow-checks)
- [Troubleshooting](#troubleshooting)
- [Security Notes](#security-notes)
- [Contributing](#contributing)

---

## Project Overview

Lost property can be difficult to report, identify, verify, and return through informal channels. This portal brings those steps into one campus-focused application and records the main decisions made during item recovery.

### Objectives

- Provide students with a consistent way to report lost or found property.
- Allow students to browse approved reports and submit claims with item-specific identifying details.
- Provide administrators with tools to verify reports and claims.
- Support tracking of physical custody through vault management.
- Record disposal and recovery activity.
- Protect sensitive item data and images through Supabase authorization rules.
- Maintain important workflow events for administrative review and recovery analytics.

The intended users are BMSCE students and authorized administrators.

A student signs in, reports or browses items, and can submit a claim. An administrator reviews reports and claims, can record an item in the vault and later check it out, and can execute eligible disposal.

The browser uses Supabase Auth and calls Supabase database and Storage APIs. Authorization is also enforced through database Row Level Security (RLS) policies and restricted RPC functions.

This README describes the code and SQL files in this repository. It does not claim that a production deployment is available or that the included SQL scripts are a complete database export.

## Features

### Student Workflows

- **Authentication and Profiles:** Create an account or sign in using email and password. The sign-in screen checks that the email ends in `@bmsce.ac.in`. The application reads the signed-in user's profile to determine their role and display name.
- **Item Reporting and Browsing:** Submit a lost or found report with a category, campus location, description, and relevant identifying details. Browse items made visible by database policies.
- **Claims:** Submit item-specific answers and optional proof text, then view personal claims and their statuses.
- **Image Storage:** Upload supported images to a private Supabase Storage bucket. The application stores the object path with the item and requests temporary signed URLs for display.
- **Search and Filters:** Search and filter available items by location, floor, category, and status.

### Administrator Workflows

- **Item Report Verification:** Review lost and found reports and approve or reject pending reports. Database visibility rules limit student browsing to approved reports.
- **Claim Verification:** Review claims, approve pending claims through the `approve_claim` RPC, or reject them with a reason. The RPC checks eligibility and enforces at most one approved claim per item.
- **Vault Management:** View item and vault details, assign an item to a vault, shelf, or bin, and complete a confirmed checkout for the claimant on an approved claim.
- **Disposal Management:** View in-vault items and previously disposed records, then execute an allowed disposal method. Disposal is recorded transactionally with the item's status change and an audit event.
- **Audit Logs:** Review the event history for important item and claim actions.
- **Recovery Analytics:** View counts and trends for reports, claims, and handovers, with date and category filters.

### Nine Implemented Workflows

| Workflow | Implementation |
|---|---|
| Authentication and Profiles | Supabase email/password sign-in and sign-up, session restoration, and role/name lookup from `profiles`. |
| Item Reporting and Browsing | Lost/found item creation and querying, category/location mapping, and status/verification visibility enforced by database policies. |
| Student Claims | Claim submission and per-student claim listing; evidence is stored as proof text and answers. |
| Admin Verification | Report approval/rejection and claim approval/rejection, with approval eligibility checked server-side. |
| Image Storage | Private `item-images` bucket, uploader-folder checks, file type/size validation, and signed URLs. |
| Vault Management | Admin RPCs to read vault inventory and assign storage; checkout checks the approved claimant and updates item status. |
| Disposal Management | Admin disposal schedule and transactional disposal execution with item-state, claim, and audit checks. |
| Audit Logs | Append-only logs for report, verification, claim, vault check-in, handover, and disposal events. |
| Recovery Analytics | Admin calculations for report/claim totals and recovery counts/rates based on persisted data and handover events. |

## Technology Stack

Versions below reflect the project configuration and package files.

| Technology | Version / Role |
|---|---|
| Node.js | Node 22; use Node 22.12 or later for the installed Vite version. |
| React / React DOM | 19 |
| TypeScript | 5.7 |
| Vite | 8 |
| Tailwind CSS | 4 |
| Supabase | `@supabase/supabase-js` 2 |
| Motion | UI animations |
| Lucide React | Icons |
| Oxfmt | Code formatting |

The repository contains both `package-lock.json` and `pnpm-lock.yaml`. The instructions below use npm and `package-lock.json`.

## Architecture and Project Structure

### Frontend and Supabase Integration

- `src/main.tsx` mounts the React application and imports global styles.
- `src/App.tsx` restores the Supabase session, loads the matching profile, selects the student or admin view, and coordinates data fetches and actions.
- `src/components/` contains student, admin, authentication, and shared UI components.
- `src/lib/` contains the Supabase client and workflow/data-access functions.
- `src/types/` contains shared TypeScript types.

The Supabase client is initialized in `src/lib/supabase.ts` using:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Admin UI checks improve the user experience, but database RLS and server-side RPC checks are the security boundary.

### Database and Row Level Security

The SQL scripts assume Supabase's `auth` schema and pre-existing application tables.

They do **not** define the original:

- `public.profiles`
- `public.items`
- `public.claims`

They also do not define `public.is_admin()`, which is referenced by policies and RPC functions.

The base schema must contain the columns referenced by the application and SQL scripts. For example, item data includes report, category, location, image, status, perishable, deadline, and vault fields. Claim data includes claimant, status, priority, and evidence fields.

The `item_report_verification.sql` script adds `items.verification_status`.

The scripts are reviewable SQL files, not a Supabase CLI migration history. There is no `supabase/migrations/` directory or `supabase/config.toml`. Some scripts contain non-idempotent table, function, constraint, or policy creation statements. Review the destination database before running them. Do not blindly rerun scripts on a database where their objects already exist.

### Storage

`supabase/storage_item_images.sql` configures a private bucket named `item-images`, limited to 5 MiB and JPEG, PNG, and WebP files.

Authenticated uploaders can create objects in a folder named after their Auth user ID. Read policies permit the uploader, an administrator, or an authorized user viewing an approved visible item to access the object.

The application stores object paths and requests signed URLs valid for one hour.

The client can optionally use another bucket name through `VITE_SUPABASE_STORAGE_BUCKET`, but the included SQL script configures `item-images`. If another name is used, configure the matching bucket and policies yourself.

### Project Structure

```text
bmsce-lost-and-found/
|
|-- .figma/
|   `-- make/
|       `-- site.json
|
|-- public/                     # Static public assets
|
|-- src/
|   |-- App.tsx                 # Authentication and view coordination
|   |-- main.tsx                # React entry point
|   |-- index.css               # Global styles and Tailwind import
|   |-- assets/                 # Logo and image assets
|   |-- components/
|   |   |-- admin/              # Verification, vault, disposal, audit, analytics
|   |   |-- auth/               # Sign-in and account creation
|   |   |-- common/             # Shared UI components
|   |   `-- student/            # Reporting, browsing, claims, analytics
|   |-- data/                   # Campus locations and category data
|   |-- lib/                    # Supabase client and workflow functions
|   `-- types/                  # Shared TypeScript types
|
|-- supabase/                   # Reviewable SQL scripts
|
|-- index.html                  # Vite HTML shell
|-- package.json                # Dependencies and scripts
|-- package-lock.json           # npm lockfile
|-- pnpm-lock.yaml              # pnpm lockfile
|-- tsconfig.json               # TypeScript configuration
`-- vite.config.ts              # Vite and plugin configuration
```

## Run Locally

### Prerequisites

- Git
- Node.js 22.12 or later in the Node 22 line
- npm, installed with Node.js
- A Supabase account and a project configured for this application
- A code editor

See [Supabase Setup](#supabase-setup) before configuring the backend.

### Clone and Install

Open a terminal and run:

```bash
git clone https://github.com/shayan-builds/bmsce-lost-and-found.git

cd bmsce-lost-and-found

npm install
```

### Configure Environment Variables

Create a file named `.env.local` in the repository root.

Add the following variables:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY

# Optional; defaults to item-images
VITE_SUPABASE_STORAGE_BUCKET=item-images
```

Find the Project URL and publishable key in your own Supabase project's API settings.

Use the publishable/anon client key intended for browser applications.

**Never put a Supabase `service_role` key in a `VITE_` variable or frontend code.**

`.env.local` is covered by the repository's `.gitignore` pattern for `.env*`. Keep your credentials private and do not commit them.

Restart the Vite server after changing environment variables.

The application requires both `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. The storage bucket variable is optional.

### Start the Development Server

```bash
npm run dev
```

Open the local URL printed by Vite.

The configured default port is `8443`. The `PORT` environment variable can override it.

## Supabase Setup

### Important: Understand the Two Setup Scenarios

There are two different situations:

1. **Using an already configured Supabase project:** Clone the repository, add the correct project URL and publishable key, and use the existing configured backend.
2. **Creating a completely new Supabase project:** The repository does not contain all the foundational database definitions and provisioning setup required. Additional approved setup is necessary before the application can work.

Cloning the repository does not copy the original project's database, Auth users, Storage objects, bucket policies, or secrets.

### 1. Create a Supabase Project

Create a project in Supabase and copy its Project URL and publishable key into `.env.local`.

In Supabase Auth, enable email/password authentication and choose the email confirmation behavior for your project.

### 2. Establish the Missing Base Schema and Admin Helper

Before running the checked-in SQL scripts on a new project, the following prerequisites must already exist.

| Prerequisite | Required setup |
|---|---|
| `public.profiles` | Must contain at least `user_id`, `full_name`, `email`, and `role`. |
| `public.items` | Must contain the item report, category, location, status, image, perishable/deadline, creation, and vault fields used by the app and RPCs. |
| `public.claims` | Must contain at least `id`, `item_id`, `claimant_id`, `status`, `priority`, `answers`, `proof_text`, `rejection_reason`, and `created_at`. |
| `public.is_admin()` | A trusted function used by administrator policies and RPCs. |
| Auth-to-profile provisioning | A trusted server-side process that creates a profile for each Auth user. |
| Base RLS policies and grants | Student report/claim creation and the administrator read/update permissions required by the workflows. |
| Admin item-update policy | The administrator item-update policy expected by the vault workflow scripts. |

**These definitions are not included in this repository.**

The repository does not contain enough information to safely generate those foundational definitions or a profile-creation trigger. Obtain the approved base schema and provisioning setup from the project maintainer, or design and review them for your own project before continuing.

Do not assume that the nine SQL scripts create these prerequisites.

### 3. Configure Profiles and Roles

The application reads `profiles.role` to decide whether a user receives the student or administrator interface.

New users should receive the `student` role by default.

A trusted project owner/operator must promote an existing profile to `admin` through a protected server-side or database-administration process after verifying the person.

The browser does not create profiles or provide role promotion. Users must not be allowed to select `admin` during sign-up or update their own role.

If a matching profile is missing, the application cannot complete sign-in.

### 4. Review and Apply the SQL Scripts

The nine SQL files in `supabase/` extend an existing database. They are not a complete database initialization package.

There is no automatic database setup during `npm install` or application startup.

After the base schema, admin helper, profile provisioning, and required base policies have been established, review the scripts and their prerequisites before applying them.

Recommended dependency order:

| Order | SQL File | Purpose and Prerequisites |
|---|---|---|
| 1 | `supabase/profile_access.sql` | Enables RLS, revokes broad profile access, grants authenticated read access to required profile columns, and adds `profiles_select_own`. Requires `public.profiles`. Stops if an `ALL` profile policy exists and drops existing profile SELECT policies, so review them first. |
| 2 | `supabase/items_access.sql` | Grants authenticated users a limited item browse-column set and adds item visibility policies. Requires the base `public.items` columns and compatible existing grants/policies. |
| 3 | `supabase/item_report_verification.sql` | Adds `items.verification_status`, its check constraint, and related policies and index. Requires `public.items` and `public.is_admin()`. Review existing policy and constraint state first. |
| 4 | `supabase/audit_logs.sql` | Creates `audit_logs`, event/metadata checks, indexes, RLS, audit functions, and triggers for item and claim changes. Requires `items`, `claims`, `items.verification_status`, `items.vault_location`, and `public.is_admin()`. |
| 5 | `supabase/claim_approval_rpc.sql` | Creates a partial unique index to enforce one approved claim per item and defines the admin-only `approve_claim` RPC. Requires `claims`, `items.verification_status`, and `public.is_admin()`. Resolve duplicate approved claims before applying. |
| 6 | `supabase/storage_item_images.sql` | Creates or updates the private `item-images` bucket and its Storage policies. Requires Supabase Storage objects, `public.is_admin()`, and `items.verification_status`. |
| 7 | `supabase/vault_management_access.sql` | Defines admin-only vault inventory and assignment RPCs. Requires base item columns, `public.is_admin()`, and audit setup. It expects the relevant administrator item-update policy to exist. |
| 8 | `supabase/vault_checkout_rpc.sql` | Defines admin-only approved-claim lookup and checkout RPCs. Requires the approved-claim index, audit setup, `profiles`, `items`, `claims`, and `public.is_admin()`. |
| 9 | `supabase/disposal_management_rpc.sql` | Creates `disposal_records`, disposal scheduling and execution RPCs, and related audit changes. Requires existing `audit_logs`, `items`, `claims`, and `public.is_admin()`. It is **not safe to rerun as a whole** after `disposal_records` exists. |

The order above reflects dependencies found in these files. It is not a guarantee that the scripts match an arbitrary existing database.

Some statements intentionally fail rather than silently replace unexpected policies or inconsistent state.

Back up and review your own project before applying database changes.

### 5. Storage Setup

Run `supabase/storage_item_images.sql` only after its prerequisites are present.

It creates or updates a private bucket named `item-images` with:

- Maximum file size: 5 MiB
- Supported formats: JPEG, PNG, WebP

The application uploads images under a folder beginning with the authenticated user's ID and saves the object path on the item.

Storage object reads are controlled by authorization policies. If you change `VITE_SUPABASE_STORAGE_BUCKET`, configure a matching private bucket and equivalent policies in your own project.

### 6. Updating the Disposal Schedule on an Already Configured Project

If `public.disposal_records` already exists, do not rerun the entire `disposal_management_rpc.sql` file. Its `CREATE TABLE` statement will fail because the table already exists.

The disposal schedule fix changes only `public.get_disposal_schedule()`.

Use the standalone `CREATE OR REPLACE FUNCTION public.get_disposal_schedule()` definition from the current SQL file, retaining the appropriate existing grants. Review the function and permissions before applying it.

## Authentication and Roles

The login screen uses Supabase Auth email/password methods.

It normalizes the submitted address and checks that it ends with `@bmsce.ac.in` before sign-up or sign-in.

This domain check is implemented in the browser UI. The repository does not include server-side enforcement of that domain rule. Configure your own Supabase Auth policy or server-side validation if the domain restriction must also be enforced against direct API requests.

After Auth returns a session, `src/App.tsx` reads the matching `profiles` row.

The profile role selects the student or administrator experience. A missing profile or a role other than `student` or `admin` is rejected by the application.

Database RLS and administrator-checking RPCs remain necessary even when a user is hidden from the administrator interface.

## Build and Workflow Checks

Available package scripts:

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Create the production build in `dist/`. |
| `npm run preview` | Serve the existing production build locally. Run the build first. |
| `npm run format` | Run Oxfmt on the project. |

### Create and Preview a Production Build

```bash
npm run build

npm run preview
```

There is no dedicated test or type-check script in `package.json`.

A TypeScript check can be run after installing dependencies:

```bash
npx tsc --noEmit
```

### Workflow Testing

To check the Supabase connection:

1. Configure your own project credentials.
2. Start the application.
3. Sign in with an account that has a correctly provisioned profile.
4. Verify that approved items load.
5. Test student and administrator workflows using accounts and data you control.

Administrator workflow testing additionally requires a securely assigned administrator profile, the database prerequisites, SQL scripts, and the appropriate RLS policies.

## Troubleshooting

| Problem | Checks |
|---|---|
| App reports missing Supabase configuration | Confirm `.env.local` is in the repository root and contains `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Restart Vite after editing it. |
| Supabase connection or fetch errors | Check the project URL/key and verify that the required tables, functions, grants, and RLS policies exist. |
| Sign-up/sign-in fails | Confirm email/password Auth is enabled, use an `@bmsce.ac.in` address, and check email confirmation settings. |
| Account cannot sign in after registration | Verify that the Auth user has a matching `profiles` row with role `student` or `admin`. The repository does not create profiles automatically. |
| Profile lookup or RLS error | Check that `profiles.user_id` matches the Auth user ID and that the own-profile SELECT policy and grant exist. |
| Student cannot see an item | Check item status, `verification_status`, and the relevant RLS policies. |
| Image upload fails | Confirm the private bucket name matches `VITE_SUPABASE_STORAGE_BUCKET` or the default `item-images`. Check the user's folder permissions and image format/size. |
| RPC function does not exist | Apply the relevant SQL script after its dependencies and verify the function name and signature. |
| SQL reports an existing relation, function, or policy | Do not blindly rerun the whole script. Inspect the existing object and apply only the intended reviewed change. |
| Build or install fails | Use a compatible Node version (Node 22.12 or later), run `npm install`, and inspect the first dependency or TypeScript error. |

## Security Notes

- The Supabase publishable key is intended for browser use; it does not replace database security.
- RLS, grants, and RPC authorization must be correctly configured.
- Never expose a `service_role` key in frontend code, `VITE_` variables, screenshots, or commits. A service-role key bypasses RLS.
- The item image bucket is private, and the application uses signed URLs instead of public bucket URLs.
- Administrator status is based on a protected profile role and is checked again by database policies and RPCs.
- Do not add a browser-facing role editor or trust a client-supplied role as authorization.
- Keep `.env.local` private.
- Use separate Supabase projects and credentials for personal development and production environments.

## Contributing

1. Fork the repository or clone it and create a feature branch.
2. Make a focused change and keep credentials and private data out of commits.
3. Run relevant checks, such as:

   ```bash
   npx tsc --noEmit
   npm run build
   ```

4. Review your changes:

   ```bash
   git diff
   git diff --check
   ```

5. Commit and push your branch, then open a pull request describing the change and checks performed.

Database changes should be reviewed separately against the target Supabase schema and policies. Do not apply SQL to a shared database without the project team's review.

---

**Project:** BMSCE Lost & Found Portal  
**Repository:** https://github.com/shayan-builds/bmsce-lost-and-found