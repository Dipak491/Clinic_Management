# ClinicPro — Backend

Spring Boot 3 REST API for the Clinic Management System. Handles authentication, patient management, doctor scheduling, appointment booking, billing with PDF generation, and prescriptions.

---

## 🛠️ Tech Stack

| Technology | Version | Purpose |
|-----------|---------|---------|
| Java | 17 | Language |
| Spring Boot | 3.2.5 | Core Framework |
| Spring Security | 6.x | JWT Auth + Role-Based Access |
| Spring Data JPA | 3.x | Database ORM |
| Hibernate | 6.4 | JPA Implementation |
| MySQL | 8.x | Primary Database |
| jjwt | 0.11.5 | JWT Token Generation & Validation |
| MapStruct | 1.5.5 | DTO ↔ Entity Mapping |
| Lombok | 1.18.30 | Boilerplate (getters/setters/builders) |
| iText7 | 7.2.5 | PDF Bill Generation |
| Bean Validation | 3.x | Request Validation (@NotNull, @NotBlank) |
| Spring DevTools | — | Hot Reload (dev only) |

---

## 📁 Project Structure

```
src/main/java/com/clinic/
│
├── ClinicApplication.java          # Entry point (@SpringBootApplication)
├── DataInitializer.java            # Seeds default admin on first run
│
├── config/
│   ├── JwtConfig.java              # @ConfigurationProperties for jwt secret/expiry
│   └── SecurityConfig.java         # Security filter chain, CORS, BCrypt bean
│
├── controller/
│   ├── AuthController.java         # /api/auth — login, register, me, users
│   ├── PatientController.java      # /api/patients — CRUD + search + history
│   ├── DoctorController.java       # /api/doctors — CRUD + appointments
│   ├── AppointmentController.java  # /api/appointments — book, slots, status
│   ├── BillingController.java      # /api/billing — generate, pay, PDF
│   ├── PrescriptionController.java # /api/prescriptions — create, get
│   └── DashboardController.java    # /api/dashboard — stats
│
├── dto/
│   ├── LoginRequest.java           # email + password
│   ├── LoginResponse.java          # token + userId + name + email + role
│   ├── UserDTO.java                # name, email, password, role, active
│   ├── PatientDTO.java             # all patient fields
│   ├── DoctorDTO.java              # userId, specialization, schedule, fee
│   ├── AppointmentDTO.java         # patientId, doctorId, date, timeSlot, status
│   ├── BillingDTO.java             # fees, paymentMode, paymentStatus, total
│   ├── PrescriptionDTO.java        # diagnosis, medicines (JSON), instructions
│   └── DashboardStatsDTO.java      # counts + monthly revenue + weekly appointments
│
├── entity/
│   ├── User.java                   # @Table(name="users") — MySQL reserved word fix
│   ├── Patient.java                # patientCode unique, soft-delete (active flag)
│   ├── Doctor.java                 # OneToOne → User, availableDays as CSV string
│   ├── Appointment.java            # ManyToOne → Patient + Doctor, timeSlot as string
│   ├── Billing.java                # OneToOne → Appointment, ManyToOne → Patient
│   └── Prescription.java          # OneToOne → Appointment, medicines as TEXT (JSON)
│
├── enums/
│   ├── Role.java                   # ADMIN, DOCTOR, RECEPTIONIST
│   ├── Gender.java                 # MALE, FEMALE, OTHER
│   ├── AppointmentStatus.java      # BOOKED, COMPLETED, CANCELLED, NO_SHOW
│   ├── PaymentMode.java            # CASH, UPI, CARD
│   └── PaymentStatus.java          # PAID, PENDING
│
├── exception/
│   ├── ResourceNotFoundException.java   # 404
│   ├── BadRequestException.java         # 400
│   └── GlobalExceptionHandler.java      # @RestControllerAdvice — unified error shape
│
├── mapper/
│   ├── PatientMapper.java          # toDto, toEntity, updateEntityFromDto
│   ├── DoctorMapper.java           # maps user.name/email nested fields
│   ├── AppointmentMapper.java      # maps patient.name, doctor.user.name
│   ├── BillingMapper.java          # maps appointment.no, patient.name
│   └── PrescriptionMapper.java     # maps appointment.id, doctor.id
│
├── repository/
│   ├── UserRepository.java         # findByEmail, existsByEmail
│   ├── PatientRepository.java      # findByNameContaining, findTopByOrderByIdDesc
│   ├── DoctorRepository.java       # findByUserId, existsByUserId
│   ├── AppointmentRepository.java  # findByDoctorIdAndDate, findByStatus
│   ├── BillingRepository.java      # monthlyRevenue @Query, findByPaymentStatus
│   └── PrescriptionRepository.java # findByAppointmentId, findByPatientId
│
├── security/
│   ├── JwtConfig.java              # @ConfigurationProperties(prefix="app.jwt")
│   ├── JwtTokenProvider.java       # generateToken, extractUsername, validateToken
│   ├── UserDetailsServiceImpl.java # loadUserByUsername + inner UserDetailsImpl
│   └── JwtAuthFilter.java          # OncePerRequestFilter — extracts + validates JWT
│
├── service/
│   ├── AuthService.java            # login (AuthManager), register (BCrypt)
│   ├── PatientService.java         # CRUD + PatientCodeGenerator
│   ├── DoctorService.java          # CRUD, link to User
│   ├── AppointmentService.java     # slot algorithm, booking validation
│   ├── BillingService.java         # bill generation, PDF download
│   ├── PrescriptionService.java    # create + query
│   └── DashboardService.java       # aggregated stats + chart data
│
└── util/
    ├── PatientCodeGenerator.java         # P-001, P-002, ... (synchronized)
    ├── AppointmentNumberGenerator.java   # APT-2026-001, ... (synchronized)
    ├── BillNumberGenerator.java          # BILL-001, BILL-002, ... (synchronized)
    └── PdfGenerator.java                 # iText7 — styled bill PDF
```

