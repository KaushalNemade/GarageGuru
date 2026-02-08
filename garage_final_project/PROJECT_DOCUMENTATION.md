# GarageGuru Project Documentation

> **Use this document to prepare for your interview. It covers every aspect of the project from high-level architecture to low-level code implementation.**

---

## 1. Project Overview
**Project Name**: GarageGuru  
**Tagline**: "Your Trusted Partner for Seamless Garage Management"

**What is it?**  
GarageGuru is a full-stack **Garage Management System** designed to bridge the gap between Vehicle Owners (Customers) and Garage Owners. It allows customers to find garages, book services (like car wash, repairs), and pay online. For garage owners, it provides a dashboard to manage bookings, services, and billing.

**Problem Solved:**  
*   **For Customers**: Eliminates the hassle of finding reliable mechanics and waiting in queues.
*   **For Garage Owners**: Digitizes their operations, replacing manual ledgers with a modern dashboard.

---

## 2. Technology Stack & Justification

### Frontend
*   **React.js (Vite)**: Used for building a dynamic, Single Page Application (SPA). React's component-based architecture makes the UI reusable and easy to manage state (e.g., booking status, form data).
*   **Tailwind CSS**: A utility-first CSS framework. Used for rapid UI development, responsive design, and modern aesthetics (Glassmorphism, Gradients) without writing custom CSS files.
*   **Axios**: For making HTTP requests to the Java Backend. Standard industry choice for handling Promises and interceptors (attaching JWT tokens).
*   **React Router DOM**: Handles client-side routing (e.g., navigating from Login -> Dashboard without reloading the page).

### Backend
*   **Java Spring Boot**: The core framework. Chosen for its robust Dependency Injection (IoC), ease of creating REST APIs, and enterprise-grade security.
*   **Spring Security + JWT**: Used for stateless authentication. Session-based auth is hard to scale; JWT allows us to secure APIs by passing a token in every request header.
*   **Spring Data JPA (Hibernate)**: ORM (Object-Relational Mapping) to interact with the database using Java objects instead of writing raw SQL queries.
*   **Maven**: Build automation tool to manage dependencies (like Lombok, JJWT, MySQL Driver).

### Database
*   **MySQL**: Relational database. Chosen because the data (Users, Bookings, Bills) is highly structured and related (One-to-Many, Many-to-Many).

### Architecture
*   **Microservices Architecture**: The project is split into:
    1.  **Main Backend (`garage_final_project`)**: Handles Users, Garages, Vehicles, multiple Services, and Bookings.
    2.  **Payment Service (`payment_service`)**: A separate microservice dedicated to processing payments.
    *   **Communication**: Use **RestTemplate** for synchronous communication between the Booking Service and Payment Service.

---

## 3. Project Modules (Functional Breakdown)

### A. Authentication Module (Security)
*   **Roles**: `ADMIN`, `GARAGE_OWNER`, `CUSTOMER`.
*   **Features**: Registration, Login, Protected Routes (Frontend), Role-Based Access Control (Backend).

### B. Customer Module
*   **Vehicle Management**: Add/View own vehicles (`Vehicle` entity).
*   **Booking**: Select a Garage -> Select Services -> Choose Vehicle -> Book.
*   **Dashboard**: View booking history, status (Accepted/Rejected), and Bills.

### C. Garage Owner Module
*   **Service Management**: functionality (Add/Update/Delete) services offered (e.g., "Full Service - ₹5000").
*   **Booking Management**: View incoming requests. Actions: `Accept`, `Reject`, `Start Work`, `Complete Work`.
*   **Billing**: Automatically generates a bill when work is completed.

### D. Admin Module
*   **Oversight**: View all users and garages. Manage platform integrity.

---

## 4. End-to-End Flow (The "Story")

**Scenario**: A customer wants to service their car.

1.  **Registration**: Customer signs up. Frontend sends payload to `AuthController`. User saved in DB with password encoded (BCrypt).
2.  **Login**: User logs in. Backend validates credentials -> Generates **JWT Token** -> Returns to Frontend. Frontend stores it in `localStorage`.
3.  **Discovery**: Customer views list of Garages.
4.  **Booking**:
    *   Customer selects "Safe Garage".
    *   Chooses "Car Wash" service.
    *   Clicks "Book".
    *   **Backend**: Creates a `Booking` record with status `REQUESTED`.
