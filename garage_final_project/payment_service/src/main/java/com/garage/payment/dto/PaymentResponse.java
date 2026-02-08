package com.garage.payment.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class PaymentResponse {
    private String status; // SUCCESS, FAILED
    private String transactionId;
    private String message;
}
