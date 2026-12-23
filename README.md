# RedPulse — Blood Donation Platform (Client)

**Live Website:** https://blood-donation-client-blush-zeta.vercel.app  
**Live API:** https://blood-donation-server-kappa-six.vercel.app

RedPulse is a full-stack community blood donation management platform built to connect blood donors with patients across all 64 districts and 497 upazilas of Bangladesh. It features role-based dashboards for Donors, Volunteers, and Administrators, real-time blood request lifecycle tracking, Stripe community funding, donor PDF directory export, and analytics charts.

## Key Features

- **JWT Email & Password Authentication**: Standard Donor registration (with ImgBB avatar upload, blood group, Bangladesh district/upazila selection, password confirmation, default `donor` role & `active` status) and login without email verification barriers.
- **Role-Based Dashboards (`Donor`, `Volunteer`, `Admin`)**:
  - **Donors**: Create, edit, delete, and manage donation requests (`pending`, `inprogress`, `done`, `canceled`), view up to 3 recent appeals on Dashboard Home (hidden until requests exist), paginate/filter My Donation Requests, and edit profile details. Blocked accounts are prevented from creating new requests.
  - **Admins**: Monitor total donors, collected funding, and request analytics (`Daily / Weekly / Monthly` charts via Recharts), manage all users (Block, Unblock, Make Volunteer, Make Admin) with status filters and pagination, and oversee all blood donation requests.
  - **Volunteers**: View platform statistics and charts, paginate and filter all donation requests, and update request fulfillment statuses without destructive edit/delete access.
- **Home Page Impact Banner**: Displays live database counters for Active Donors, Total Funding, and Total Requests alongside featured platform workflows and Contact Us messaging.
- **Public Blood Donor Search & PDF Export**: Keeps donor listings hidden initially and searches by blood group (`A+` through `O-`), district, and upazila with one-click printable PDF export via `jsPDF`.
- **Public Pending Requests & Private Donate Flow**: Guests browse pending appeals; logged-in users view full patient/hospital details and confirm blood donations via a modal that transitions requests to `inprogress`.
- **Stripe Funding Portal**: Private funding directory featuring a "Make a Contribution" modal, Stripe Hosted Checkout redirect flow, backend session verification, and paginated donor contribution history.
- **Modern UX**: Responsive sidebar dashboard (no top navbar in dashboard), Framer Motion animations, Dark/Light mode toggle persisted in `localStorage`, ImgBB avatar uploads, and custom toast/modal feedback (zero browser alert/confirm popups).

## Tech Stack & NPM Packages

- `react` & `react-dom`
- `react-router-dom`
- `axios`
- `tailwindcss` / `clsx` / `tailwind-merge`
- `framer-motion`
- `lucide-react`
- `react-hot-toast`
- `recharts`
- `jspdf`

## Environment Variables

Copy `.env.example` to `.env`:

```env
VITE_PORT=5174
VITE_API_URL=http://localhost:5001
VITE_IMGBB_API_KEY=your_imgbb_api_key
```

## Scripts

```bash
npm install
npm run dev
npm run build
npm run preview
```
