package com.clinic.repository;

import com.clinic.entity.Appointment;
import com.clinic.enums.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByAppointmentDate(LocalDate date);

    List<Appointment> findByAppointmentDateOrderByTimeSlotAsc(LocalDate date);

    List<Appointment> findByDoctorIdAndAppointmentDate(Long doctorId, LocalDate date);

    List<Appointment> findByDoctorIdAndAppointmentDateAndStatus(
            Long doctorId, LocalDate date, AppointmentStatus status);

    List<Appointment> findByPatientId(Long patientId);

    List<Appointment> findByPatientIdOrderByAppointmentDateDesc(Long patientId);

    Optional<Appointment> findTopByOrderByIdDesc();

    List<Appointment> findByStatus(AppointmentStatus status);

    List<Appointment> findByDoctorIdAndAppointmentDateGreaterThanEqualOrderByAppointmentDateAsc(
            Long doctorId, LocalDate date);

    @Query("SELECT MONTH(a.appointmentDate) as month, COUNT(a) as cnt " +
           "FROM Appointment a WHERE YEAR(a.appointmentDate) = :year " +
           "GROUP BY MONTH(a.appointmentDate) ORDER BY MONTH(a.appointmentDate)")
    List<Object[]> countByMonthForYear(@Param("year") int year);

    @Query("SELECT a.appointmentDate, COUNT(a) as cnt FROM Appointment a " +
           "WHERE a.appointmentDate >= :startDate AND a.appointmentDate <= :endDate " +
           "GROUP BY a.appointmentDate ORDER BY a.appointmentDate")
    List<Object[]> countByDateRange(@Param("startDate") LocalDate startDate,
                                    @Param("endDate") LocalDate endDate);

    long countByAppointmentDate(LocalDate date);
}
