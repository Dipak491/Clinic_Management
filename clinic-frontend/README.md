# ClinicPro — Frontend

React 18 single-page application for the Clinic Management System. Built with Vite, Tailwind CSS, and a clean role-based UI for ADMIN, DOCTOR, and RECEPTIONIST roles.

---

## 🛠️ Tech Stack

| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 18.x | UI Library |
| Vite | 5.x | Build Tool & Dev Server |
| Tailwind CSS | 3.x | Utility-first CSS Framework |
| React Router DOM | 6.x | Client-side Routing |
| Axios | 1.x | HTTP Client with Interceptors |
| React Hook Form | 7.x | Form State Management & Validation |
| Recharts | 2.x | Dashboard Charts (Bar Charts) |
| React Hot Toast | 2.x | Toast Notifications |
| Headless UI | 1.x | Accessible Modal Dialogs |
| date-fns | 2.x | Date Formatting |

---

## 📁 Project Structure

```
src/
│
├── main.jsx                    # ReactDOM.createRoot entry point
├── App.jsx                     # Root component with all routes
├── index.css                   # Tailwind directives + custom component classes
│
├── context/
│   └── AuthContext.jsx          # JWT auth state, login/logout, useAuth() hook
│
├── services/
│   ├── api.js                   # Axios instance + request/response interceptors
│   ├── authService.js           # login, register, getMe, getAllUsers
│   ├── patientService.js        # CRUD, search, getHistory
│   ├── doctorService.js         # CRUD, getAppointments
│   ├── appointmentService.js    # book, getAll, getSlots, updateStatus
│   ├── billingService.js        # generateBill, markAsPaid, downloadPdf
│   ├── prescriptionService.js   # create, getByAppointment, getByPatient
│   └── dashboardService.js      # getStats
│
├── components/
│   ├── Layout.jsx               # Sidebar + Navbar + <Outlet /> shell
│   ├── Sidebar.jsx              # Role-aware nav links (NavLink with active styles)
│   ├── Navbar.jsx               # Top bar — app title, user badge, logout
│   ├── PrivateRoute.jsx         # Redirects to /login if no token; role guard
│   ├── StatCard.jsx             # Dashboard stat card (title, value, icon, color)
│   ├── LoadingSpinner.jsx       # Centered Tailwind spinner
│   ├── ErrorMessage.jsx         # Red error box component
│   ├── PatientForm.jsx          # Add/Edit patient modal (react-hook-form)
│   ├── AppointmentTable.jsx     # Appointments table with status badges
│   └── BillingForm.jsx          # Generate bill modal with real-time total
│
└── pages/
    ├── LoginPage.jsx            # Login form → sets JWT in localStorage
    ├── RegisterPage.jsx         # ADMIN-only: create new staff account
    ├── DashboardPage.jsx        # Stat cards + monthly revenue + weekly charts
    ├── PatientsPage.jsx         # Search + paginated table + add/edit/delete
    ├── PatientDetailPage.jsx    # Patient info + tabs (Appointments, Bills, Prescriptions)
    ├── AppointmentPage.jsx      # Filters + book modal with live slot picker
    ├── BillingPage.jsx          # Bills table + generate bill + download PDF
    ├── DoctorsPage.jsx          # ADMIN: doctor profiles table + add/edit modal
    └── PrescriptionPage.jsx     # Write prescription with dynamic medicine rows
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Backend running on `http://localhost:8080`

### Install and Run

```bash
cd clinic-frontend
npm install
npm run dev
```

App runs on: **http://localhost:5173**

---

## 🔌 API Proxy

All `/api/*` requests are proxied through Vite to the backend — no CORS issues:

```js
// vite.config.js
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true,
    }
  }
}
```

The API base URL in `services/api.js` is `/api` (relative), so all calls go:
```
Browser → Vite :5173/api/... → Spring Boot :8080/api/...
```

---

