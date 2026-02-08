package com.garage.service;

import com.garage.dto.BookingRequestDTO;
import com.garage.dto.BookingResponseDTO;

public interface BookingService {
    BookingResponseDTO createBooking(BookingRequestDTO dto);

    BookingResponseDTO updateStatus(Long bookingId, com.garage.enums.BookingStatus status);

    java.util.List<BookingResponseDTO> getBookingsByGarage(Long garageId);

    java.util.List<BookingResponseDTO> getBookingsByCustomer(String email);

    com.garage.dto.BillDTO getBillByBookingId(Long bookingId);

    void updateBillPaymentStatus(Long bookingId, com.garage.enums.PaymentStatus status, String paymentMethod);
}
