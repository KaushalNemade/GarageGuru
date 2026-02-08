package com.garage.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import com.garage.entities.Bill;

public interface BillRepository extends JpaRepository<Bill, Long> {

    java.util.Optional<Bill> findByBookingBookingId(Long bookingId);
}
