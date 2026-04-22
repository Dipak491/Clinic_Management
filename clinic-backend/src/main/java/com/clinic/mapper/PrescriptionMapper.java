package com.clinic.mapper;

import com.clinic.dto.PrescriptionDTO;
import com.clinic.entity.Prescription;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface PrescriptionMapper {

    @Mapping(source = "appointment.id",            target = "appointmentId")
    @Mapping(source = "appointment.appointmentNo", target = "appointmentNo")
    @Mapping(source = "doctor.id",                 target = "doctorId")
    @Mapping(source = "doctor.user.name",          target = "doctorName")
    @Mapping(source = "patient.id",                target = "patientId")
    @Mapping(source = "patient.name",              target = "patientName")
    PrescriptionDTO toDto(Prescription prescription);

    @Mapping(target = "id",          ignore = true)
    @Mapping(target = "appointment", ignore = true)
    @Mapping(target = "doctor",      ignore = true)
    @Mapping(target = "patient",     ignore = true)
    @Mapping(target = "createdAt",   ignore = true)
    Prescription toEntity(PrescriptionDTO dto);
}