---

## 🚀 Running the Backend

### Prerequisites
- Java 17 or higher
- MySQL 8.x running on `localhost:3306`

### Steps

```bash
# 1. Create the database (auto-created by Spring, but best practice to pre-create)
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS clinic_db CHARACTER SET utf8mb4;"

# 2. Configure credentials in application.properties
#    spring.datasource.username=root
#    spring.datasource.password=your_password

# 3. Run
cd clinic-backend
.\mvnw.cmd spring-boot:run        # Windows
./mvnw spring-boot:run            # Linux / Mac
```

Server starts on: `http://localhost:8080`

---

## ⚙️ Configuration Reference

`src/main/resources/application.properties`:

```properties
# ── Server ──────────────────────────────────────────────────────────────────
server.port=8080

# ── Database ─────────────────────────────────────────────────────────────────
spring.datasource.url=jdbc:mysql://localhost:3306/clinic_db?\
  createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=root
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# ── JPA / Hibernate ───────────────────────────────────────────────────────────
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect

# ── JWT ───────────────────────────────────────────────────────────────────────
app.jwt.secret=clinic_secret_key_dipak_narkhede_2025_secure_jwt_token_long_enough
app.jwt.expiration=86400000      # 24 hours

# ── Jackson ───────────────────────────────────────────────────────────────────
spring.jackson.serialization.write-dates-as-timestamps=false
spring.jackson.default-property-inclusion=non_null
```

---

## 🔐 Security Architecture

```
HTTP Request
    │
    ▼
JwtAuthFilter (OncePerRequestFilter)
    │  extracts Bearer token
    │  validates → sets SecurityContextHolder
    ▼
Spring Security Filter Chain
    │  checks .authorizeHttpRequests rules
    │  /api/auth/login, /register → permitAll()
    │  everything else → authenticated()
    ▼
Controller → @PreAuthorize("hasRole('ADMIN')") for admin-only endpoints
```

**Key design decisions:**
- `PasswordEncoder` bean is in `SecurityConfig` only (prevents circular dependency)
- `JwtAuthFilter` uses field injection (avoids Spring proxy issues)
- `AuthenticationManager` explicitly declared as `@Bean` (required in Spring Boot 3)
- CORS uses `setAllowedOriginPatterns("http://localhost:*")` to support any dev port

---

## 📅 Appointment Slot Algorithm

```
1. Load doctor → check availableDays contains the requested weekday
2. Generate all 30-minute slots between startTime and endTime
3. Query BOOKED + COMPLETED appointments for that doctor on that date
4. Remove occupied slots from the list
5. If date == today, also remove slots in the past
6. Return remaining available slots
```

---

## 🖨️ PDF Bill Generation (iText7)

The `PdfGenerator` creates a styled PDF with:
1. **Header** — "ClinicPro" (blue, centered) + subtitle
2. **BILL RECEIPT** banner (blue background, white text)
3. **Info table** (2 columns) — Bill No, Date, Patient, Patient Code, Doctor, Appointment No, Date, Time Slot
4. **Charges table** — Consultation Fee, Medicine Fee, Other Charges, Discount (if any), **TOTAL** (bold, highlighted)
5. **Footer** — Payment Mode, Payment Status, thank-you message

---

## 📊 Database Schema