## 🔐 Authentication Flow

```
1. User submits login form
2. POST /api/auth/login → receives { token, userId, name, email, role }
3. Token + user stored in localStorage
4. Axios request interceptor attaches "Authorization: Bearer <token>" to every request
5. Axios response interceptor catches 401 → clears storage → redirects to /login
6. PrivateRoute checks localStorage for token on every protected route
```

---

## 🗺️ Routing

```
/login              → LoginPage (public)
/dashboard          → DashboardPage (all roles)
/patients           → PatientsPage (all roles)
/patients/:id       → PatientDetailPage (all roles)
/appointments       → AppointmentPage (all roles)
/billing            → BillingPage (ADMIN, RECEPTIONIST)
/prescriptions      → PrescriptionPage (ADMIN, DOCTOR)
/doctors            → DoctorsPage (ADMIN only)
/register           → RegisterPage (ADMIN only)
/                   → redirect to /dashboard
/*                  → redirect to /dashboard
```

**Role-based access** is enforced in two places:
1. **Sidebar** — nav items filtered by `user.role`
2. **PrivateRoute** — `allowedRoles` prop redirects unauthorized users

---

## 🎨 UI Design System

### Custom Component Classes (index.css)

```css
.btn-primary    /* Blue filled button */
.btn-secondary  /* Gray outlined button */
.input-field    /* Standard form input with border and focus ring */
.label          /* Form label (text-sm, font-medium) */
.card           /* White card with shadow and rounded corners */
```

### Status Badge Colors

| Status | Style |
|--------|-------|
| BOOKED | `bg-blue-100 text-blue-800` |
| COMPLETED | `bg-green-100 text-green-800` |
| CANCELLED | `bg-red-100 text-red-800` |
| NO_SHOW | `bg-gray-100 text-gray-800` |
| PAID | `bg-green-100 text-green-800` |
| PENDING | `bg-amber-100 text-amber-800` |

---

## 📄 Page Descriptions

### 🏠 Dashboard
- 4 stat cards: Total Patients, Today's Appointments, Pending Bills, Today's Revenue
- Monthly Revenue Bar Chart (current year)
- Weekly Appointments Bar Chart (last 7 days)

### 🧑‍⚕️ Patients Page
- Search bar (by name or phone)
- Paginated table with patient code, name, age, gender, contact
- Add/Edit patient modal (react-hook-form with validation)
- Soft-delete (marks as inactive, not permanently removed)

### 🪪 Patient Detail Page
- Patient info card
- Tabbed view: Appointments | Bills | Prescriptions

### 📅 Appointments Page
- Filter by date, doctor, status
- Book Appointment modal with live slot picker:
  1. Select patient → 2. Select doctor → 3. Pick date → 4. Available slots load automatically
- Inline status update per appointment

### 💰 Billing Page
- Bill list with status badges
- Generate Bill modal with real-time total calculation
- Download PDF with authenticated `fetch` call → blob download

### 👨‍⚕️ Doctors Page *(ADMIN only)*
- Doctor profiles with schedule and fee
- Add/Edit modal with day-of-week toggle picker

### 💊 Prescriptions Page
- Write Prescription modal with dynamic medicine rows (add/remove)
- View prescriptions via Patient Detail page

### ➕ Register User Page *(ADMIN only)*
- Create staff accounts with role selection
- Contextual hints per role

---

## 🏗️ Build for Production

```bash
npm run build
# Output goes to dist/
```

Serve the `dist/` folder with any static web server (nginx, Apache, etc.)  
In production, configure your web server to reverse-proxy `/api` to the Spring Boot backend.

---

## 🌿 Environment Variables

For production, create `.env` in the `clinic-frontend/` directory:

```env
VITE_API_BASE_URL=https://your-backend-domain.com/api
```

Then update `src/services/api.js`:
```js
baseURL: import.meta.env.VITE_API_BASE_URL || '/api'
```
