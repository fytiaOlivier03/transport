package com.example.transport;

import com.example.transport.service.StatistiqueService;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class TransportApplicationTests {
    @Autowired
    private StatistiqueService statistiqueService;

    @Test
    void contextLoads() {
    }

    @Test
    void dashboardCalculatesCompletedMissionTotalsInDatabase() {
        var dashboard = statistiqueService.dashboard();

        Assertions.assertNotNull(dashboard.chiffreAffairesAujourdhui());
        Assertions.assertTrue(dashboard.missionsTermineesAujourdhui() >= 0);
    }
}