```sql
-- Users (staff accounts)
CREATE TABLE users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('ADMIN','DOCTOR','RECEPTIONIST') NOT NULL,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Patients
CREATE TABLE patients (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  patient_code VARCHAR(20) UNIQUE NOT NULL,   -- P-001
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(255),
  age INTEGER,
  gender ENUM('MALE','FEMALE','OTHER'),
  blood_group VARCHAR(10),
  address TEXT,
  medical_history TEXT,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Doctors
CREATE TABLE doctors (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNIQUE,                       -- FK → users.id
  specialization VARCHAR(255) NOT NULL,
  qualification VARCHAR(255),
  experience_years INTEGER,
  consultation_fee DECIMAL(10,2),
  available_days VARCHAR(100),                 -- "MONDAY,TUESDAY,WEDNESDAY"
  start_time TIME,
  end_time TIME
);

-- Appointments
CREATE TABLE appointments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  appointment_no VARCHAR(50) UNIQUE,           -- APT-2026-001
  patient_id BIGINT,                           -- FK → patients.id
  doctor_id BIGINT,                            -- FK → doctors.id
  appointment_date DATE NOT NULL,
  time_slot VARCHAR(20),                       -- "09:00-09:30"
  status ENUM('BOOKED','COMPLETED','CANCELLED','NO_SHOW') DEFAULT 'BOOKED',
  symptoms TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Billing
CREATE TABLE billing (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  bill_no VARCHAR(50) UNIQUE,                  -- BILL-001
  appointment_id BIGINT UNIQUE,                -- FK → appointments.id
  patient_id BIGINT,                           -- FK → patients.id
  consultation_fee DECIMAL(10,2) DEFAULT 0,
  medicine_fee DECIMAL(10,2) DEFAULT 0,
  other_charges DECIMAL(10,2) DEFAULT 0,
  discount DECIMAL(10,2) DEFAULT 0,
  total_amount DECIMAL(10,2) NOT NULL,
  payment_mode ENUM('CASH','UPI','CARD'),
  payment_status ENUM('PAID','PENDING') DEFAULT 'PENDING',
  billed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Prescriptions
CREATE TABLE prescriptions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  appointment_id BIGINT UNIQUE,                -- FK → appointments.id
  doctor_id BIGINT,                            -- FK → doctors.id
  patient_id BIGINT,                           -- FK → patients.id
  diagnosis TEXT,
  medicines TEXT,                              -- JSON string array
  instructions TEXT,
  follow_up_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🔌 Complete REST API Reference

### Authentication — `/api/auth`
```
POST   /login                  Public  — { email, password } → { token, userId, name, role }
POST   /register               ADMIN   — { name, email, password, role } → UserDTO
GET    /me                     Any     — returns current user info
GET    /users                  ADMIN   — list all users
```

### Patients — `/api/patients`
```
GET    /                       Any     — paginated list (page, size, sort params)
POST   /                       Any     — create patient → auto-generates patientCode
GET    /{id}                   Any     — get patient by ID
PUT    /{id}                   Any     — update patient
DELETE /{id}                   Any     — soft delete (sets active=false)
GET    /search?q={query}       Any     — search by name or phone
GET    /{id}/history           Any     — all appointments for patient
GET    /list                   Any     — all active patients (no pagination)
```

### Doctors — `/api/doctors`
```
GET    /                       Any     — all doctor profiles
POST   /                       ADMIN   — create doctor (links to existing user)
GET    /{id}                   Any     — get doctor by ID
PUT    /{id}                   ADMIN   — update doctor profile
DELETE /{id}                   ADMIN   — delete doctor
GET    /{id}/appointments      Any     — appointments for doctor (optional ?date=)
```

### Appointments — `/api/appointments`
```
GET    /                       Any     — list with filters (?doctorId, ?patientId, ?date, ?status)
POST   /                       Any     — book appointment (validates slot availability)
GET    /today                  Any     — today's appointments sorted by time
GET    /slots?doctorId=&date=  Any     — available time slots for doctor on date
GET    /{id}                   Any     — get appointment by ID
PUT    /{id}/status?status=    Any     — update status (BOOKED/COMPLETED/CANCELLED/NO_SHOW)
DELETE /{id}                   Any     — cancel appointment
```

### Billing — `/api/billing`
```
POST   /                            Any     — generate bill (server-side total calculation)
GET    /{id}                        Any     — get bill by ID
GET    /appointment/{appointmentId} Any     — get bill by appointment
GET    /patient/{patientId}         Any     — all bills for a patient
PUT    /{id}/pay?mode={CASH|UPI|CARD} Any   — mark bill as paid
GET    /{id}/pdf                    Any     — download PDF (application/pdf)
GET    /report                      ADMIN   — monthly revenue report
```

### Prescriptions — `/api/prescriptions`
```
POST   /                       Any     — create prescription
GET    /appointment/{id}       Any     — get by appointment ID
GET    /patient/{id}           Any     — all prescriptions for patient
GET    /doctor/{id}            DOCTOR  — all prescriptions by doctor
```

### Dashboard — `/api/dashboard`
```
GET    /stats                  Any     — { totalPatients, todayAppointments, pendingBills, todayRevenue, monthlyRevenue[], weeklyAppointments[] }
```

---

## 🏗️ Build for Production

```bash
cd clinic-backend
./mvnw clean package -DskipTests
java -jar target/clinic-backend-0.0.1-SNAPSHOT.jar
```

For production, update `application.properties`:
```properties
spring.jpa.hibernate.ddl-auto=validate   # never 'create' or 'update' in prod
app.jwt.secret=<strong-random-256bit-key>
```
