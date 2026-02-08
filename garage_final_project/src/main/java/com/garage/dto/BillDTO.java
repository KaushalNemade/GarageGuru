package com.garage.dto;

import java.time.LocalDateTime;
import java.util.List;

import lombok.Data;

@Data
public class BillDTO {
    private Long billId;
    private Long bookingId;
    private LocalDateTime billDate;
    private String customerName;
    private String vehicleModel;
    // private String vehicleModel;
    private String garageName;
    private List<ServiceCostDTO> services;
    private double totalAmount;
    private String paymentStatus;
    private String bookingStatus;

    @Data
    public static class ServiceCostDTO {
        private String serviceName;
        private double price;

        public ServiceCostDTO(String name, double price) {
            this.serviceName = name;
            this.price = price;
        }
    }
}
