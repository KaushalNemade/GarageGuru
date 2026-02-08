package com.garage.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;

import com.garage.dao.GarageRepository;
import com.garage.dao.ServiceRepository;
import com.garage.dto.ServiceDTO;
import com.garage.entities.Garage;
import com.garage.entities.ServiceEntity;
import com.garage.enums.VehicleType;

@Service
@Transactional
public class ServiceServiceImpl implements ServiceService {

	private final ServiceRepository serviceRepository;
	private final GarageRepository garageRepository;

	public ServiceServiceImpl(ServiceRepository serviceRepository, GarageRepository garageRepository) {
		this.serviceRepository = serviceRepository;
		this.garageRepository = garageRepository;
	}

	@Override
	public ServiceDTO addService(ServiceDTO dto) {

		Garage garage = garageRepository.findById(dto.getGarageId()).orElseThrow();

		ServiceEntity service = new ServiceEntity();
		service.setServiceName(dto.getServiceName());
		service.setVehicleType(dto.getVehicleType());
		service.setPrice(dto.getPrice());
		service.setGarage(garage);

		ServiceEntity saved = serviceRepository.save(service);
		dto.setServiceId(saved.getServiceId());
		return dto;
	}

	@Override
	public List<ServiceDTO> getServicesByVehicleType(VehicleType type) {
		//
		// list.add(dto);
		// }
		return null;
	}

	@Override
	public List<ServiceDTO> getServicesByGarageAndVehicleType(Long garageId, VehicleType type) {
		List<ServiceDTO> list = new ArrayList<>();

		for (ServiceEntity s : serviceRepository.findByGarageGarageIdAndVehicleType(garageId, type)) {

			ServiceDTO dto = new ServiceDTO();
			dto.setServiceId(s.getServiceId());
			dto.setServiceName(s.getServiceName());
			dto.setVehicleType(s.getVehicleType());
			dto.setPrice(s.getPrice());
			dto.setGarageId(s.getGarage().getGarageId());
			list.add(dto);
		}

		return list;
	}

	@Override
	public void deleteService(Long serviceId) {
		serviceRepository.deleteById(serviceId);
	}

	@Override
	public ServiceDTO updateService(Long serviceId, ServiceDTO dto) {
		ServiceEntity service = serviceRepository.findById(serviceId).orElseThrow();

		service.setServiceName(dto.getServiceName());
		service.setVehicleType(dto.getVehicleType());
		service.setPrice(dto.getPrice());

		serviceRepository.save(service);
		dto.setServiceId(serviceId);
		return dto;
	}

}
