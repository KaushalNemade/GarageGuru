package com.garage.entities;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "bill")
@Getter
@Setter
public class Bill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long billId;

    @OneToOne
    @JoinColumn(name = "booking_id")
    private Booking booking;

    private double totalAmount;

    @jakarta.persistence.Enumerated(jakarta.persistence.EnumType.STRING)
    private com.garage.enums.PaymentStatus paymentStatus;

    private String paymentMethod; // CASH, CARD, etc.

    // getters & setters
}
