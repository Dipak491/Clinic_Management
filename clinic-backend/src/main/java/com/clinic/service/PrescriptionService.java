package com.clinic.service;

import com.clinic.dto.PrescriptionDTO;
import com.clinic.entity.Appointment;
import com.clinic.entity.Doctor;
import com.clinic.entity.Patient;
import com.clinic.entity.Prescription;
import com.clinic.exception.BadRequestException;
import com.clinic.exception.ResourceNotFoundException;
import com.clinic.mapper.PrescriptionMapper;
import com.clinic.repository.AppointmentRepository;
import com.clinic.repository.DoctorRepository;
import com.clinic.repository.PrescriptionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PrescriptionService {

    @Autowired private PrescriptionRepository prescriptionRepository;
    @Autowired private AppointmentRepository appointmentRepository;
    @Autowired private DoctorRepository doctorRepository;
    @Autowired private PrescriptionMapper prescriptionMapper;

    @Transactional
    public PrescriptionDTO createPrescription(PrescriptionDTO dto) {
        Appointment appointment = appointmentRepository.findById(dto.getAppointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", dto.getAppointmentId()));

        // Check if prescription already exists
        if (prescriptionRepository.findByAppointmentId(dto.getAppointmentId()).isPresent()) {
            throw new BadRequestException("Prescription already exists for appointment: "
                    + appointment.getAppointmentNo());
        }

        Doctor doctor = appointment.getDoctor();
        Patient patient = appointment.getPatient();

        Prescription prescription = prescriptionMapper.toEntity(dto);
        prescription.setAppointment(appointment);
        prescription.setDoctor(doctor);
        prescription.setPatient(patient);

        return prescriptionMapper.toDto(prescriptionRepository.save(prescription));
    }

    @Transactional(readOnly = true)
    public PrescriptionDTO getByAppointment(Long appointmentId) {
        return prescriptionMapper.toDto(
                prescriptionRepository.findByAppointmentId(appointmentId)
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Prescription for appointment", appointmentId)));
    }

    @Transactional(readOnly = true)
    public List<PrescriptionDTO> getByPatient(Long patientId) {
        return prescriptionRepository.findByPatientIdOrderByCreatedAtDesc(patientId)
                .stream().map(prescriptionMapper::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PrescriptionDTO> getByDoctor(Long doctorId) {
        return prescriptionRepository.findByDoctorIdOrderByCreatedAtDesc(doctorId)
                .stream().map(prescriptionMapper::toDto).collect(Collectors.toList());
    }
}
