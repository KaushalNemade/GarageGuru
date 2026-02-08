package com.garage.payment.dto;

import lombok.Data;

@Data
public class PaymentRequest {
    private Long bookingId;
    private Double amount;
    private String paymentMethod; // CASH, CARD, UPI
    private String customerEmail;
}
