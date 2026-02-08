package com.garage.entities;

import com.garage.enums.UserRole;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "garage_users")
@Getter
@Setter
public class User {

    @Id
    @Column(length = 100)
    private String email;

    private String name;
    private String phone;
    private String password;

    @Enumerated(EnumType.STRING)
    private UserRole role;


    // getters & setters (add manually)
}

