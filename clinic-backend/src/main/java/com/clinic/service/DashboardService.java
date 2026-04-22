package com.clinic.service;

import com.clinic.dto.DashboardStatsDTO;
import com.clinic.enums.PaymentStatus;
import com.clinic.repository.AppointmentRepository;
import com.clinic.repository.BillingRepository;
import com.clinic.repository.DoctorRepository;
import com.clinic.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Month;
import java.time.format.TextStyle;
import java.util.*;

@Service
public class DashboardService {

    @Autowired private PatientRepository patientRepository;
    @Autowired private DoctorRepository doctorRepository;
    @Autowired private AppointmentRepository appointmentRepository;
    @Autowired private BillingRepository billingRepository;

    public DashboardStatsDTO getStats() {
        LocalDate today = LocalDate.now();
        int currentYear = today.getYear();

        long totalPatients = patientRepository.count();
        long totalDoctors  = doctorRepository.count();
        long todayAppointments = appointmentRepository.countByAppointmentDate(today);
        long pendingBills  = billingRepository.countByPaymentStatus(PaymentStatus.PENDING);

        BigDecimal todayRevenue = billingRepository.sumRevenueForDate(today);
        if (todayRevenue == null) todayRevenue = BigDecimal.ZERO;

        // Monthly revenue for current year
        List<Object[]> monthlyRaw = billingRepository.monthlyRevenueForYear(currentYear);
        Map<Integer, BigDecimal> monthMap = new LinkedHashMap<>();
        for (Object[] row : monthlyRaw) {
            int m = ((Number) row[0]).intValue();
            BigDecimal rev = row[1] != null ? (BigDecimal) row[1] : BigDecimal.ZERO;
            monthMap.put(m, rev);
        }

        List<DashboardStatsDTO.MonthlyRevenue> monthly = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            monthly.add(DashboardStatsDTO.MonthlyRevenue.builder()
                    .month(Month.of(m).getDisplayName(TextStyle.SHORT, Locale.ENGLISH))
                    .revenue(monthMap.getOrDefault(m, BigDecimal.ZERO))
                    .build());
        }

        // Weekly appointments (last 7 days)
        List<DashboardStatsDTO.WeeklyAppointment> weekly = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate day = today.minusDays(i);
            long count = appointmentRepository.countByAppointmentDate(day);
            weekly.add(DashboardStatsDTO.WeeklyAppointment.builder()
                    .day(day.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH)
                            + " " + day.getDayOfMonth())
                    .count(count)
                    .build());
        }

        return DashboardStatsDTO.builder()
                .totalPatients(totalPatients)
                .totalDoctors(totalDoctors)
                .todayAppointments(todayAppointments)
                .pendingBills(pendingBills)
                .todayRevenue(todayRevenue)
                .monthlyRevenue(monthly)
                .weeklyAppointments(weekly)
                .build();
    }
}
