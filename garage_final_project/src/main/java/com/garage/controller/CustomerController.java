package com.garage.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.garage.dto.*;
import com.garage.enums.VehicleType;
import com.garage.enums.BookingStatus;
import com.garage.service.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.ResponseEntity;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/customer")
@CrossOrigin
public class CustomerController {

    private final VehicleService vehicleService;
    private final GarageService garageService;
    private final ServiceService serviceService;
    private final BookingService bookingService;
    private final RestTemplate restTemplate;

    public CustomerController(VehicleService vehicleService,
            GarageService garageService,
            ServiceService serviceService,
            BookingService bookingService,
            RestTemplate restTemplate) {
        this.vehicleService = vehicleService;
        this.garageService = garageService;
        this.serviceService = serviceService;
        this.bookingService = bookingService;
        this.restTemplate = restTemplate;
    }

    // Add vehicle
    @PostMapping("/vehicles")
    public VehicleDTO addVehicle(@RequestBody VehicleDTO vehicleDTO) {
        return vehicleService.addVehicle(vehicleDTO);
    }

    // Get customer vehicles
    @GetMapping("/vehicles/{email}")
    public List<VehicleDTO> getVehicles(@PathVariable String email) {
        return vehicleService.getVehiclesByCustomer(email);
    }

    // Update vehicle
    @PutMapping("/vehicles/{id}")
    public VehicleDTO updateVehicle(@PathVariable Long id, @RequestBody VehicleDTO vehicleDTO) {
        return vehicleService.updateVehicle(id, vehicleDTO);
    }

    // Delete vehicle
    @DeleteMapping("/vehicles/{id}")
    public void deleteVehicle(@PathVariable Long id) {
        vehicleService.deleteVehicle(id);
    }

    // View garages
    @GetMapping("/garages")
    public List<GarageDTO> getGarages() {
        return garageService.getAllGarages();
    }

    // View services by vehicle type
    // @GetMapping("/services/{vehicleType}")
    // public List<ServiceDTO> getServices(@PathVariable VehicleType vehicleType) {
    // return serviceService.getServicesByVehicleType(vehicleType);
    // }
    @GetMapping("/services/{garageId}/{vehicleType}")
    public List<ServiceDTO> getServices(
            @PathVariable Long garageId,
            @PathVariable VehicleType vehicleType) {

        System.out.println("DEBUG: Request for Services - GarageID: " + garageId + ", VehicleType: " + vehicleType);
        List<ServiceDTO> services = serviceService.getServicesByGarageAndVehicleType(garageId, vehicleType);
        System.out.println("DEBUG: Found " + services.size() + " services");
        return services;
    }

    // Book services
    @PostMapping("/bookings")
    public BookingResponseDTO bookService(@RequestBody BookingRequestDTO dto) {
        return bookingService.createBooking(dto);
    }

    @GetMapping("/bookings/{email}")
    public List<BookingResponseDTO> getMyBookings(@PathVariable String email) {
        return bookingService.getBookingsByCustomer(email);
    }

    // Update payment status (Customer Initiated - e.g. Cash)
    @PutMapping("/bookings/{bookingId}/payment-status/{status}")
    public Object updatePaymentStatus(@PathVariable Long bookingId,
            @PathVariable com.garage.enums.PaymentStatus status,
            @RequestParam(required = false) String method) {
        bookingService.updateBillPaymentStatus(bookingId, status, method);
        return "Payment Status Updated";
    }

    // Update booking status (Service Status)
    @PutMapping("/bookings/{bookingId}/status/{status}")
    public Object updateBookingStatus(@PathVariable Long bookingId, @PathVariable BookingStatus status) {
        // In a real app, validate that customer owns this booking and status transition
        // is valid
        return bookingService.updateStatus(bookingId, status);
    }

    // Initiate Payment
    @PostMapping("/{bookingId}/pay/initiate")
    public ResponseEntity<?> initiatePayment(@PathVariable Long bookingId) {
        try {
            // 1. Get Bill Amount
            com.garage.dto.BillDTO bill = bookingService.getBillByBookingId(bookingId);

            // 2. Call Payment Service to Create Order
            String paymentServiceUrl = "http://localhost:8081/payment/create-order";
            Map<String, Object> request = new HashMap<>();
            request.put("amount", bill.getTotalAmount());
            request.put("bookingId", bookingId);

            System.out.println("Initiating Payment for Booking: " + bookingId + " Amount: " + bill.getTotalAmount());

            ResponseEntity<Map> response = restTemplate.postForEntity(paymentServiceUrl, request, Map.class);
            return ResponseEntity.ok(response.getBody());

        } catch (Exception e) {
            e.printStackTrace(); // Log error for debugging
            return ResponseEntity.badRequest().body("Payment Initiation Failed: " + e.getMessage());
        }
    }

    // Verify Payment
    @PostMapping("/{bookingId}/pay/verify")
    public ResponseEntity<?> verifyPayment(@PathVariable Long bookingId, @RequestBody Map<String, String> data) {
        try {
            // 1. Call Payment Service to Verify
            String paymentServiceUrl = "http://localhost:8081/payment/verify";
            ResponseEntity<Map> response = restTemplate.postForEntity(paymentServiceUrl, data, Map.class);

            if (response.getStatusCode().is2xxSuccessful()) { // Success
                // 2. Update Bill Status to PAID
                bookingService.updateBillPaymentStatus(bookingId, com.garage.enums.PaymentStatus.PAID, "CARD");
                return ResponseEntity.ok("Payment Verified and Updated");
            } else {
                return ResponseEntity.badRequest().body("Payment Verification Failed");
            }

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Payment Verification Error: " + e.getMessage());
        }
    }
}
