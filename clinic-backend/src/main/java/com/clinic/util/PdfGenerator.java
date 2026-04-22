package com.clinic.util;

import com.clinic.entity.Appointment;
import com.clinic.entity.Billing;
import com.clinic.entity.Patient;
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.colors.DeviceRgb;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;

@Component
public class PdfGenerator {

    private static final DeviceRgb HEADER_COLOR = new DeviceRgb(37, 99, 235);  // blue-600
    private static final DeviceRgb LIGHT_GRAY = new DeviceRgb(243, 244, 246);  // gray-100
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd-MMM-yyyy");
    private static final DateTimeFormatter DT_FMT   = DateTimeFormatter.ofPattern("dd-MMM-yyyy hh:mm a");

    public byte[] generateBillPdf(Billing billing, Patient patient, Appointment appointment) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();

        PdfWriter writer = new PdfWriter(baos);
        PdfDocument pdf = new PdfDocument(writer);
        Document document = new Document(pdf);
        document.setMargins(36, 50, 36, 50);

        // ---- Header ----
        Paragraph clinic = new Paragraph("ClinicPro")
                .setFontSize(24).setBold()
                .setFontColor(HEADER_COLOR)
                .setTextAlignment(TextAlignment.CENTER);
        document.add(clinic);

        Paragraph subHeader = new Paragraph("Clinic Management System")
                .setFontSize(12).setFontColor(ColorConstants.GRAY)
                .setTextAlignment(TextAlignment.CENTER);
        document.add(subHeader);

        document.add(new Paragraph(" "));

        Paragraph title = new Paragraph("BILL RECEIPT")
                .setFontSize(16).setBold()
                .setTextAlignment(TextAlignment.CENTER)
                .setBackgroundColor(HEADER_COLOR)
                .setFontColor(ColorConstants.WHITE)
                .setPadding(8);
        document.add(title);

        document.add(new Paragraph(" "));

        // ---- Bill Info Table ----
        Table infoTable = new Table(UnitValue.createPercentArray(new float[]{50, 50}))
                .setWidth(UnitValue.createPercentValue(100));

        infoTable.addCell(infoCell("Bill No:", billing.getBillNo(), true));
        infoTable.addCell(infoCell("Date:", billing.getBilledAt() != null ?
                billing.getBilledAt().format(DT_FMT) : "-", false));
        infoTable.addCell(infoCell("Patient:", patient.getName(), true));
        infoTable.addCell(infoCell("Patient Code:", patient.getPatientCode(), false));
        infoTable.addCell(infoCell("Doctor:", appointment.getDoctor().getUser().getName(), true));
        infoTable.addCell(infoCell("Appointment:", appointment.getAppointmentNo(), false));
        infoTable.addCell(infoCell("Appointment Date:", appointment.getAppointmentDate().format(DATE_FMT), true));
        infoTable.addCell(infoCell("Time Slot:", appointment.getTimeSlot(), false));
        document.add(infoTable);

        document.add(new Paragraph(" "));

        // ---- Charges Table ----
        Table chargesTable = new Table(UnitValue.createPercentArray(new float[]{70, 30}))
                .setWidth(UnitValue.createPercentValue(100));

        // Header row
        chargesTable.addHeaderCell(headerCell("Description"));
        chargesTable.addHeaderCell(headerCell("Amount (₹)"));

        // Rows
        addChargeRow(chargesTable, "Consultation Fee", billing.getConsultationFee(), false);
        addChargeRow(chargesTable, "Medicine Fee", billing.getMedicineFee(), false);
        addChargeRow(chargesTable, "Other Charges", billing.getOtherCharges(), false);

        if (billing.getDiscount() != null && billing.getDiscount().compareTo(BigDecimal.ZERO) > 0) {
            addChargeRow(chargesTable, "Discount", billing.getDiscount().negate(), false);
        }

        // Total row
        Cell totalLabel = new Cell().add(new Paragraph("TOTAL AMOUNT").setBold().setFontSize(12))
                .setBackgroundColor(LIGHT_GRAY).setPadding(6);
        Cell totalValue = new Cell().add(new Paragraph("₹ " +
                (billing.getTotalAmount() != null ? billing.getTotalAmount() : BigDecimal.ZERO))
                .setBold().setFontSize(12).setFontColor(HEADER_COLOR))
                .setBackgroundColor(LIGHT_GRAY).setPadding(6)
                .setTextAlignment(TextAlignment.RIGHT);
        chargesTable.addCell(totalLabel);
        chargesTable.addCell(totalValue);

        document.add(chargesTable);

        document.add(new Paragraph(" "));

        // ---- Payment Info ----
        Paragraph payInfo = new Paragraph()
                .add("Payment Mode: ")
                .add(billing.getPaymentMode() != null ? billing.getPaymentMode().name() : "N/A")
                .add("    |    Payment Status: ")
                .add(billing.getPaymentStatus() != null ? billing.getPaymentStatus().name() : "PENDING")
                .setFontSize(11);
        document.add(payInfo);

        document.add(new Paragraph(" "));
        document.add(new Paragraph("Thank you for choosing ClinicPro!")
                .setFontColor(ColorConstants.GRAY)
                .setTextAlignment(TextAlignment.CENTER)
                .setFontSize(10));

        document.close();
        return baos.toByteArray();
    }

    private Cell infoCell(String label, String value, boolean leftCol) {
        return new Cell()
                .add(new Paragraph().add(new com.itextpdf.layout.element.Text(label).setBold())
                        .add(" ").add(value != null ? value : "-").setFontSize(10))
                .setBorder(com.itextpdf.layout.borders.Border.NO_BORDER)
                .setPadding(4);
    }

    private Cell headerCell(String text) {
        return new Cell()
                .add(new Paragraph(text).setBold().setFontColor(ColorConstants.WHITE))
                .setBackgroundColor(HEADER_COLOR)
                .setPadding(6);
    }

    private void addChargeRow(Table table, String description, BigDecimal amount, boolean bold) {
        BigDecimal val = amount != null ? amount : BigDecimal.ZERO;
        Cell descCell = new Cell().add(new Paragraph(description).setFontSize(10)).setPadding(5);
        Cell amtCell = new Cell()
                .add(new Paragraph("₹ " + val).setFontSize(10).setTextAlignment(TextAlignment.RIGHT))
                .setPadding(5);
        if (bold) {
            descCell.add(new Paragraph("").setBold());
            amtCell.add(new Paragraph("").setBold());
        }
        table.addCell(descCell);
        table.addCell(amtCell);
    }
}
