package com.clinic.repository;

import com.clinic.entity.Billing;
import com.clinic.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface BillingRepository extends JpaRepository<Billing, Long> {

    List<Billing> findByPatientIdOrderByBilledAtDesc(Long patientId);

    Optional<Billing> findByAppointmentId(Long appointmentId);

    Optional<Billing> findTopByOrderByIdDesc();

    long countByPaymentStatus(PaymentStatus status);

    List<Billing> findByPaymentStatus(PaymentStatus status);

    @Query("SELECT SUM(b.totalAmount) FROM Billing b " +
           "WHERE b.paymentStatus = 'PAID' " +
           "AND DATE(b.billedAt) = :date")
    BigDecimal sumRevenueForDate(@Param("date") LocalDate date);

    @Query("SELECT MONTH(b.billedAt) as month, SUM(b.totalAmount) as revenue " +
           "FROM Billing b WHERE b.paymentStatus = 'PAID' AND YEAR(b.billedAt) = :year " +
           "GROUP BY MONTH(b.billedAt) ORDER BY MONTH(b.billedAt)")
    List<Object[]> monthlyRevenueForYear(@Param("year") int year);

    @Query("SELECT SUM(b.totalAmount) FROM Billing b " +
           "WHERE b.paymentStatus = 'PAID' " +
           "AND b.billedAt >= :from AND b.billedAt <= :to")
    BigDecimal sumRevenueInRange(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    @Query("SELECT b FROM Billing b WHERE b.billedAt >= :from AND b.billedAt <= :to")
    List<Billing> findByBilledAtBetween(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);
}
