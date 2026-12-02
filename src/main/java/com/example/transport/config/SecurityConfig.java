package com.example.transport.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
@SuppressWarnings("all")
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    @Order(1)
    public SecurityFilterChain apiSecurity(HttpSecurity http) throws Exception {
        http
                .securityMatcher("/api/**")
                .csrf(csrf -> csrf.disable())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .httpBasic(Customizer.withDefaults())
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.POST, "/api/auth/register").permitAll()
                        .requestMatchers("/api/auth/me").authenticated()
                        // configuration : lecture ADMIN/MANAGER, modification ADMIN
                        .requestMatchers(HttpMethod.PUT, "/api/parametres/**").hasRole("ADMIN")
                        .requestMatchers("/api/parametres/**", "/api/statistics/revenue", "/api/statistics/activity")
                        .hasAnyRole("ADMIN", "MANAGER")
                        // suppressions : gestion metier
                        .requestMatchers(HttpMethod.DELETE, "/api/**").hasAnyRole("ADMIN", "MANAGER")
                        // statut d'un chauffeur / vehicule : operations quotidiennes
                        .requestMatchers(HttpMethod.PATCH, "/api/chauffeurs/*/status", "/api/vehicules/*/status")
                        .hasAnyRole("ADMIN", "MANAGER", "OPERATOR")
                        // creation / modification des chauffeurs et vehicules : gestion metier
                        .requestMatchers(HttpMethod.POST, "/api/chauffeurs/**", "/api/vehicules/**")
                        .hasAnyRole("ADMIN", "MANAGER")
                        .requestMatchers(HttpMethod.PUT, "/api/chauffeurs/**", "/api/vehicules/**")
                        .hasAnyRole("ADMIN", "MANAGER")
                        // consultation : tous les roles
                        .requestMatchers(HttpMethod.GET, "/api/**").authenticated()
                        // clients, missions, incidents : operations quotidiennes
                        .anyRequest().hasAnyRole("ADMIN", "MANAGER", "OPERATOR"));
        return http.build();
    }

    @Bean
    @Order(2)
    public SecurityFilterChain webSecurity(HttpSecurity http) throws Exception {
        http
                .authorizeHttpRequests(auth -> auth
                        .anyRequest().permitAll());
        return http.build();
    }
}
