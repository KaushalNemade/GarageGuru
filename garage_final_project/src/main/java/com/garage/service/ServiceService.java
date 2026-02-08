package com.garage.service;

import java.util.List;
import com.garage.dto.ServiceDTO;
import com.garage.enums.VehicleType;

public interface ServiceService {
    ServiceDTO addService(ServiceDTO serviceDTO);

    List<ServiceDTO> getServicesByVehicleType(VehicleType type);

    List<ServiceDTO> getServicesByGarageAndVehicleType(Long garageId, VehicleType type);

    void deleteService(Long serviceId);

    ServiceDTO updateService(Long serviceId, ServiceDTO dto);
}
