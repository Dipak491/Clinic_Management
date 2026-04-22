package com.clinic.service;

import com.clinic.dto.BillingDTO;
import com.clinic.entity.Appointment;
import com.clinic.entity.Billing;
import com.clinic.entity.Patient;
import com.clinic.enums.PaymentMode;
import com.clinic.enums.PaymentStatus;
import com.clinic.exception.BadRequestException;
import com.clinic.exception.ResourceNotFoundException;
import com.clinic.mapper.BillingMapper;
import com.clinic.repository.AppointmentRepository;
import com.clinic.repository.BillingRepository;
import com.clinic.util.BillNumberGenerator;
import com.clinic.util.PdfGenerator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Month;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class BillingService {

    @Autowired private BillingRepository billingRepository;
    @Autowired private AppointmentRepository appointmentRepository;
    @Autowired private BillingMapper billingMapper;
    @Autowired private BillNumberGenerator billNumberGenerator;
    @Autowired private PdfGenerator pdfGenerator;

    @Transactional
    public BillingDTO generateBill(BillingDTO dto) {
        Appointment appointment = appointmentRepository.findById(dto.getAppointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", dto.getAppointmentId()));

        // Check if bill already exists for this appointment
        if (billingRepository.findByAppointmentId(dto.getAppointmentId()).isPresent()) {
            throw new BadRequestException("Bill already exists for appointment: " + appointment.getAppointmentNo());
        }

        Patient patient = appointment.getPatient();
        String billNo = billNumberGenerator.generateNextNumber();

        BigDecimal consultationFee = orZero(dto.getConsultationFee());
        BigDecimal medicineFee = orZero(dto.getMedicineFee());
        BigDecimal otherCharges = orZero(dto.getOtherCharges());
        BigDecimal discount = orZero(dto.getDiscount());
        BigDecimal total = consultationFee.add(medicineFee).add(otherCharges).subtract(discount);

        Billing billing = Billing.builder()
                .billNo(billNo)
                .appointment(appointment)
                .patient(patient)
                .consultationFee(consultationFee)
                .medicineFee(medicineFee)
                .otherCharges(otherCharges)
                .discount(discount)
                .totalAmount(total)
                .paymentMode(dto.getPaymentMode())
                .paymentStatus(dto.getPaymentStatus() != null ? dto.getPaymentStatus() : PaymentStatus.PENDING)
                .build();

        return billingMapper.toDto(billingRepository.save(billing));
    }

    @Transactional(readOnly = true)
    public BillingDTO getBillById(Long id) {
        return billingMapper.toDto(findById(id));
    }

    @Transactional(readOnly = true)
    public BillingDTO getBillByAppointment(Long appointmentId) {
        return billingMapper.toDto(
                billingRepository.findByAppointmentId(appointmentId)
                        .orElseThrow(() -> new ResourceNotFoundException("Bill for appointment", appointmentId)));
    }

    @Transactional(readOnly = true)
    public List<BillingDTO> getPatientBillingHistory(Long patientId) {
        return billingRepository.findByPatientIdOrderByBilledAtDesc(patientId)
                .stream().map(billingMapper::toDto).collect(Collectors.toList());
    }

    @Transactional
    public BillingDTO markAsPaid(Long id, PaymentMode paymentMode) {
        Billing billing = findById(id);
        billing.setPaymentStatus(PaymentStatus.PAID);
        billing.setPaymentMode(paymentMode);
        return billingMapper.toDto(billingRepository.save(billing));
    }

    @Transactional(readOnly = true)
    public byte[] downloadBillPdf(Long id) throws IOException {
        Billing billing = findById(id);
        Patient patient = billing.getPatient();
        Appointment appointment = billing.getAppointment();
        // Force-initialize lazy proxies inside the transaction
        if (appointment != null && appointment.getDoctor() != null) {
            appointment.getDoctor().getUser().getName();
        }
        return pdfGenerator.generateBillPdf(billing, patient, appointment);
    }

    public Map<String, Object> getRevenueReport(LocalDate from, LocalDate to) {
        int year = LocalDate.now().getYear();
        List<Object[]> monthlyRaw = billingRepository.monthlyRevenueForYear(year);

        List<Map<String, Object>> monthly = new ArrayList<>();
        for (Object[] row : monthlyRaw) {
            int monthNum = ((Number) row[0]).intValue();
            BigDecimal revenue = row[1] != null ? (BigDecimal) row[1] : BigDecimal.ZERO;
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("month", Month.of(monthNum).getDisplayName(TextStyle.SHORT, Locale.ENGLISH));
            entry.put("revenue", revenue);
            monthly.add(entry);
        }

        BigDecimal totalRevenue = billingRepository.findAll().stream()
                .filter(b -> b.getPaymentStatus() == PaymentStatus.PAID)
                .map(Billing::getTotalAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal pendingRevenue = billingRepository.findByPaymentStatus(PaymentStatus.PENDING).stream()
                .map(Billing::getTotalAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalPaid", totalRevenue);
        result.put("totalPending", pendingRevenue);
        result.put("monthly", monthly);
        return result;
    }

    private Billing findById(Long id) {
        return billingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bill", id));
    }

    private BigDecimal orZero(BigDecimal val) {
        return val != null ? val : BigDecimal.ZERO;
    }
}
