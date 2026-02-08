package com.garage.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import com.garage.entities.ServiceEntity;
import com.garage.enums.VehicleType;
import java.util.List;

public interface ServiceRepository extends JpaRepository<ServiceEntity, Long> {

        // Get services by vehicle type
        List<ServiceEntity> findByVehicleType(VehicleType vehicleType);

        // Get services by garage
        List<ServiceEntity> findByGarageGarageId(Long garageId);

        List<ServiceEntity> findByGarageGarageIdAndVehicleType(Long garageId, VehicleType vehicleType);
}
