package com.garage.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import com.garage.entities.Vehicle;
import java.util.List;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {

    // Get all vehicles of a customer
    List<Vehicle> findByOwnerEmail(String email);
}

