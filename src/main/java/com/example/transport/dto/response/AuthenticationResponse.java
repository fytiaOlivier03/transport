package com.example.transport.dto.response;

import java.util.List;

public record AuthenticationResponse(String username, List<String> roles) {
}
