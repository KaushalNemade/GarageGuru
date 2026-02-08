package com.garage.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import com.garage.entities.Garage;
import java.util.List;

public interface GarageRepository extends JpaRepository<Garage, Long> {

    // Find garages by owner
    List<Garage> findByOwnerEmail(String email);
}