5.  **Garage Action**:
    *   Owner sees the request on their dashboard.
    *   Clicks **Accept** -> Status changes to `ACCEPTED`.
    *   Clicks **Start Work** -> `IN_PROGRESS`.
    *   Clicks **Complete Work** -> `COMPLETED`.
6.  **Billing**:
    *   When `COMPLETED`, the system calculates total price (Sum of services).
    *   A `Bill` entity is created.
7.  **Payment**:
    *   Customer sees the Bill.
    *   Clicks "Pay".
    *   **Microservice Call**: Main Backend calls `Payment Service`.
    *   Payment Service processes (mock) payment and returns specific Transaction ID.
    *   Order status updates to `PAID`.

---

## 5. Deeper Dive: Microservices Integration

**Why Microservices?**
To decouple the critical "Payment" logic from the main application. If the main app goes down, the payment system (conceptually) could still process refunds or handle other tasks. It allows independent scaling.

**How it works in code:**
*   **PaymentController** (in Payment Service) exposes `POST /payment/process`.
*   **BookingService** (in Main App) uses `RestTemplate`:
    ```java
    String paymentUrl = "http://localhost:8081/payment/process";
    ResponseEntity<String> response = restTemplate.postForEntity(paymentUrl, paymentRequest, String.class);
    ```
*   This demonstrates **Synchronous Inter-service Communication**.

---

## 6. Authentication from Scratch (JWT)

**The Problem**: How do we know *who* is calling the API without them logging in every time?

**The Solution**: JSON Web Tokens (JWT).

**The Flow:**
1.  **Dependencies**: Added `jjwt-api`, `jjwt-impl`, `jjwt-jackson`.
2.  **JwtUtil Class**:
    *   `generateToken(username)`: Creates a confusing string containing the username + expiration + secret signature.
    *   `validateToken(token)`: Checks if the signature matches and if it's expired.
    *   `extractUsername(token)`: Decodes the token to get the email.
3.  **JwtAuthenticationFilter** (The Gatekeeper):
    *   Intercepts *every* request.
    *   Checks for `Authorization: Bearer <token>` header.
    *   If token exists -> `JwtUtil.validateToken()`.
    *   If valid -> Sets the `SecurityContext` (Logs the user in for that request).
4.  **SecurityConfig**:
    *   Disables CSRF (since we use JWT).
    *   Configures URL permissions (e.g., `/auth/**` is public, `/admin/**` needs `ADMIN` role).

---

## 7. Challenges Faced & Solutions (STAR Method for Interview)

**Challenge 1: CORS (Cross-Origin Resource Sharing) Errors**
*   **Issue**: Frontend runs on port `5173`, Backend on `8080`. The browser blocked requests for security.
*   **Solution**: Annotated Controllers with `@CrossOrigin(origins = "http://localhost:5173")` to explicitly allow the frontend to access resources.

**Challenge 2: Microservice Communication Failure**
*   **Issue**: The main app couldn't connect to the payment service.
*   **Solution**: Realized the Payment Service wasn't running or the port was wrong. I centralized the URL configuration and added error handling (Try-Catch) around the `RestTemplate` call to prevent the main app from crashing if the payment service is down.

**Challenge 3: Managing State on Frontend**
*   **Issue**: How to keep the user logged in after refresh?
*   **Solution**: Implemented `AuthContext` (React Context API). On app load, it checks `localStorage` for a token. If found, it restores the `user` state immediately.

**Challenge 4: Handling Lazy Loading Exceptions (Backend)**
*   **Issue**: When fetching a `Booking`, the `List<Service>` wouldn't load because Hibernate defaults to Lazy Loading.
*   **Solution**: Changed the `@ManyToMany` fetch type to `EAGER` (or used `Hibernate.initialize()` in the Transactional service method) to ensure related data is fetched when needed.

---

## 8. Key Database Concepts Used
*   **One-to-Many**: One User -> Many Vehicles.
*   **Many-to-Many**: One Booking -> Many Services (A booking can support Oil Change AND Wash; An Oil Change can be in many bookings).
*   **One-to-One**: One Booking -> One Bill.

---

## 9. Future Enhancements (To show vision)
"If I had more time, I would implemented..."
1.  **Email Notifications**: Send confirmation emails using JavaMailSender when a booking is accepted.
2.  **Real Payment Gateway**: Integrate Razorpay or Stripe instead of the mock microservice.
3.  **Dockerization**: Containerize both Spring Boot apps and the React app for easy deployment.
