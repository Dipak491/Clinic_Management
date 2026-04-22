package com.clinic.util;

import com.clinic.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class PatientCodeGenerator {

    @Autowired
    private PatientRepository patientRepository;

    public synchronized String generateNextCode() {
        return patientRepository.findTopByOrderByIdDesc()
                .map(patient -> {
                    String last = patient.getPatientCode(); // e.g. "P-001"
                    try {
                        int num = Integer.parseInt(last.substring(2));
                        return String.format("P-%03d", num + 1);
                    } catch (NumberFormatException e) {
                        return "P-001";
                    }
                })
                .orElse("P-001");
    }
}
