# System Diagrams

These diagrams are authored in [Mermaid](https://mermaid.js.org/) so they stay version-controlled.
Export them to `ERD.png`, `DFD.png`, and `UseCaseDiagram.png` (e.g. via the Mermaid Live Editor or
`@mermaid-js/mermaid-cli`) to satisfy the documentation deliverables.

## Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USER ||--o| PATIENT : "is"
    USER ||--o| DOCTOR : "is"
    USER ||--o| PHARMACIST : "is"
    DOCTOR ||--o{ PRESCRIPTION : "writes"
    PATIENT ||--o{ PRESCRIPTION : "receives"
    PATIENT ||--o{ REFILLREQUEST : "requests"
    PRESCRIPTION ||--o{ REFILLREQUEST : "basis for"
    PHARMACIST ||--o{ MEDICATION : "stocks"
    PHARMACIST ||--o{ REFILLREQUEST : "processes"
    MEDICATION ||--o{ REFILLREQUEST : "for"
    PATIENT ||--o{ PAYMENT : "makes"
    REFILLREQUEST ||--o| PAYMENT : "paid by"
    PATIENT ||--o{ APPOINTMENT : "books"
    DOCTOR ||--o{ APPOINTMENT : "attends"
    USER ||--o{ NOTIFICATION : "receives"
    USER ||--o{ CHAT : "participates"

    USER {
        ObjectId _id
        string firstName
        string lastName
        string email
        string phoneNumber
        string role
    }
    PRESCRIPTION {
        ObjectId _id
        ObjectId patient
        ObjectId doctor
        string verificationCode
        string status
    }
    REFILLREQUEST {
        ObjectId _id
        ObjectId patient
        ObjectId prescription
        string status
        number totalAmount
    }
    PAYMENT {
        ObjectId _id
        number amount
        string method
        string status
    }
```

## Data Flow Diagram (DFD — Level 0)

```mermaid
flowchart LR
    Patient([Patient]) -->|refill request, payment| System{{Medication Adherence Platform}}
    Doctor([Doctor]) -->|prescriptions, appointments| System
    Pharmacist([Pharmacist]) -->|inventory, refill approval| System
    System -->|reminders, notifications| Patient
    System -->|payment request| MobileMoney[(EVC Plus / Sahal)]
    MobileMoney -->|payment result| System
    System <-->|persist data| DB[(MongoDB Atlas)]
    System -->|push| FCM[(Firebase FCM)]
```

## Use Case Diagram

```mermaid
flowchart TB
    subgraph Patient
        UC1((Register / Login))
        UC2((View Prescriptions))
        UC3((Request Refill))
        UC4((Make Payment))
        UC5((Receive Notifications))
        UC6((Book Appointment))
    end
    subgraph Doctor
        UC7((Create Prescription))
        UC8((Manage Patients))
        UC9((Generate Reports))
    end
    subgraph Pharmacist
        UC10((Manage Inventory))
        UC11((Approve Refills))
        UC12((Verify Prescription))
        UC13((Confirm Payment))
    end
    subgraph Admin
        UC14((Manage Users))
        UC15((View Statistics))
    end
```
