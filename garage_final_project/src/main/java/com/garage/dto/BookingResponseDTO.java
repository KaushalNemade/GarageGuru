package com.garage.dto;

import com.garage.enums.BookingStatus;

public class BookingResponseDTO {

    private Long bookingId;
    private BookingStatus status;
    private String paymentStatus;
    private String paymentMethod; // New field
    private String message;

    private String customerName;
    private String vehicleName;
    private java.time.LocalDateTime date;
    private java.util.List<String> serviceNames;

    public BookingResponseDTO() {
    }

    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public BookingStatus getStatus() {
        return status;
    }

    public void setStatus(BookingStatus status) {
        this.status = status;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getVehicleName() {
        return vehicleName;
    }

    public void setVehicleName(String vehicleName) {
        this.vehicleName = vehicleName;
    }

    public java.time.LocalDateTime getDate() {
        return date;
    }

    public void setDate(java.time.LocalDateTime date) {
        this.date = date;
    }

    public java.util.List<String> getServiceNames() {
        return serviceNames;
    }

    public void setServiceNames(java.util.List<String> serviceNames) {
        this.serviceNames = serviceNames;
    }
}
