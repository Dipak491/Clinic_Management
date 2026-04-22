package com.clinic.mapper;

import com.clinic.dto.DoctorDTO;
import com.clinic.entity.Doctor;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface DoctorMapper {

    @Mapping(source = "user.id",    target = "userId")
    @Mapping(source = "user.name",  target = "userName")
    @Mapping(source = "user.email", target = "userEmail")
    DoctorDTO toDto(Doctor doctor);

    @Mapping(target = "id",   ignore = true)
    @Mapping(target = "user", ignore = true)
    Doctor toEntity(DoctorDTO dto);

    @Mapping(target = "id",   ignore = true)
    @Mapping(target = "user", ignore = true)
    void updateEntityFromDto(DoctorDTO dto, @MappingTarget Doctor doctor);
}
