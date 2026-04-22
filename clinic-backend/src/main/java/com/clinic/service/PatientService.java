package com.clinic.service;

import com.clinic.dto.AppointmentDTO;
import com.clinic.dto.PatientDTO;
import com.clinic.entity.Patient;
import com.clinic.exception.BadRequestException;
import com.clinic.exception.ResourceNotFoundException;
import com.clinic.mapper.AppointmentMapper;
import com.clinic.mapper.PatientMapper;
import com.clinic.repository.AppointmentRepository;
import com.clinic.repository.PatientRepository;
import com.clinic.util.PatientCodeGenerator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PatientService {

    @Autowired private PatientRepository patientRepository;
    @Autowired private AppointmentRepository appointmentRepository;
    @Autowired private PatientMapper patientMapper;
    @Autowired private AppointmentMapper appointmentMapper;
    @Autowired private PatientCodeGenerator patientCodeGenerator;

    @Transactional
    public PatientDTO createPatient(PatientDTO dto) {
        String code = patientCodeGenerator.generateNextCode();
        Patient patient = patientMapper.toEntity(dto);
        patient.setPatientCode(code);
        patient.setActive(true);
        return patientMapper.toDto(patientRepository.save(patient));
    }

    @Transactional(readOnly = true)
    public Page<PatientDTO> getAllPatients(Pageable pageable) {
        return patientRepository.findAll(pageable).map(patientMapper::toDto);
    }

    @Transactional(readOnly = true)
    public List<PatientDTO> getAllPatientsList() {
        return patientRepository.findByActiveTrue()
                .stream().map(patientMapper::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PatientDTO getPatientById(Long id) {
        return patientMapper.toDto(findById(id));
    }

    @Transactional
    public PatientDTO updatePatient(Long id, PatientDTO dto) {
        Patient existing = findById(id);
        patientMapper.updateEntityFromDto(dto, existing);
        return patientMapper.toDto(patientRepository.save(existing));
    }

    @Transactional
    public void deletePatient(Long id) {
        Patient p = findById(id);
        p.setActive(false);
        patientRepository.save(p);
    }

    @Transactional(readOnly = true)
    public List<PatientDTO> searchPatients(String query) {
        if (query == null || query.isBlank()) {
            return getAllPatientsList();
        }
        return patientRepository.findByNameContainingIgnoreCaseOrPhoneContaining(query, query)
                .stream().map(patientMapper::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AppointmentDTO> getPatientHistory(Long id) {
        findById(id); // validate exists
        return appointmentRepository.findByPatientIdOrderByAppointmentDateDesc(id)
                .stream().map(appointmentMapper::toDto).collect(Collectors.toList());
    }

    private Patient findById(Long id) {
        return patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", id));
    }
}
