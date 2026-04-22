package com.clinic.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsDTO {

    private long totalPatients;
    private long totalDoctors;
    private long todayAppointments;
    private long pendingBills;
    private BigDecimal todayRevenue;

    private List<MonthlyRevenue> monthlyRevenue;
    private List<WeeklyAppointment> weeklyAppointments;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MonthlyRevenue {
        private String month;
        private BigDecimal revenue;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class WeeklyAppointment {
        private String day;
        private long count;
    }
}
