package com.garage.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "garage")
@Getter
@Setter
public class Garage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long garageId;

    private String garageName;
    private String address;
    private String phone;

    @ManyToOne
    @JoinColumn(name = "owner_email", nullable = false)
    private User owner;

    // getters & setters
}
