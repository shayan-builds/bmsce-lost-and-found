# BMSCE Lost & Found Portal 🎓

### A centralized platform to report, discover, and recover lost belongings at BMS College of Engineering.

BMSCE Lost & Found is a campus-focused web application that streamlines the process of reporting lost and found items. Students can browse approved reports and submit claims, while administrators manage verification, item custody, recovery, and disposal.

## ✨ Features

### Student
- **Authentication:** Sign up and sign in using BMSCE email addresses.
- **Item Reporting:** Report lost or found belongings with descriptions, categories, and campus locations.
- **Browse & Search:** Explore approved reports and filter items.
- **Claim Management:** Submit item-specific claims and track their status.
- **Image Uploads:** Upload and securely view item images.

### Administrator
- **Report Verification:** Approve or reject submitted reports.
- **Claim Verification:** Review claims and approve or reject them with reasons.
- **Vault Management:** Track item storage and manage handovers.
- **Disposal Management:** Record eligible unclaimed item disposal.
- **Audit Logs:** Review important administrative and recovery activities.
- **Analytics:** Monitor reports, claims, recoveries, and trends.

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS 4 |
| Backend Services | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Storage | Supabase Storage |
| Security | Row Level Security (RLS) |
| Icons & Animations | Lucide React, Motion |

## 🏗️ Architecture

```text
             Students / Admins
                     |
                     v
              React Application
              (TypeScript + Vite)
                     |
                     v
                  Supabase
               /     |     \
              v      v      v
           Auth   Database  Storage
                     |
                     v
              RLS Policies
              & Secure RPCs
```

The application uses Supabase for authentication, database operations, and image storage. Access to protected data and administrative operations is enforced through database policies and authorized functions.

## 📁 Project Structure

```text
bmsce-lost-and-found/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── common/
│   │   └── student/
│   ├── data/
│   ├── lib/
│   ├── types/
│   ├── App.tsx
│   └── main.tsx
├── supabase/
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

## 🚀 Getting Started

### Prerequisites
- Node.js 22.12 or later (Node 22)
- npm
- Git
- A configured Supabase project

### 1. Clone the repository

```bash
git clone https://github.com/shayan-builds/bmsce-lost-and-found.git
cd bmsce-lost-and-found
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
VITE_SUPABASE_STORAGE_BUCKET=item-images
```

Use your own Supabase project credentials. Never expose a `service_role` key in frontend code.

### 4. Start the development server

```bash
npm run dev
```

Open the local URL displayed in the terminal.

> **Database setup:** The SQL files in `supabase/` extend an existing database; they do not create the complete foundational schema. A new Supabase project also needs the base `profiles`, `items`, and `claims` tables, the `is_admin()` function, profile provisioning, and required base policies. Obtain the approved foundational setup before applying the included SQL scripts. Review the original setup instructions and SQL dependencies before running database changes.

## 🔐 Security

- Row Level Security controls access to database records.
- Administrative operations use protected database functions and authorization checks.
- Item images are stored in a private Supabase Storage bucket.
- Signed URLs are used to access protected images.
- Administrator privileges are determined through protected profile roles.
- Sensitive credentials must remain outside the frontend source code.

## ⚙️ Available Commands

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Generate production build |
| `npm run preview` | Preview production build |
| `npm run format` | Format project files |
| `npx tsc --noEmit` | Check TypeScript |

## 🔮 Future Scope

- Improved search and item-matching capabilities.
- Email or in-app notifications for claim updates.
- Enhanced recovery analytics and reporting.
- Additional accessibility and usability improvements.
- Automated testing and deployment workflows.

## 👨‍💻 Project

**BMSCE Lost & Found Portal**

Developed to make campus lost-property reporting and recovery more organized, transparent, and accessible.

**Repository:** [shayan-builds/bmsce-lost-and-found](https://github.com/shayan-builds/bmsce-lost-and-found)

---

<p align="center">
  <strong>Making campus recovery simpler, one item at a time. 🎓</strong>
</p>
