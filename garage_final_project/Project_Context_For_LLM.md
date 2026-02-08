# Garage Management System - Project Context Knowledge Base

**Purpose**: This document contains all the technical details, schema, flows, and architectural decisions of the Garage Management System project. Use this context to generate detailed project reports, documentation, or presentations.

---

## 1. Project Overview
A web-based platform that connects **Vehicle Owners (Customers)** with **Garage Owners**.
-   **Customers** can register, add vehicles, find garages, and book services.
-   **Garage Owners** can register, list services, accept/reject bookings, perform work, and generate bills.
-   **Administrators** oversee the entire system.

---

## 2. Technology Stack

### Backend (Server Side)
-   **Framework**: Spring Boot 3.5.7 (Java 21).
-   **Build Tool**: Maven.
-   **Database**: MySQL 8.0.
-   **Authentication**: Spring Security + JWT (Stateless).
-   **Data Access**: Spring Data JPA (Hibernate).
-   **Validation**: Jakarta Validation API (Hibernate Validator).
-   **Documentation**: SpringDoc OpenAPI (Swagger UI).

### Frontend (Client Side)
-   **Framework**: React 18 (Vite Build Tool).
-   **Styling**: Tailwind CSS (Utility-first framework).
-   **State Management**: React Context API (`AuthContext`).
-   **Routing**: React Router DOM v6.
-   **API Client**: Axios (with Interceptors for JWT).

---

## 3. Database Schema (Entities)

### `User` Table
-   `id`: Long (PK, Auto-increment)
-   `email`: String (Unique, Not Null)
-   `password`: String (Not Null)
-   `name`: String
-   `phone`: String
-   `role`: String (Enum: `ADMIN`, `GARAGE_OWNER`, `CUSTOMER`)

### `Garage` Table
-   `garageId`: Long (PK)
-   `garageName`: String
-   `address`: String
-   `ownerEmail`: String (FK ref User email) - *One User (Owner) has One Garage*.
-   `phone`: String

### `ServiceEntity` Table
-   `serviceId`: Long (PK)
-   `garage`: Garage (ManyToOne) - *One Garage has Many Services*.
-   `serviceName`: String (e.g., "Car Wash", "Oil Change")
-   `price`: Double
-   `vehicleType`: String (Enum: `CAR`, `BIKE`, `HEAVY_VEHICLE`)

### `Vehicle` Table
-   `vehicleId`: Long (PK)
-   `ownerEmail`: String (FK ref User email) - *One Customer has Many Vehicles*.
-   `vehicleNumber`: String (Unique)
-   `company`: String
-   `model`: String
-   `vehicleType`: String (Enum: `CAR`, `BIKE`, `HEAVY_VEHICLE`)

### `Booking` Table
-   `bookingId`: Long (PK)
-   `date`: LocalDate
-   `status`: String (Enum: `REQUESTED`, `ACCEPTED`, `REJECTED`, `IN_PROGRESS`, `COMPLETED`)
-   `customerEmail`: String (FK)
-   `garage`: Garage (ManyToOne)
-   `vehicle`: Vehicle (ManyToOne)
-   `services`: List<String> (Stored as JSON or simple collection, representing service names).

### `Bill` Table
-   `billId`: Long (PK)
-   `booking`: Booking (OneToOne)
-   `totalAmount`: Double
-   `billDate`: LocalDate

---

## 4. Key Workflows & User Flows

### A. Authentication
1.  **Register**: User signs up -> Backend validates input (Phone size, Email format) -> Saves User -> Returns User DTO.
2.  **Login**: User sends Email/Pass -> Backend authenticates -> Returns **JWT Token**.
3.  **Session**: Frontend stores JWT in `localStorage` -> Attaches `Authorization: Bearer <token>` to every subsequent API call via Axios Interceptor.

### B. Garage Owner Workflow
1.  **Setup**: After registration, owner fills "Create Garage" form (Name, Address).
2.  **Manage Services**: Owner adds services (e.g., "Bike Wash - $500"). owner can **Edit** or **Delete** services.
3.  **Handle Bookings**:
    -   View list of bookings with status `REQUESTED`.
    -   Click "Accept" -> Status becomes `ACCEPTED`.
    -   Click "Start Work" -> Status becomes `IN_PROGRESS`.
    -   Click "Complete Work" -> Status becomes `COMPLETED` -> Bill is automatically generated.

### C. Customer Workflow
1.  **My Vehicles**: Customer adds their vehicles (e.g., "Honda City - MHGC123").
2.  **Search**: Customer selects a vehicle type (e.g., CAR) -> System shows Garages offering CAR services.
3.  **Book**: Customer selects a Garage -> Selects Date & Services -> Confirms Booking.
4.  **Track**: Customer sees booking status update in real-time (Accepted, In Progress, etc.).
5.  **Bill**: Once completed, Customer can view the final Bill.

---

## 5. API Structure (Controllers)

### `AuthController`
-   `POST /auth/register`: Validates DTO, creates user.
-   `POST /login`: Validates credentials, returns JWT.

### `GarageOwnerController`
-   `POST /garage/create`: Registers a new garage.
-   `GET /garage/my-garage/{email}`: Fetches owner's garage.
-   `POST /garage/services`: Add service.
-   `PUT /garage/services/{id}`: Update service.
-   `DELETE /garage/services/{id}`: Remove service.
-   `GET /garage/bookings/{garageId}`: List all incoming bookings.
-   `PUT /garage/bookings/{id}/status/{status}`: Workflow state transitions.

### `CustomerController`
-   `POST /customer/add-vehicle`: Add personal vehicle.
-   `GET /customer/garages/{type}`: specific search filter.
-   `POST /customer/book`: Initiate booking.
-   `GET /customer/my-bookings/{email}`: History.

---

## 6. Minor but Important Details
-   **Security**: Passwords are currently plain-text (Dev mode) but architecture supports BCrypt.
-   **CORS**: Configured to allow requests from `http://localhost:5173` (Frontend).
-   **Validation**: Global Exception Handler captures `@Valid` errors and returns detailed JSON `{ "field": "error message" }`.
-   **Sorting**: All lists (Bookings, Services) are sorted by `ID DESC` (Newest first) for better UX.
