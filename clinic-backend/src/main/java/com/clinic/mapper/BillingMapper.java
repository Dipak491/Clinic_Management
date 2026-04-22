package com.clinic.mapper;

import com.clinic.dto.BillingDTO;
import com.clinic.entity.Billing;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface BillingMapper {

    @Mapping(source = "appointment.id",            target = "appointmentId")
    @Mapping(source = "appointment.appointmentNo", target = "appointmentNo")
    @Mapping(source = "patient.id",                target = "patientId")
    @Mapping(source = "patient.name",              target = "patientName")
    BillingDTO toDto(Billing billing);

    @Mapping(target = "id",          ignore = true)
    @Mapping(target = "billNo",      ignore = true)
    @Mapping(target = "appointment", ignore = true)
    @Mapping(target = "patient",     ignore = true)
    @Mapping(target = "billedAt",    ignore = true)
    Billing toEntity(BillingDTO dto);
}
