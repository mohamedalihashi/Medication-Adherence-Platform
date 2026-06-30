# Medication Adherence & Refill Management Platform

Intelligent Web and Mobile-Based Medication Adherence and Refill Management Platform for Chronic Disease Patients in Somalia, with Mobile Money Payment Integration (EVC Plus & Sahal).

## Overview

A centralized healthcare system that helps chronic-disease patients improve medication adherence, manage prescriptions, and request refills. It includes:

- **Web app** (React + Vite + Tailwind + Shadcn UI) for Admins, Doctors, and Pharmacists.
- **Mobile app** (Flutter) for Patients.
- **REST API backend** (Node.js + Express + MongoDB Atlas) with JWT auth and RBAC.
- **Real-time** chat & notifications (Socket.io), **push** notifications (FCM).
- **Mobile money** payments (EVC Plus, Sahal), **PDF** reports, **QR** prescription verification, and **multilingual** support (English/Somali).

## Architecture

```
medication-adherence-platform/
├── backend/    # Node.js + Express REST API (MVC)
├── frontend/   # React + Vite web dashboard
├── mobile/     # Flutter patient app
└── docs/       # ERD, DFD, Use Case, API documentation
```

The backend follows **MVC**: `models/` (Mongoose schemas), `controllers/` (business logic), `routes/` (Express routers), with `middleware/`, `services/`, and `utils/` for cross-cutting concerns.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Web Frontend | React.js, Vite, Tailwind CSS, Shadcn UI |
| Mobile | Flutter, Provider |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas + Mongoose |
| Auth | JWT, bcrypt, RBAC |
| Real-time | Socket.io |
| Push | Firebase Cloud Messaging |
| Uploads | Multer + Cloudinary |
| Payments | EVC Plus API, Sahal API |

## Getting Started

### Prerequisites

- Node.js >= 18
- npm >= 9
- Flutter SDK >= 3.x (for mobile)
- A MongoDB Atlas cluster

### 1. Clone & configure environment

```bash
cp .env.example backend/.env
# Edit backend/.env with your MongoDB Atlas URI, JWT secret, Cloudinary, etc.
```

### 2. Backend

```bash
cd backend
npm install
npm run dev        # starts API on http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
# create frontend/.env from frontend/.env.example
npm run dev        # starts web app on http://localhost:5173
```

### 4. Mobile

```bash
cd mobile
flutter pub get
flutter run
```

### Run web + API together (from repo root)

```bash
npm install
npm run dev
```

### Run with Docker

```bash
cp .env.example backend/.env
# For the bundled local MongoDB, set in backend/.env:
#   MONGO_URI=mongodb://mongo:27017/medication_adherence
docker compose up --build
```

- Web app: `http://localhost:8080`
- API: `http://localhost:5000`
- MongoDB: `localhost:27017` (local container; ignore if using Atlas)

### Seed sample data

```bash
cd backend
npm run seed            # seeds only if the database is empty
npm run seed -- --fresh # wipe seeded collections and reseed
```

This creates an admin, doctors, pharmacists, patients, medications, and prescriptions.

**Demo credentials** (password: `Password@123`)

| Role | Email |
|------|-------|
| Admin | `admin@medadherence.so` |
| Doctor | `dr.hodan@medadherence.so` |
| Pharmacist | `pharm.fartun@medadherence.so` |
| Patient | `amina@example.so` |

> The patient account is for the Flutter mobile app; admin/doctor/pharmacist use the web app.

## API Documentation

- Swagger UI: `http://localhost:5000/api/docs`
- Markdown reference: [`docs/API_Documentation.md`](docs/API_Documentation.md)

## User Roles (RBAC)

| Role | Platform | Capabilities |
|------|----------|--------------|
| Admin | Web | User management, statistics, reports |
| Doctor | Web | Patients, prescriptions, reports |
| Pharmacist | Web | Inventory, refills, payment confirmation |
| Patient | Mobile | Medications, prescriptions, refills, payments, chat |

## Security

JWT authentication, bcrypt password hashing, role-based access control, input validation, file-upload validation, Helmet, rate limiting, and CORS. Secrets are stored in environment variables only.

## License

MIT
