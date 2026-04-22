package com.clinic.service;

import com.clinic.dto.AppointmentDTO;
import com.clinic.entity.Appointment;
import com.clinic.entity.Doctor;
import com.clinic.entity.Patient;
import com.clinic.enums.AppointmentStatus;
import com.clinic.exception.BadRequestException;
import com.clinic.exception.ResourceNotFoundException;
import com.clinic.mapper.AppointmentMapper;
import com.clinic.repository.AppointmentRepository;
import com.clinic.repository.DoctorRepository;
import com.clinic.repository.PatientRepository;
import com.clinic.util.AppointmentNumberGenerator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AppointmentService {

    @Autowired private AppointmentRepository appointmentRepository;
    @Autowired private PatientRepository patientRepository;
    @Autowired private DoctorRepository doctorRepository;
    @Autowired private AppointmentMapper appointmentMapper;
    @Autowired private AppointmentNumberGenerator appointmentNumberGenerator;

    @Transactional
    public AppointmentDTO bookAppointment(AppointmentDTO dto) {
        // Validate slot availability (TOCTOU prevention)
        List<String> available = getAvailableSlots(dto.getDoctorId(), dto.getAppointmentDate());
        if (!available.contains(dto.getTimeSlot())) {
            throw new BadRequestException("Time slot '" + dto.getTimeSlot() + "' is not available for the selected doctor on " + dto.getAppointmentDate());
        }

        Patient patient = patientRepository.findById(dto.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", dto.getPatientId()));
        Doctor doctor = doctorRepository.findById(dto.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", dto.getDoctorId()));

        String appointmentNo = appointmentNumberGenerator.generateNextNumber();

        Appointment appointment = appointmentMapper.toEntity(dto);
        appointment.setAppointmentNo(appointmentNo);
        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setStatus(AppointmentStatus.BOOKED);

        return appointmentMapper.toDto(appointmentRepository.save(appointment));
    }

    @Transactional(readOnly = true)
    public List<AppointmentDTO> getAllAppointments(Long doctorId, Long patientId,
                                                    LocalDate date, AppointmentStatus status) {
        List<Appointment> appointments;

        if (doctorId != null && date != null) {
            appointments = appointmentRepository.findByDoctorIdAndAppointmentDate(doctorId, date);
        } else if (doctorId != null) {
            appointments = appointmentRepository.findAll().stream()
                    .filter(a -> a.getDoctor().getId().equals(doctorId))
                    .collect(Collectors.toList());
        } else if (patientId != null) {
            appointments = appointmentRepository.findByPatientIdOrderByAppointmentDateDesc(patientId);
        } else if (date != null) {
            appointments = appointmentRepository.findByAppointmentDate(date);
        } else if (status != null) {
            appointments = appointmentRepository.findByStatus(status);
        } else {
            appointments = appointmentRepository.findAll();
        }

        // Apply additional filters
        if (status != null && !(doctorId != null || patientId != null)) {
            appointments = appointments.stream()
                    .filter(a -> a.getStatus() == status)
                    .collect(Collectors.toList());
        }

        appointments.sort(Comparator.comparing(Appointment::getAppointmentDate).reversed()
                .thenComparing(Appointment::getTimeSlot));

        return appointments.stream().map(appointmentMapper::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AppointmentDTO> getTodayAppointments() {
        return appointmentRepository.findByAppointmentDateOrderByTimeSlotAsc(LocalDate.now())
                .stream().map(appointmentMapper::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public AppointmentDTO getById(Long id) {
        return appointmentMapper.toDto(findById(id));
    }

    @Transactional
    public AppointmentDTO updateStatus(Long id, AppointmentStatus status) {
        Appointment appointment = findById(id);
        appointment.setStatus(status);
        return appointmentMapper.toDto(appointmentRepository.save(appointment));
    }

    @Transactional
    public void cancelAppointment(Long id) {
        Appointment appointment = findById(id);
        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointmentRepository.save(appointment);
    }

    /**
     * Returns list of available 30-minute time slots for the given doctor and date.
     */
    public List<String> getAvailableSlots(Long doctorId, LocalDate date) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", doctorId));

        if (doctor.getAvailableDays() == null || doctor.getStartTime() == null || doctor.getEndTime() == null) {
            return Collections.emptyList();
        }

        // Check if doctor works on this day
        String dayName = date.getDayOfWeek().name(); // "MONDAY"
        List<String> workingDays = Arrays.asList(doctor.getAvailableDays().split(","));
        if (!workingDays.contains(dayName)) {
            return Collections.emptyList();
        }

        // Generate all 30-minute slots
        List<String> allSlots = generateSlots(doctor.getStartTime(), doctor.getEndTime());

        // Get already-booked / completed slots
        Set<String> occupiedSlots = appointmentRepository
                .findByDoctorIdAndAppointmentDate(doctorId, date)
                .stream()
                .filter(a -> a.getStatus() == AppointmentStatus.BOOKED
                          || a.getStatus() == AppointmentStatus.COMPLETED)
                .map(Appointment::getTimeSlot)
                .collect(Collectors.toSet());

        // If today, filter out past slots
        if (date.equals(LocalDate.now())) {
            LocalTime now = LocalTime.now();
            allSlots = allSlots.stream()
                    .filter(slot -> {
                        LocalTime slotStart = LocalTime.parse(slot.split("-")[0]);
                        return slotStart.isAfter(now);
                    })
                    .collect(Collectors.toList());
        }

        allSlots.removeAll(occupiedSlots);
        return allSlots;
    }

    private List<String> generateSlots(LocalTime start, LocalTime end) {
        List<String> slots = new ArrayList<>();
        LocalTime current = start;
        while (current.plusMinutes(30).compareTo(end) <= 0) {
            LocalTime slotEnd = current.plusMinutes(30);
            slots.add(formatTime(current) + "-" + formatTime(slotEnd));
            current = slotEnd;
        }
        return slots;
    }

    private String formatTime(LocalTime time) {
        return String.format("%02d:%02d", time.getHour(), time.getMinute());
    }

    private Appointment findById(Long id) {
        return appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", id));
    }
}
