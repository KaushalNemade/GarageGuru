package com.garage.service;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;

import com.garage.dao.BillRepository;
import com.garage.dao.BookingRepository;
import com.garage.dao.GarageRepository;
import com.garage.dao.ServiceRepository;
import com.garage.dao.UserRepository;
import com.garage.dao.VehicleRepository;
import com.garage.dto.BookingRequestDTO;
import com.garage.dto.BookingResponseDTO;
import com.garage.entities.Bill;
import com.garage.entities.Booking;
import com.garage.entities.ServiceEntity;
import com.garage.enums.BookingStatus;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class BookingServiceImpl implements BookingService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final GarageRepository garageRepository;
    private final VehicleRepository vehicleRepository;
    private final ServiceRepository serviceRepository;
    private final BillRepository billRepository;

    public BookingServiceImpl(BookingRepository bookingRepository,
            UserRepository userRepository,
            GarageRepository garageRepository,
            VehicleRepository vehicleRepository,
            ServiceRepository serviceRepository,
            BillRepository billRepository) {
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.garageRepository = garageRepository;
        this.vehicleRepository = vehicleRepository;
        this.serviceRepository = serviceRepository;
        this.billRepository = billRepository;
    }

    @Override
    public BookingResponseDTO createBooking(BookingRequestDTO dto) {

        Booking booking = new Booking();
        booking.setCustomer(userRepository.findById(dto.getCustomerEmail()).orElseThrow());
        booking.setGarage(garageRepository.findById(dto.getGarageId()).orElseThrow());
        booking.setVehicle(vehicleRepository.findById(dto.getVehicleId()).orElseThrow());
        booking.setServices(serviceRepository.findAllById(dto.getServiceIds()));
        booking.setCreatedAt(LocalDateTime.now());

        booking.setStatus(BookingStatus.REQUESTED);

        Booking saved = bookingRepository.save(booking);

        // ✅ Create Bill immediately with PENDING status
        com.garage.entities.Bill bill = new com.garage.entities.Bill();
        bill.setBooking(saved);
        double total = saved.getServices().stream().mapToDouble(ServiceEntity::getPrice).sum();
        bill.setTotalAmount(total);
        bill.setPaymentStatus(com.garage.enums.PaymentStatus.PENDING);
        billRepository.save(bill);

        BookingResponseDTO res = new BookingResponseDTO();
        res.setBookingId(saved.getBookingId());
        res.setStatus(saved.getStatus());
        res.setMessage("Booking requested successfully");
        return res;
    }

    @Override
    public BookingResponseDTO updateStatus(Long bookingId, BookingStatus status) {

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        booking.setStatus(status);

        // ✅ If work completed, store completion time
        if (status == BookingStatus.COMPLETED) {
            booking.setCompletedAt(LocalDateTime.now());
        }

        // ✅ Sync Bill Payment Status
        if (status == BookingStatus.PAID) {
            // Find bill and mark as PAID
            com.garage.entities.Bill bill = billRepository.findByBookingBookingId(bookingId)
                    .orElse(null); // Should exist
            if (bill != null) {
                bill.setPaymentStatus(com.garage.enums.PaymentStatus.PAID);
                billRepository.save(bill);
            }
        }

        bookingRepository.save(booking);

        BookingResponseDTO res = new BookingResponseDTO();
        res.setBookingId(bookingId);
        res.setStatus(status);
        res.setMessage("Status updated");

        return res;
    }

    @Override
    public java.util.List<BookingResponseDTO> getBookingsByGarage(Long garageId) {
        return bookingRepository.findByGarageGarageId(garageId).stream().map(booking -> {
            BookingResponseDTO dto = new BookingResponseDTO();
            dto.setBookingId(booking.getBookingId());
            dto.setStatus(booking.getStatus());
            dto.setCustomerName(booking.getCustomer().getName());
            dto.setVehicleName(booking.getVehicle().getModel());
            dto.setDate(booking.getCreatedAt());
            dto.setServiceNames(booking.getServices().stream().map(ServiceEntity::getServiceName).toList());

            // Populate Payment Status
            billRepository.findByBookingBookingId(booking.getBookingId())
                    .ifPresent(bill -> {
                        dto.setPaymentStatus(
                                bill.getPaymentStatus() != null ? bill.getPaymentStatus().toString() : "PENDING");
                        dto.setPaymentMethod(bill.getPaymentMethod());
                    });

            return dto;
        }).toList();
    }

    @Override
    public java.util.List<BookingResponseDTO> getBookingsByCustomer(String email) {
        return bookingRepository.findByCustomerEmail(email).stream().map(booking -> {
            BookingResponseDTO dto = new BookingResponseDTO();
            dto.setBookingId(booking.getBookingId());
            dto.setStatus(booking.getStatus());
            dto.setCustomerName(booking.getCustomer().getName());
            dto.setVehicleName(booking.getVehicle().getModel());
            dto.setDate(booking.getCreatedAt());
            dto.setServiceNames(booking.getServices().stream().map(ServiceEntity::getServiceName).toList());

            // Populate Payment Status
            billRepository.findByBookingBookingId(booking.getBookingId())
                    .ifPresent(bill -> {
                        dto.setPaymentStatus(
                                bill.getPaymentStatus() != null ? bill.getPaymentStatus().toString() : "PENDING");
                        dto.setPaymentMethod(bill.getPaymentMethod());
                    });

            return dto;
        }).toList();
    }

    @Override
    public com.garage.dto.BillDTO getBillByBookingId(Long bookingId) {
        Bill bill = billRepository.findByBookingBookingId(bookingId)
                .orElseThrow(() -> new RuntimeException("Bill not found for this booking"));

        com.garage.dto.BillDTO dto = new com.garage.dto.BillDTO();
        dto.setBillId(bill.getBillId());
        dto.setBookingId(bill.getBooking().getBookingId());
        dto.setBillDate(bill.getBooking().getCompletedAt());
        dto.setCustomerName(bill.getBooking().getCustomer().getName());
        dto.setVehicleModel(bill.getBooking().getVehicle().getModel());
        dto.setGarageName(bill.getBooking().getGarage().getGarageName());
        dto.setTotalAmount(bill.getTotalAmount());
        dto.setPaymentStatus(bill.getPaymentStatus() != null ? bill.getPaymentStatus().toString() : "PENDING");
        dto.setBookingStatus(bill.getBooking().getStatus().toString());

        java.util.List<com.garage.dto.BillDTO.ServiceCostDTO> services = bill.getBooking().getServices().stream()
                .map(s -> new com.garage.dto.BillDTO.ServiceCostDTO(s.getServiceName(), s.getPrice()))
                .toList();
        dto.setServices(services);

        return dto;
    }

    @Override
    public void updateBillPaymentStatus(Long bookingId, com.garage.enums.PaymentStatus status, String paymentMethod) {
        Bill bill = billRepository.findByBookingBookingId(bookingId)
                .orElseThrow(() -> new RuntimeException("Bill not found for booking ID: " + bookingId));

        // Call Payment Microservice if status is PAID (Legacy check, mostly handled by
        // frontend-controller direct call now)
        if (status == com.garage.enums.PaymentStatus.PAID) {
            try {
                // Only call this if paymentMethod is CARD? Or logic handled by frontend verify
                // flow.
                // Keeping it for consistency in case 'PAID' is set by other means.
            } catch (Exception e) {
                System.err.println("Failed to call Payment Service: " + e.getMessage());
            }
        }

        bill.setPaymentStatus(status);
        if (paymentMethod != null) {
            bill.setPaymentMethod(paymentMethod);
        }
        billRepository.save(bill);
    }
}
