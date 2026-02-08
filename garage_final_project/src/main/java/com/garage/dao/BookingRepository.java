package com.garage.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import com.garage.entities.Booking;
import com.garage.enums.BookingStatus;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    // Customer booking history
    List<Booking> findByCustomerEmail(String email);

    // Garage booking list
    List<Booking> findByGarageGarageId(Long garageId);

    // Filter by status
    List<Booking> findByStatus(BookingStatus status);
}
