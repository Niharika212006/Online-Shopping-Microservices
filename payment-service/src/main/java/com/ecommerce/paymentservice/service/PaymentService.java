package com.ecommerce.paymentservice.service;

import com.ecommerce.paymentservice.entity.Payment;
import com.ecommerce.paymentservice.exception.PaymentNotFoundException;
import com.ecommerce.paymentservice.repository.PaymentRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class PaymentService {

    private static final Set<String> SUPPORTED_METHODS = Set.of("UPI", "CARD", "NET_BANKING", "COD");

    private final PaymentRepository repository;

    public PaymentService(PaymentRepository repository) {
        this.repository = repository;
    }

    // Simulated payment gateway - never collects or stores real card numbers
    public Payment processPayment(Payment request) {
        String method = request.getPaymentMethod() == null
                ? "UPI"
                : request.getPaymentMethod().trim().toUpperCase();

        if (!SUPPORTED_METHODS.contains(method)) {
            throw new IllegalArgumentException("Unsupported payment method: " + method);
        }

        request.setPaymentMethod(method);
        request.setTransactionRef("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());

        if ("COD".equals(method)) {
            request.setStatus("PENDING_COD");
        } else {
            request.setStatus("SUCCESS");
        }

        return repository.save(request);
    }

    public List<Payment> getAllPayments() {
        return repository.findAll();
    }

    public Payment getPaymentById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new PaymentNotFoundException(id));
    }

    public Payment getPaymentByOrderId(Long orderId) {
        return repository.findByOrderId(orderId)
                .orElseThrow(() -> new PaymentNotFoundException("Payment not found for order ID: " + orderId));
    }

    public List<Payment> getPaymentsByUser(Long userId) {
        return repository.findByUserIdOrderByPaymentDateDesc(userId);
    }
}
