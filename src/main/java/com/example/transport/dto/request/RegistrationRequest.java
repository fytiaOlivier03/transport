package com.example.transport.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegistrationRequest(
        @NotBlank @Size(max = 50) String username,
        @NotBlank @Size(min = 6) String password,
        @NotBlank String confirmPassword) {
}
