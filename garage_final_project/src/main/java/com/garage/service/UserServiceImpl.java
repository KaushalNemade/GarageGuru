package com.garage.service;

import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;

import com.garage.dao.UserRepository;
import com.garage.dto.UserDTO;
import com.garage.entities.User;

@Service
@Transactional
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;

    public UserServiceImpl(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public UserDTO registerUser(UserDTO dto) {
        if (userRepository.existsById(dto.getEmail())) {
            throw new RuntimeException("Email already in use");
        }
        User user = new User();
        user.setEmail(dto.getEmail());
        user.setName(dto.getName());
        user.setPhone(dto.getPhone());
        user.setRole(dto.getRole());
        user.setPassword(dto.getPassword());

        userRepository.save(user);
        return dto;
    }

    @Override
    public UserDTO loginUser(UserDTO dto) {
        User user = userRepository.findById(dto.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getPassword() != null && !user.getPassword().equals(dto.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }
        return convertToDTO(user);
    }

    @Override
    public UserDTO getUserByEmail(String email) {
        User user = userRepository.findById(email).orElseThrow();
        return convertToDTO(user);
    }

    @Override
    public java.util.List<UserDTO> getAllCustomers() {
        return userRepository.findByRole(com.garage.enums.UserRole.CUSTOMER)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    @Override
    public void deleteUser(String email) {
        userRepository.deleteById(email);
    }

    @Override
    public UserDTO updateUser(String email, UserDTO dto) {
        User user = userRepository.findById(email).orElseThrow(() -> new RuntimeException("User not found"));
        user.setName(dto.getName());
        user.setPhone(dto.getPhone());
        // Only update password if provided
        if (dto.getPassword() != null && !dto.getPassword().isEmpty()) {
            user.setPassword(dto.getPassword());
        }

        userRepository.save(user);
        return convertToDTO(user);
    }

    private UserDTO convertToDTO(User user) {
        UserDTO dto = new UserDTO();
        dto.setEmail(user.getEmail());
        dto.setName(user.getName());
        dto.setPhone(user.getPhone());
        dto.setRole(user.getRole());
        return dto;
    }
}
