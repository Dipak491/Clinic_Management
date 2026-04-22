# 🏥 ClinicPro — Clinic Management System

A **production-ready, full-stack Clinic Management System** built with Spring Boot 3 (backend) and React 18 (frontend). Designed for small to medium clinics to manage patients, doctors, appointments, billing, and prescriptions — all in one place.

---

## 📸 Overview

| Module | Description |
|--------|-------------|
| 🔐 Auth | JWT-based login, role-based access (ADMIN / DOCTOR / RECEPTIONIST) |
| 🧑‍⚕️ Patients | Add, search, edit, soft-delete patients with auto-generated codes (P-001) |
| 👨‍⚕️ Doctors | Doctor profiles with specialization, schedule, and consultation fee |
| 📅 Appointments | Live time-slot picker, status tracking (BOOKED → COMPLETED) |
| 💰 Billing | Generate bills, mark as paid, download PDF receipts |
| 💊 Prescriptions | Dynamic medicine rows, follow-up dates, view per patient |
| 📊 Dashboard | Stats cards + monthly revenue and weekly appointment charts |

---

## 🗂️ Project Structure

```
Clinic_Management/
├── clinic-backend/        # Spring Boot 3 REST API
└── clinic-frontend/       # React 18 + Vite SPA
```

---

## ⚙️ Tech Stack

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Java | 17 | Language |
| Spring Boot | 3.2.5 | Framework |
| Spring Security | 6.x | Authentication & Authorization |
| Spring Data JPA | 3.x | ORM / Database Access |
| MySQL | 8.x | Relational Database |
| JWT (jjwt) | 0.11.5 | Token-based Auth |
| MapStruct | 1.5.5 | DTO ↔ Entity Mapping |
| Lombok | 1.18.30 | Boilerplate Reduction |
| iText7 | 7.2.5 | PDF Bill Generation |
| Maven | 3.x | Build Tool |

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 18.x | UI Library |
| Vite | 5.x | Build Tool / Dev Server |
| Tailwind CSS | 3.x | Utility-first Styling |
| Axios | 1.x | HTTP Client |
| React Router DOM | 6.x | Client-side Routing |
| React Hook Form | 7.x | Form Management |
| Recharts | 2.x | Charts / Graphs |
| React Hot Toast | 2.x | Toast Notifications |
| Headless UI | 1.x | Accessible Modals |
| date-fns | 2.x | Date Utilities |

---

## 🚀 Getting Started

### Prerequisites

- Java 17+
- Maven 3.8+ (or use the included `mvnw` wrapper)
- MySQL 8.x running locally
- Node.js 18+ and npm

---

### 1. Database Setup

```sql
CREATE DATABASE clinic_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

> The app uses `createDatabaseIfNotExist=true` so the DB is auto-created on first run.

---

### 2. Backend Setup

```bash
cd clinic-backend

# Using Maven wrapper (no Maven installation needed)
./mvnw spring-boot:run          # Linux/Mac
.\mvnw.cmd spring-boot:run      # Windows
```

The backend starts on **http://localhost:8080**

**Default admin account** is created automatically on first run:
- Email: `admin@clinic.com`
- Password: `admin123`

> Configure your MySQL credentials in `src/main/resources/application.properties`

---

### 3. Frontend Setup

```bash
cd clinic-frontend
npm install
npm run dev
```

The frontend starts on **http://localhost:5173**

---

### 4. Open in Browser

Navigate to **http://localhost:5173** and log in with:
```
Email:    admin@clinic.com
Password: admin123
```

---

## 👥 User Roles

| Role | Permissions |
|------|------------|
| **ADMIN** | Full access — manages doctors, registers new users, all modules |
| **DOCTOR** | Appointments, patients, prescriptions |
| **RECEPTIONIST** | Patients, appointments, billing |

> New users are created by an Admin via **Sidebar → Register User**

---

## 📁 Backend Package Structure

```
com.clinic/
├── config/          # SecurityConfig, JwtConfig
├── controller/      # REST controllers (7)
├── dto/             # Data Transfer Objects (9)
├── entity/          # JPA Entities (6)
├── enums/           # Role, Gender, AppointmentStatus, PaymentMode, PaymentStatus
├── exception/       # GlobalExceptionHandler, custom exceptions
├── mapper/          # MapStruct mappers (5)
├── repository/      # Spring Data JPA repos (6)
├── security/        # JwtAuthFilter, JwtTokenProvider, UserDetailsServiceImpl
├── service/         # Business logic services (7)
├── util/            # PatientCodeGenerator, AppointmentNumberGenerator, PdfGenerator
└── DataInitializer  # Seeds default admin on startup
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | Public | Login → returns JWT |
| POST | `/api/auth/register` | ADMIN | Create staff account |
| GET | `/api/auth/me` | Any | Current user info |
| GET | `/api/auth/users` | ADMIN | List all users |

