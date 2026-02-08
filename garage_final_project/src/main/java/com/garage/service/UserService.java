package com.garage.service;

import com.garage.dto.UserDTO;

public interface UserService {
    UserDTO registerUser(UserDTO userDTO);

    UserDTO loginUser(UserDTO userDTO);

    UserDTO getUserByEmail(String email);

    java.util.List<UserDTO> getAllCustomers();

    void deleteUser(String email);

    UserDTO updateUser(String email, UserDTO userDTO);
}
