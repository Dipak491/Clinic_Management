package com.clinic.service;

import com.clinic.dto.AppointmentDTO;
import com.clinic.dto.DoctorDTO;
import com.clinic.entity.Doctor;
import com.clinic.entity.User;
import com.clinic.exception.BadRequestException;
import com.clinic.exception.ResourceNotFoundException;
import com.clinic.mapper.AppointmentMapper;
import com.clinic.mapper.DoctorMapper;
import com.clinic.repository.AppointmentRepository;
import com.clinic.repository.DoctorRepository;
import com.clinic.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DoctorService {

    @Autowired private DoctorRepository doctorRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private AppointmentRepository appointmentRepository;
    @Autowired private DoctorMapper doctorMapper;
    @Autowired private AppointmentMapper appointmentMapper;

    @Transactional
    public DoctorDTO createDoctor(DoctorDTO dto) {
        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User", dto.getUserId()));
        if (doctorRepository.existsByUserId(dto.getUserId())) {
            throw new BadRequestException("Doctor profile already exists for this user");
        }
        Doctor doctor = doctorMapper.toEntity(dto);
        doctor.setUser(user);
        return doctorMapper.toDto(doctorRepository.save(doctor));
    }

    @Transactional(readOnly = true)
    public List<DoctorDTO> getAllDoctors() {
        return doctorRepository.findAll()
                .stream().map(doctorMapper::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public DoctorDTO getDoctorById(Long id) {
        return doctorMapper.toDto(findById(id));
    }

    @Transactional
    public DoctorDTO updateDoctor(Long id, DoctorDTO dto) {
        Doctor existing = findById(id);
        doctorMapper.updateEntityFromDto(dto, existing);
        // update user if userId changed
        if (dto.getUserId() != null && !dto.getUserId().equals(existing.getUser().getId())) {
            User user = userRepository.findById(dto.getUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", dto.getUserId()));
            existing.setUser(user);
        }
        return doctorMapper.toDto(doctorRepository.save(existing));
    }

    @Transactional
    public void deleteDoctor(Long id) {
        Doctor doctor = findById(id);
        doctorRepository.delete(doctor);
    }

    @Transactional(readOnly = true)
    public List<AppointmentDTO> getDoctorAppointments(Long doctorId, LocalDate date) {
        findById(doctorId);
        LocalDate queryDate = date != null ? date : LocalDate.now();
        return appointmentRepository.findByDoctorIdAndAppointmentDate(doctorId, queryDate)
                .stream().map(appointmentMapper::toDto).collect(Collectors.toList());
    }

    private Doctor findById(Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", id));
    }
}
