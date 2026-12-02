package com.example.transport.controller.web;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaController {

    @GetMapping({
            "/", "/login", "/register", "/dashboard", "/statistiques", "/parametres", "/incidents",
            "/missions", "/missions/new", "/missions/{id}", "/missions/{id}/edit",
            "/chauffeurs", "/chauffeurs/new", "/chauffeurs/{id}/edit",
            "/vehicules", "/vehicules/new", "/vehicules/{id}/edit",
            "/clients", "/clients/new", "/clients/{id}/edit"
    })
    public String forwardToAngular() {
        return "forward:/index.html";
    }
}
