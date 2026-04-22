package com.clinic.util;

import com.clinic.repository.BillingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class BillNumberGenerator {

    @Autowired
    private BillingRepository billingRepository;

    public synchronized String generateNextNumber() {
        return billingRepository.findTopByOrderByIdDesc()
                .map(billing -> {
                    String last = billing.getBillNo(); // e.g. "BILL-001"
                    try {
                        int num = Integer.parseInt(last.substring(5));
                        return String.format("BILL-%03d", num + 1);
                    } catch (NumberFormatException e) {
                        return "BILL-001";
                    }
                })
                .orElse("BILL-001");
    }
}
