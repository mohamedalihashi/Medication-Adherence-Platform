# API Documentation

Base URL: `http://localhost:5000/api`

Interactive Swagger UI is available at `http://localhost:5000/api/docs`.

## Conventions

- All responses follow the envelope: `{ "success": boolean, "message"?: string, "data"?: any }`.
- List endpoints return a `pagination` object: `{ total, page, limit, totalPages, hasNextPage, hasPrevPage }`.
- Authentication uses a **Bearer JWT**: send `Authorization: Bearer <accessToken>`.
- Common query params for list endpoints: `page`, `limit`, `search`, `status`.

### HTTP status codes

| Code | Meaning |
|------|---------|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request / Validation error |
| 401 | Unauthorized |
| 403 | Forbidden (role) |
| 404 | Not Found |
| 409 | Conflict (duplicate) |
| 500 | Internal Server Error |

---

## Auth `/auth`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/register` | Public | Register (patient/doctor/pharmacist) |
| POST | `/auth/login` | Public | Login, returns tokens |
| POST | `/auth/refresh` | Public | Exchange refresh token for a new access token |
| POST | `/auth/forgot-password` | Public | Send password reset email |
| POST | `/auth/reset-password` | Public | Reset password with token |
| GET | `/auth/me` | Private | Current user profile |
| PUT | `/auth/me` | Private | Update profile (multipart for image) |
| PUT | `/auth/change-password` | Private | Change password |
| POST | `/auth/fcm-token` | Private | Register device FCM token |

**Register body**
```json
{
  "firstName": "Amina",
  "lastName": "Yusuf",
  "email": "amina@example.com",
  "phoneNumber": "+252610000000",
  "password": "secret123",
  "role": "patient"
}
```

**Login response**
```json
{
  "success": true,
  "data": {
    "user": { "_id": "...", "role": "patient", "firstName": "Amina" },
    "accessToken": "<jwt>",
    "refreshToken": "<jwt>"
  }
}
```

---

## Patients `/patients`

| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/patients` | admin, doctor, pharmacist |
| GET | `/patients/:id` | admin, doctor, pharmacist |
| GET | `/patients/me/profile` | patient |
| PUT | `/patients/me/profile` | patient |
| GET | `/patients/me/dashboard` | patient |

## Doctors `/doctors`

| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/doctors` | private |
| GET | `/doctors/:id` | private |
| GET | `/doctors/me/profile` | doctor |
| PUT | `/doctors/me/profile` | doctor |
| GET | `/doctors/me/patients` | doctor |
| GET | `/doctors/me/dashboard` | doctor |

## Pharmacists `/pharmacists`

| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/pharmacists` | private |
| GET | `/pharmacists/:id` | private |
| GET | `/pharmacists/me/profile` | pharmacist |
| PUT | `/pharmacists/me/profile` | pharmacist |
| GET | `/pharmacists/me/dashboard` | pharmacist |

---

## Medications `/medications`

| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/medications` | private (`?search=&category=&lowStock=true`) |
| GET | `/medications/:id` | private |
| POST | `/medications` | pharmacist (multipart `image`) |
| PUT | `/medications/:id` | pharmacist (owner) |
| DELETE | `/medications/:id` | pharmacist (owner) |

## Prescriptions `/prescriptions`

| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/prescriptions` | private (scoped by role) |
| GET | `/prescriptions/:id` | private |
| GET | `/prescriptions/:id/pdf` | private (downloads PDF) |
| GET | `/prescriptions/verify/:code` | pharmacist, admin (QR verify) |
| POST | `/prescriptions` | doctor (multipart `file`) |
| PATCH | `/prescriptions/:id/cancel` | doctor, admin |

**Create body**
```json
{
  "patient": "<patientId>",
  "diagnosis": "Hypertension",
  "items": [
    { "medicationName": "Amlodipine", "dosage": "5mg", "frequency": "1x daily", "duration": "30 days" }
  ],
  "refillsAllowed": 2
}
```

## Refills `/refills`

| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/refills` | private (scoped) |
| GET | `/refills/:id` | private |
| POST | `/refills` | patient |
| PUT | `/refills/:id` | pharmacist, admin (status update) |
| PATCH | `/refills/:id/cancel` | patient |

Statuses: `pending → approved → ready → dispensed → completed` (or `rejected`/`cancelled`).

## Payments `/payments`

| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/payments` | private (scoped) |
| GET | `/payments/:id` | private |
| POST | `/payments` | patient (EVC Plus / Sahal) |
| PATCH | `/payments/:id/confirm` | pharmacist, admin |

**Initiate body**
```json
{
  "refillRequest": "<refillId>",
  "amount": 12.5,
  "method": "evc_plus",
  "phoneNumber": "+252610000000"
}
```

## Appointments `/appointments`

| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/appointments` | private (scoped) |
| GET | `/appointments/:id` | private |
| POST | `/appointments` | patient, doctor |
| PUT | `/appointments/:id` | private (status/reschedule) |
| PATCH | `/appointments/:id/cancel` | private |

## Chats `/chats`

| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/chats` | private (my chats) |
| POST | `/chats` | private (get or create) |
| GET | `/chats/:id/messages` | participant |
| POST | `/chats/:id/messages` | participant (multipart `attachment`) |
| PATCH | `/chats/:id/read` | participant |

## Notifications `/notifications`

| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/notifications` | private (`?isRead=`) |
| PATCH | `/notifications/read-all` | private |
| PATCH | `/notifications/:id/read` | private |
| DELETE | `/notifications/:id` | private |

---

## Real-time (Socket.io)

Connect with `auth: { token: <accessToken> }`.

| Event | Direction | Payload |
|-------|-----------|---------|
| `notification:new` | server → client | Notification object |
| `chat:message` | server → client | `{ chatId, message }` |
| `chat:join` | client → server | `chatId` |
| `chat:typing` | bidirectional | `{ chatId, userId }` |
| `refill:update` | server → client | `{ refillId, status }` |
| `appointment:update` | server → client | `{ appointmentId, status }` |
