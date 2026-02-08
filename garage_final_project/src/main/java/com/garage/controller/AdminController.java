package com.garage.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.garage.dto.GarageDTO;
import com.garage.service.GarageService;

@RestController
@RequestMapping("/admin")
@CrossOrigin
public class AdminController {

    private final GarageService garageService;
    private final com.garage.service.UserService userService;

    public AdminController(GarageService garageService, com.garage.service.UserService userService) {
        this.garageService = garageService;
        this.userService = userService;
    }

    @GetMapping("/customers")
    public List<com.garage.dto.UserDTO> getAllCustomers() {
        return userService.getAllCustomers();
    }

    @DeleteMapping("/users/{email}")
    public String deleteUser(@PathVariable String email) {
        userService.deleteUser(email);
        return "User deleted successfully";
    }

    @PostMapping("/garages")
    public GarageDTO addGarage(@RequestBody GarageDTO garageDTO) {
        return garageService.addGarage(garageDTO);
    }

    @PutMapping("/garages/{id}")
    public GarageDTO updateGarage(@PathVariable Long id,
            @RequestBody GarageDTO garageDTO) {
        return garageService.updateGarage(id, garageDTO);
    }

    @DeleteMapping("/garages/{id}")
    public void deleteGarage(@PathVariable Long id) {
        try {
            garageService.deleteGarage(id);
        } catch (org.springframework.dao.DataIntegrityViolationException e) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.CONFLICT,
                    "Garage cannot be deleted as it has active bookings or services.");
        } catch (Exception e) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR, "Error deleting garage.");
        }
    }

    @GetMapping("/garages")
    public List<GarageDTO> getAllGarages() {
        return garageService.getAllGarages();
    }
}
