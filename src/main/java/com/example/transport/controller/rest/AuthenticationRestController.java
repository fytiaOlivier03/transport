package com.example.transport.controller.rest;

import com.example.transport.dto.request.RegistrationRequest;
import com.example.transport.dto.response.AuthenticationResponse;
import com.example.transport.entity.Role;
import com.example.transport.entity.Utilisateur;
import com.example.transport.exception.BusinessException;
import com.example.transport.exception.ConflictException;
import com.example.transport.repository.UtilisateurRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthenticationRestController {

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;

    @GetMapping("/me")
    public AuthenticationResponse me(Authentication authentication) {
        return new AuthenticationResponse(authentication.getName(),
                authentication.getAuthorities().stream().map(authority -> authority.getAuthority()).toList());
    }

    @PostMapping("/register")
    public ResponseEntity<AuthenticationResponse> register(@Valid @RequestBody RegistrationRequest request) {
        String username = request.username().trim();
        if (!request.password().equals(request.confirmPassword())) {
            throw new BusinessException("Les mots de passe ne correspondent pas.");
        }
        if (utilisateurRepository.findByUsername(username).isPresent()) {
            throw new ConflictException("Ce nom d'utilisateur existe déjà.");
        }

        Utilisateur utilisateur = new Utilisateur();
        utilisateur.setUsername(username);
        utilisateur.setPassword(passwordEncoder.encode(request.password()));
        utilisateur.setRole(Role.USER);
        utilisateur.setEnabled(true);
        utilisateurRepository.save(utilisateur);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new AuthenticationResponse(username, List.of("ROLE_USER")));
    }
}
