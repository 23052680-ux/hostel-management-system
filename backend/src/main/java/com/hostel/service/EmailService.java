package com.hostel.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendWelcomeEmail(String to, String name) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Welcome to Hostel Management System");
        message.setText("Dear " + name + ",\n\nWelcome to our Hostel Management System! Your account has been created successfully.\n\nBest regards,\nHostel Management Team");
        mailSender.send(message);
    }

    public void sendRoomAllocationEmail(String to, String name, String roomNumber) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Room Allocation Confirmation");
        message.setText("Dear " + name + ",\n\nWe are pleased to inform you that you have been allocated Room " + roomNumber + ".\n\nPlease contact the hostel office if you have any questions.\n\nBest regards,\nHostel Management Team");
        mailSender.send(message);
    }

    public void sendPaymentConfirmationEmail(String to, String name, Double amount, String paymentId) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Payment Confirmation");
        message.setText("Dear " + name + ",\n\nYour payment of $" + amount + " has been received successfully.\nPayment Reference: " + paymentId + "\n\nBest regards,\nHostel Management Team");
        mailSender.send(message);
    }

    public void sendComplaintStatusUpdateEmail(String to, String name, String complaintId, String status) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Complaint Status Update");
        message.setText("Dear " + name + ",\n\nYour complaint (ID: " + complaintId + ") status has been updated to: " + status + ".\n\nBest regards,\nHostel Management Team");
        mailSender.send(message);
    }
}