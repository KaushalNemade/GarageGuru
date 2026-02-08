package com.garage.service;

import java.util.List;
import com.garage.dto.GarageDTO;

public interface GarageService {
    GarageDTO addGarage(GarageDTO garageDTO);

    GarageDTO updateGarage(Long garageId, GarageDTO garageDTO);

    void deleteGarage(Long garageId);

    List<GarageDTO> getAllGarages();

    GarageDTO getGarageByOwner(String email);
}
