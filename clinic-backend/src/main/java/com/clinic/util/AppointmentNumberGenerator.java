package com.clinic.util;

import com.clinic.repository.AppointmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class AppointmentNumberGenerator {

    @Autowired
    private AppointmentRepository appointmentRepository;

    public synchronized String generateNextNumber() {
        int year = LocalDate.now().getYear();
        return appointmentRepository.findTopByOrderByIdDesc()
                .map(appointment -> {
                    String last = appointment.getAppointmentNo(); // e.g. "APT-2025-001"
                    try {
                        String[] parts = last.split("-");
                        int num = Integer.parseInt(parts[parts.length - 1]);
                        return String.format("APT-%d-%03d", year, num + 1);
                    } catch (Exception e) {
                        return String.format("APT-%d-001", year);
                    }
                })
                .orElse(String.format("APT-%d-001", year));
    }
}
