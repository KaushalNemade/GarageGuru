package com.garage.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;

import com.garage.dao.UserRepository;
import com.garage.dao.VehicleRepository;
import com.garage.dto.VehicleDTO;
import com.garage.entities.User;
import com.garage.entities.Vehicle;
import com.garage.service.VehicleService;

@Service
@Transactional
public class VehicleServiceImpl implements VehicleService {

    private final VehicleRepository vehicleRepository;
    private final UserRepository userRepository;

    public VehicleServiceImpl(VehicleRepository vehicleRepository, UserRepository userRepository) {
        this.vehicleRepository = vehicleRepository;
        this.userRepository = userRepository;
    }

    @Override
    public VehicleDTO addVehicle(VehicleDTO dto) {

        User owner = userRepository.findById(dto.getOwnerEmail()).orElseThrow();

        Vehicle vehicle = new Vehicle();
        vehicle.setVehicleType(dto.getVehicleType());
        vehicle.setBrand(dto.getBrand());
        vehicle.setModel(dto.getModel());
        vehicle.setRegistrationNumber(dto.getRegistrationNumber());
        vehicle.setOwner(owner);

        Vehicle saved = vehicleRepository.save(vehicle);
        dto.setVehicleId(saved.getVehicleId());
        return dto;
    }

    @Override
    public List<VehicleDTO> getVehiclesByCustomer(String email) {

        List<VehicleDTO> list = new ArrayList<>();
        for (Vehicle v : vehicleRepository.findByOwnerEmail(email)) {
            VehicleDTO dto = new VehicleDTO();
            dto.setVehicleId(v.getVehicleId());
            dto.setVehicleType(v.getVehicleType());
            dto.setBrand(v.getBrand());
            dto.setModel(v.getModel());
            dto.setRegistrationNumber(v.getRegistrationNumber());
            dto.setOwnerEmail(email);
            list.add(dto);
        }
        return list;
    }

    @Override
    public VehicleDTO updateVehicle(Long vehicleId, VehicleDTO dto) {
        Vehicle vehicle = vehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));

        vehicle.setBrand(dto.getBrand());
        vehicle.setModel(dto.getModel());
        vehicle.setRegistrationNumber(dto.getRegistrationNumber());
        vehicle.setVehicleType(dto.getVehicleType());

        Vehicle updated = vehicleRepository.save(vehicle);

        dto.setVehicleId(updated.getVehicleId());
        return dto;
    }

    @Override
    public void deleteVehicle(Long vehicleId) {
        if (!vehicleRepository.existsById(vehicleId)) {
            throw new RuntimeException("Vehicle not found");
        }
        vehicleRepository.deleteById(vehicleId);
    }
}
