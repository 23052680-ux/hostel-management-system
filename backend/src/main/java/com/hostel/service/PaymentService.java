package com.hostel.service;

import com.hostel.dto.PaymentRequest;
import com.hostel.dto.PaymentResponse;
import com.hostel.entity.Payment;
import com.hostel.entity.Student;
import com.hostel.exception.ResourceNotFoundException;
import com.hostel.repository.PaymentRepository;
import com.hostel.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final StudentRepository studentRepository;
    private final EmailService emailService;

    @Transactional
    public PaymentResponse createPayment(PaymentRequest request) {
        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        Payment payment = new Payment();
        payment.setStudent(student);
        payment.setAmount(request.getAmount());
        payment.setPaymentDate(LocalDate.now());
        payment.setStatus(Payment.PaymentStatus.PENDING);

        if (request.getStatus() != null) {
            payment.setStatus(Payment.PaymentStatus.valueOf(request.getStatus()));
        }

        payment = paymentRepository.save(payment);

        if (payment.getStatus() == Payment.PaymentStatus.COMPLETED) {
            emailService.sendPaymentConfirmationEmail(
                    student.getEmail(),
                    student.getName(),
                    payment.getAmount(),
                    payment.getPaymentId().toString()
            );
        }

        return mapToResponse(payment);
    }

    public List<PaymentResponse> getAllPayments() {
        return paymentRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public PaymentResponse getPaymentById(Long id) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
        return mapToResponse(payment);
    }

    public List<PaymentResponse> getPaymentsByStudent(Long studentId) {
        return paymentRepository.findByStudentStudentId(studentId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<PaymentResponse> getPaymentsByStatus(String status) {
        return paymentRepository.findByStatus(Payment.PaymentStatus.valueOf(status)).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public PaymentResponse updatePaymentStatus(Long id, String status) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));

        payment.setStatus(Payment.PaymentStatus.valueOf(status));
        payment = paymentRepository.save(payment);

        if (payment.getStatus() == Payment.PaymentStatus.COMPLETED) {
            emailService.sendPaymentConfirmationEmail(
                    payment.getStudent().getEmail(),
                    payment.getStudent().getName(),
                    payment.getAmount(),
                    payment.getPaymentId().toString()
            );
        }

        return mapToResponse(payment);
    }

    public Double getTotalCompletedPayments() {
        return paymentRepository.sumCompletedPayments();
    }

    public Long countPendingPayments() {
        return paymentRepository.countPendingPayments();
    }

    private PaymentResponse mapToResponse(Payment payment) {
        return new PaymentResponse(
                payment.getPaymentId(),
                payment.getStudent().getStudentId(),
                payment.getStudent().getName(),
                payment.getAmount(),
                payment.getPaymentDate(),
                payment.getStatus().name()
        );
    }
}