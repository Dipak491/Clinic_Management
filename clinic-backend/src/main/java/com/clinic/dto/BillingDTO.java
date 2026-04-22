package com.clinic.dto;

import com.clinic.enums.PaymentMode;
import com.clinic.enums.PaymentStatus;
import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BillingDTO {

    private Long id;
    private String billNo;

    @NotNull(message = "Appointment ID is required")
    private Long appointmentId;

    private String appointmentNo;
    private Long patientId;
    private String patientName;

    private BigDecimal consultationFee;
    private BigDecimal medicineFee;
    private BigDecimal otherCharges;
    private BigDecimal discount;
    private BigDecimal totalAmount;

    private PaymentMode paymentMode;
    private PaymentStatus paymentStatus;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime billedAt;
}
