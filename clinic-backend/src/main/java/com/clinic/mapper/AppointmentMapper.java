package com.clinic.mapper;

import com.clinic.dto.AppointmentDTO;
import com.clinic.entity.Appointment;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface AppointmentMapper {

    @Mapping(source = "patient.id",          target = "patientId")
    @Mapping(source = "patient.name",        target = "patientName")
    @Mapping(source = "patient.patientCode", target = "patientCode")
    @Mapping(source = "doctor.id",           target = "doctorId")
    @Mapping(source = "doctor.user.name",    target = "doctorName")
    AppointmentDTO toDto(Appointment appointment);

    @Mapping(target = "id",            ignore = true)
    @Mapping(target = "appointmentNo", ignore = true)
    @Mapping(target = "patient",       ignore = true)
    @Mapping(target = "doctor",        ignore = true)
    @Mapping(target = "status",        ignore = true)
    @Mapping(target = "createdAt",     ignore = true)
    Appointment toEntity(AppointmentDTO dto);
}
