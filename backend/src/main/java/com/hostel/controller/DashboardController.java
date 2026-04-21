package com.hostel.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final com.hostel.service.StudentService studentService;
    private final com.hostel.service.RoomService roomService;
    private final com.hostel.service.PaymentService paymentService;
    private final com.hostel.service.ComplaintService complaintService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();

        stats.put("totalStudents", studentService.countTotalStudents());
        stats.put("studentsWithRoom", studentService.countStudentsWithRoom());
        stats.put("totalRooms", roomService.countTotalRooms());
        stats.put("availableRooms", roomService.countAvailableRooms());
        stats.put("totalRevenue", paymentService.getTotalCompletedPayments());
        stats.put("pendingPayments", paymentService.countPendingPayments());
        stats.put("pendingComplaints", complaintService.countPendingComplaints());
        stats.put("resolvedComplaints", complaintService.countResolvedComplaints());

        return ResponseEntity.ok(stats);
    }
}