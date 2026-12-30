<div align="center">

# 🔎 BMSCE Lost & Found Portal

## Lost it? Find it. Claim it. 🎒

**A centralized platform to report, discover and recover lost belongings at BMS College of Engineering.**

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_8-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)

[💡 Why](#-why-this-project) • [✨ Features](#-features) • [🔄 Journey](#-the-recovery-journey) • [🔐 Security](#-security-first) • [🚀 Quick Start](#-quick-start)

</div>

---

## 💡 Why This Project?

A misplaced ID card, a forgotten bottle, a missing calculator before an exam. This portal turns campus lost-property reporting and recovery into a process that is **organized, transparent and accessible**.

Students report items and submit claims. Administrators verify them and manage custody, recovery and disposal.

<!-- Add screenshots or a demo GIF here:
## 📸 Preview
| Browse Items | Admin Dashboard |
|:--:|:--:|
| ![Browse](screenshots/browse.png) | ![Admin](screenshots/admin.png) |
-->

## ✨ Features

<table>
<tr>
<th width="50%">🎓 For Students</th>
<th width="50%">🛡️ For Administrators</th>
</tr>
<tr>
<td valign="top">

- 🔑 **BMSCE email sign-up** and sign-in
- 📝 **Report** lost or found items with description, category and location
- 🔍 **Browse and filter** approved reports
- 🙋 **Claim** items and track status
- 🖼️ **Upload** and securely view images

</td>
<td valign="top">

- ✅ **Verify reports** before they go live
- ⚖️ **Review claims**, approving or rejecting with reasons
- 🗄️ **Vault management** for storage and handovers
- ♻️ **Disposal records** for eligible unclaimed items
- 📜 **Audit logs** of key activities
- 📊 **Analytics** on reports, claims, recoveries and trends

</td>
</tr>
</table>

## 🔄 The Recovery Journey

```mermaid
flowchart LR
    A([📝 Report item]) --> B{Admin review}
    B -->|Approved| C[🔍 Listed for students]
    B -->|Rejected| X([❌ Not published])
    C --> D[🙋 Claim submitted]
    D --> E{Claim review}
    E -->|Approved| F([🤝 Handover])
    E -->|Rejected| G([❌ Rejected with reason])
    C -.->|Eligible and unclaimed| H([♻️ Disposal recorded])
```

## 🔐 Security First

| Protection | How |
|:--|:--|
| 🧱 **Data access** | Row Level Security on database records |
| ⚙️ **Admin actions** | Protected database functions with authorization checks |
| 🖼️ **Item images** | Private Supabase Storage bucket, accessed by signed URLs |
| 👤 **Privileges** | Administrator rights set through protected profile roles |
| 🔑 **Secrets** | Sensitive credentials stay out of frontend code |

## 🏗️ Architecture

```mermaid
flowchart TD
    U([👥 Students and Admins]) --> R[⚛️ React App<br/>TypeScript + Vite]
    R --> S{{⚡ Supabase}}
    S --> A[🔑 Auth]
    S --> D[(🐘 PostgreSQL)]
    S --> T[🗂️ Storage]
    D --> P[🛡️ RLS Policies and Secure RPCs]
```

## 🧰 Tech Stack

| Layer | Technology |
|:--|:--|
| **Frontend** | React 19, TypeScript |
| **Build Tool** | Vite 8 |
| **Styling** | Tailwind CSS 4 |
| **Backend Services** | Supabase |
| **Database** | PostgreSQL |
| **Auth & Storage** | Supabase Auth, Supabase Storage |
| **Security** | Row Level Security (RLS) |
| **Icons & Animations** | Lucide React, Motion |

## 🚀 Quick Start

### Prerequisites

- Node.js 22.12 or later (Node 22)
- npm and Git
- A configured Supabase project

> [!IMPORTANT]
> **Database setup:** the SQL files in `supabase/` **extend an existing database** and do not create the full base schema. A new Supabase project also needs the `profiles`, `items` and `claims` tables, the `is_admin()` function, profile provisioning and base policies. Obtain the approved foundational setup first, and review the original setup instructions and SQL dependencies before running any database changes.

### 1. Clone and install

```bash
git clone https://github.com/shayan-builds/bmsce-lost-and-found.git
cd bmsce-lost-and-found
npm install
```

### 2. Configure environment variables

Create `.env.local` in the project root:

```env
VITE_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
VITE_SUPABASE_STORAGE_BUCKET=item-images
```

> [!CAUTION]
> Never expose a `service_role` key in frontend code.

### 3. Run it

```bash
npm run dev
```

Open the local URL shown in the terminal. 🎉

## ⚙️ Commands

| Command | Description |
|:--|:--|
| `npm run dev` | Start development server |
| `npm run build` | Generate production build |
| `npm run preview` | Preview production build |
| `npm run format` | Format project files |
| `npx tsc --noEmit` | Check TypeScript |

<details>
<summary><b>📁 Project Structure</b></summary>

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

</details>

## 🔮 Future Scope

- [ ] Improved search and item matching
- [ ] Email or in-app notifications for claim updates
- [ ] Enhanced recovery analytics and reporting
- [ ] More accessibility and usability improvements
- [ ] Automated testing and deployment workflows

---

<div align="center">

### Making campus recovery simpler, one item at a time. 🎓

**[⭐ Star this repository](https://github.com/shayan-builds/bmsce-lost-and-found)** if you find it useful

Built by [**Md Shayan Ibrahim**](https://github.com/shayan-builds)

</div>
