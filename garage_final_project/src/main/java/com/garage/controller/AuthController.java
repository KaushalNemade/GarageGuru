package com.garage.controller;

import org.springframework.web.bind.annotation.*;
import com.garage.dto.UserDTO;
import com.garage.dto.AuthResponseDTO;
import com.garage.service.UserService;
import com.garage.util.JwtUtil;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

@RestController
@RequestMapping("/auth")
@CrossOrigin
public class AuthController {

    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    public AuthController(UserService userService, AuthenticationManager authenticationManager, JwtUtil jwtUtil) {
        this.userService = userService;
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/register")
    public UserDTO register(@RequestBody @jakarta.validation.Valid UserDTO userDTO) {
        return userService.registerUser(userDTO);
    }

    @PostMapping("/login")
    public AuthResponseDTO login(@RequestBody @jakarta.validation.Valid com.garage.dto.LoginRequestDTO loginRequest) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));
        } catch (BadCredentialsException e) {
            throw new RuntimeException("Incorrect username or password", e);
        }

        // Create a temporary UserDTO for the service call (or update service to take
        // email)
        UserDTO userDTO = new UserDTO();
        userDTO.setEmail(loginRequest.getEmail());
        userDTO.setPassword(loginRequest.getPassword());

        final UserDTO userDetails = userService.loginUser(userDTO);
        final String jwt = jwtUtil.generateToken(userDetails.getEmail());

        return new AuthResponseDTO(jwt, userDetails);
    }

    @GetMapping("/user/{email}")
    public UserDTO getUser(@PathVariable String email) {
        return userService.getUserByEmail(email);
    }

    @PutMapping("/user/{email}")
    public UserDTO updateUser(@PathVariable String email, @RequestBody UserDTO userDTO) {
        return userService.updateUser(email, userDTO);
    }
}
