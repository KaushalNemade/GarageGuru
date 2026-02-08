package com.garage.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;

import com.garage.dao.GarageRepository;
import com.garage.dao.UserRepository;
import com.garage.dto.GarageDTO;
import com.garage.entities.Garage;
import com.garage.entities.User;

@Service
@Transactional
public class GarageServiceImpl implements GarageService {

    private final GarageRepository garageRepository;
    private final UserRepository userRepository;

    public GarageServiceImpl(GarageRepository garageRepository, UserRepository userRepository) {
        this.garageRepository = garageRepository;
        this.userRepository = userRepository;
    }

    @Override
    public GarageDTO addGarage(GarageDTO dto) {

        User owner = userRepository.findById(dto.getOwnerEmail()).orElseThrow();

        Garage garage = new Garage();
        garage.setGarageName(dto.getGarageName());
        garage.setAddress(dto.getAddress());
        garage.setPhone(dto.getPhone());
        garage.setOwner(owner);

        Garage saved = garageRepository.save(garage);
        dto.setGarageId(saved.getGarageId());
        return dto;
    }

    @Override
    public GarageDTO updateGarage(Long id, GarageDTO dto) {

        Garage garage = garageRepository.findById(id).orElseThrow();
        garage.setGarageName(dto.getGarageName());
        garage.setAddress(dto.getAddress());
        garage.setPhone(dto.getPhone());

        garageRepository.save(garage);
        return dto;
    }

    @Override
    public void deleteGarage(Long garageId) {
        garageRepository.deleteById(garageId);
    }

    @Override
    public List<GarageDTO> getAllGarages() {

        List<GarageDTO> list = new ArrayList<>();
        for (Garage g : garageRepository.findAll()) {
            GarageDTO dto = new GarageDTO();
            dto.setGarageId(g.getGarageId());
            dto.setGarageName(g.getGarageName());
            dto.setAddress(g.getAddress());
            dto.setPhone(g.getPhone());
            dto.setOwnerEmail(g.getOwner().getEmail());
            list.add(dto);
        }
        return list;
    }

    @Override
    public GarageDTO getGarageByOwner(String email) {
        List<Garage> garages = garageRepository.findByOwnerEmail(email);
        if (garages.isEmpty())
            return null;

        Garage g = garages.get(0);
        GarageDTO dto = new GarageDTO();
        dto.setGarageId(g.getGarageId());
        dto.setGarageName(g.getGarageName());
        dto.setAddress(g.getAddress());
        dto.setPhone(g.getPhone());
        dto.setOwnerEmail(g.getOwner().getEmail());

        return dto;
    }
}
