package com.clinic.mapper;

import com.clinic.dto.PatientDTO;
import com.clinic.entity.Patient;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface PatientMapper {

    PatientDTO toDto(Patient patient);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "patientCode", ignore = true)
    @Mapping(target = "registeredAt", ignore = true)
    Patient toEntity(PatientDTO dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "patientCode", ignore = true)
    @Mapping(target = "registeredAt", ignore = true)
    void updateEntityFromDto(PatientDTO dto, @MappingTarget Patient patient);
}
