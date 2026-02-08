# Garage Management System - Entity Relationship Diagram

This diagram represents the database structure and relationships between the core entities of the application.

```mermaid
erDiagram
    %% Entities
    USER {
        String email PK
        String name
        String phone
        String password
        String role "ENUM: CUSTOMER, GARAGE_OWNER, ADMIN"
    }

    GARAGE {
        Long garageId PK
        String garageName
        String address
        String phone
        String owner_email FK
    }

    VEHICLE {
        Long vehicleId PK
        String brand
        String model
        String registrationNumber
        String vehicleType "ENUM: CAR, BIKE, HEAVY_VEHICLE"
        String owner_email FK
    }

    SERVICE {
        Long serviceId PK
        String serviceName
        String vehicleType "ENUM"
        Double price
        Long garage_id FK
    }

    BOOKING {
        Long bookingId PK
        String customer_email FK
        Long garage_id FK
        Long vehicle_id FK
        String status "ENUM: REQUESTED, ACCEPTED, IN_PROGRESS, COMPLETED, REJECTED"
        LocalDateTime createdAt
        LocalDateTime completedAt
    }

    BILL {
        Long billId PK
        Long booking_id FK
        Double totalAmount
        String paymentStatus "ENUM: PENDING, PAID"
        String paymentMethod
    }

    %% Relationships

    %% User Relationships
    USER ||--o{ GARAGE : "owns (Garage Owner)"
    USER ||--o{ VEHICLE : "owns (Customer)"
    USER ||--o{ BOOKING : "makes (Customer)"

    %% Garage Relationships
    GARAGE ||--o{ SERVICE : "offers"
    GARAGE ||--o{ BOOKING : "processes"

    %% Vehicle Relationships
    VEHICLE ||--o{ BOOKING : "services_for"

    %% Booking Relationships
    BOOKING }|--|{ SERVICE : "includes"
    BOOKING ||--|| BILL : "generates"
    
```

## Relationship Summary
1.  **User**: Central entity. Can be a Customer (owns Vehicles) or Garage Owner (owns Garages).
2.  **Garage**: Links to an Owner. Offers multiple Services (e.g., Car Wash, Oil Change).
3.  **Booking**: The core transaction.
    *   Linked to a specific **Customer**.
    *   Linked to a specific **Garage** where work is done.
    *   Linked to a specific **Vehicle**.
    *   Contains a list of **Services** (Many-to-Many).
4.  **Bill**: Generated for a completed Booking (One-to-One).