### Patients
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/patients` | Paginated list |
| POST | `/api/patients` | Create (auto P-001 code) |
| GET | `/api/patients/{id}` | Get by ID |
| PUT | `/api/patients/{id}` | Update |
| DELETE | `/api/patients/{id}` | Soft delete |
| GET | `/api/patients/search?q=` | Search by name/phone |
| GET | `/api/patients/{id}/history` | Appointment history |

### Doctors
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/doctors` | List all doctors |
| POST | `/api/doctors` | Create doctor profile |
| PUT | `/api/doctors/{id}` | Update |
| DELETE | `/api/doctors/{id}` | Delete |
| GET | `/api/doctors/{id}/appointments` | Doctor's appointments |

### Appointments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/appointments` | List (filter by doctor/patient/date/status) |
| POST | `/api/appointments` | Book appointment |
| GET | `/api/appointments/today` | Today's appointments |
| GET | `/api/appointments/slots?doctorId=&date=` | Available time slots |
| PUT | `/api/appointments/{id}/status?status=` | Update status |
| DELETE | `/api/appointments/{id}` | Cancel |

### Billing
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/billing` | Generate bill |
| GET | `/api/billing/{id}` | Get bill |
| GET | `/api/billing/appointment/{apptId}` | Bill by appointment |
| GET | `/api/billing/patient/{patientId}` | Patient billing history |
| PUT | `/api/billing/{id}/pay?mode=` | Mark as paid |
| GET | `/api/billing/{id}/pdf` | Download PDF |

### Prescriptions
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/prescriptions` | Create prescription |
| GET | `/api/prescriptions/appointment/{id}` | By appointment |
| GET | `/api/prescriptions/patient/{id}` | By patient |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | Total patients, today's appointments, revenue, pending bills |

---

## 🔐 Security

- **Stateless JWT** — no sessions, token stored in `localStorage`
- **BCrypt** password hashing
- **Role-based method security** via `@PreAuthorize`
- **CORS** configured for all `localhost:*` ports (development)
- Token expiry: 24 hours (configurable via `app.jwt.expiration`)

---

## 📄 Auto-Generated Codes

| Type | Format | Example |
|------|--------|---------|
| Patient | `P-{3 digits}` | P-001, P-002 |
| Appointment | `APT-{year}-{3 digits}` | APT-2026-001 |
| Bill | `BILL-{3 digits}` | BILL-001 |

---

## 🖨️ PDF Bill

Bills are generated server-side using **iText7** and include:
- Clinic header (ClinicPro branding)
- Bill details (patient, doctor, appointment info)
- Itemized charges table (consultation fee, medicine fee, other charges, discount)
- Total amount (bold, highlighted)
- Payment mode and status

---

## 📊 Dashboard Charts

- **Monthly Revenue Bar Chart** — PAID bills grouped by month for the current year
- **Weekly Appointments Bar Chart** — appointment count for the last 7 days

---

## 🗄️ Database Schema

```
users           → id, name, email, password, role, active, created_at
patients        → id, patient_code, name, phone, email, age, gender, blood_group, address, active
doctors         → id, user_id (FK), specialization, qualification, experience_years,
                  consultation_fee, available_days, start_time, end_time
appointments    → id, appointment_no, patient_id (FK), doctor_id (FK),
                  appointment_date, time_slot, status, symptoms, notes
billing         → id, bill_no, appointment_id (FK), patient_id (FK),
                  consultation_fee, medicine_fee, other_charges, discount,
                  total_amount, payment_mode, payment_status, billed_at
prescriptions   → id, appointment_id (FK), doctor_id (FK), patient_id (FK),
                  diagnosis, medicines (JSON text), instructions, follow_up_date
```

---

## 🛠️ Configuration

`clinic-backend/src/main/resources/application.properties`:

```properties
# Database
spring.datasource.url=jdbc:mysql://localhost:3306/clinic_db?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=root

# JWT
app.jwt.secret=your_secret_key_here
app.jwt.expiration=86400000    # 24 hours in ms

# JPA
spring.jpa.hibernate.ddl-auto=update
```

---

## 📦 Building for Production

### Backend
```bash
cd clinic-backend
./mvnw clean package -DskipTests
java -jar target/clinic-backend-0.0.1-SNAPSHOT.jar
```

### Frontend
```bash
cd clinic-frontend
npm run build
# Output in dist/ — serve with nginx or any static server
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👤 Author

**Dipak Narkhede**
- GitHub: [@Dipak491](https://github.com/Dipak491)
- Email: dipakn491@gmail.com
