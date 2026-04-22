package com.clinic.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PrescriptionDTO {

    private Long id;

    @NotNull(message = "Appointment ID is required")
    private Long appointmentId;

    private String appointmentNo;
    private Long doctorId;
    private String doctorName;
    private Long patientId;
    private String patientName;

    private String diagnosis;

    /**
     * JSON string: [{"name":"Paracetamol","dose":"500mg","frequency":"TDS","duration":"5 days"}]
     */
    private String medicines;

    private String instructions;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate followUpDate;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;
}
