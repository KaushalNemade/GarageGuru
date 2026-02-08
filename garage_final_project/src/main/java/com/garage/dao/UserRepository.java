package com.garage.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import com.garage.entities.User;

public interface UserRepository extends JpaRepository<User, String> {
    // email is primary key
    java.util.List<User> findByRole(com.garage.enums.UserRole role);
}
