package com.garage.entities;

import com.garage.enums.VehicleType;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "vehicle")
@Getter
@Setter
public class Vehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long vehicleId;

    @Enumerated(EnumType.STRING)
    private VehicleType vehicleType;

    private String brand;
    private String model;
    private String registrationNumber;

    @ManyToOne
    @JoinColumn(name = "owner_email", nullable = false)
    private User owner;

    // getters & setters
}
