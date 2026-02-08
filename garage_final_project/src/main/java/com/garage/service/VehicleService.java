package com.garage.service;

import java.util.List;
import com.garage.dto.VehicleDTO;

public interface VehicleService {
    VehicleDTO addVehicle(VehicleDTO vehicleDTO);

    List<VehicleDTO> getVehiclesByCustomer(String email);

    VehicleDTO updateVehicle(Long vehicleId, VehicleDTO vehicleDTO);

    void deleteVehicle(Long vehicleId);
}
