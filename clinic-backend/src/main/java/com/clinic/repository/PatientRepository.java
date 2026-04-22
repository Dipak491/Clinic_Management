package com.clinic.repository;

import com.clinic.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {

    Optional<Patient> findTopByOrderByIdDesc();

    List<Patient> findByNameContainingIgnoreCaseOrPhoneContaining(String name, String phone);

    Optional<Patient> findByPatientCode(String patientCode);

    List<Patient> findByActiveTrue();
}
