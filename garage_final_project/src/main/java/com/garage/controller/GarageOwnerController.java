package com.garage.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.garage.dto.ServiceDTO;
import com.garage.enums.VehicleType;
import com.garage.service.ServiceService;
import com.garage.service.BookingService;
import com.garage.enums.BookingStatus;

@RestController
@RequestMapping("/garage")
@CrossOrigin
public class GarageOwnerController {

    private final ServiceService serviceService;
    private final BookingService bookingService;
    private final com.garage.service.GarageService garageService;

    public GarageOwnerController(ServiceService serviceService,
            BookingService bookingService,
            com.garage.service.GarageService garageService) {
        this.serviceService = serviceService;
        this.bookingService = bookingService;
        this.garageService = garageService;
    }

    // Add service
    @PostMapping("/services")
    public ServiceDTO addService(@RequestBody ServiceDTO serviceDTO) {
        return serviceService.addService(serviceDTO);
    }

    // View services by vehicle type
    @GetMapping("/services/{vehicleType}")
    public List<ServiceDTO> getServices(@PathVariable VehicleType vehicleType) {
        return serviceService.getServicesByVehicleType(vehicleType);
    }

    // Update booking status
    @PutMapping("/bookings/{bookingId}/status/{status}")
    public Object updateStatus(@PathVariable Long bookingId,
            @PathVariable BookingStatus status) {
        return bookingService.updateStatus(bookingId, status);
    }

    // Update payment status (Owner Approved)
    @PutMapping("/bookings/{bookingId}/payment-status/{status}")
    public Object updatePaymentStatus(@PathVariable Long bookingId,
            @PathVariable com.garage.enums.PaymentStatus status) {
        bookingService.updateBillPaymentStatus(bookingId, status, "CASH");
        return "Payment Status Updated";
    }

    @GetMapping("/my-garage/{email}")
    public com.garage.dto.GarageDTO getMyGarage(@PathVariable String email) {
        return garageService.getGarageByOwner(email);
    }

    @GetMapping("/bookings/{garageId}")
    public List<com.garage.dto.BookingResponseDTO> getBookings(@PathVariable Long garageId) {
        return bookingService.getBookingsByGarage(garageId);
    }

    // Create Garage
    @PostMapping("/create")
    public com.garage.dto.GarageDTO createGarage(@RequestBody com.garage.dto.GarageDTO dto) {
        return garageService.addGarage(dto);
    }

    // Delete service
    @DeleteMapping("/services/{serviceId}")
    public void deleteService(@PathVariable Long serviceId) {
        try {
            serviceService.deleteService(serviceId);
        } catch (org.springframework.dao.DataIntegrityViolationException e) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.CONFLICT,
                    "Service cannot be deleted as it is currently in use in bookings.");
        } catch (Exception e) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR, "Error deleting service.");
        }
    }

    // Update service
    @PutMapping("/services/{serviceId}")
    public ServiceDTO updateService(@PathVariable Long serviceId, @RequestBody ServiceDTO dto) {
        return serviceService.updateService(serviceId, dto);
    }

    @GetMapping("/bookings/{bookingId}/bill")
    public com.garage.dto.BillDTO getBill(@PathVariable Long bookingId) {
        return bookingService.getBillByBookingId(bookingId);
    }

}
