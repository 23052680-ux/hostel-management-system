package com.hostel.service;

import com.hostel.dto.ComplaintRequest;
import com.hostel.dto.ComplaintResponse;
import com.hostel.entity.Complaint;
import com.hostel.entity.Student;
import com.hostel.exception.ResourceNotFoundException;
import com.hostel.repository.ComplaintRepository;
import com.hostel.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final StudentRepository studentRepository;
    private final EmailService emailService;

    @Transactional
    public ComplaintResponse createComplaint(ComplaintRequest request) {
        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        Complaint complaint = new Complaint();
        complaint.setStudent(student);
        complaint.setDescription(request.getDescription());
        complaint.setSubmittedDate(LocalDate.now());
        complaint.setStatus(Complaint.ComplaintStatus.PENDING);

        complaint = complaintRepository.save(complaint);
        return mapToResponse(complaint);
    }

    public List<ComplaintResponse> getAllComplaints() {
        return complaintRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ComplaintResponse getComplaintById(Long id) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));
        return mapToResponse(complaint);
    }

    public List<ComplaintResponse> getComplaintsByStudent(Long studentId) {
        return complaintRepository.findByStudentStudentId(studentId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<ComplaintResponse> getComplaintsByStatus(String status) {
        return complaintRepository.findByStatus(Complaint.ComplaintStatus.valueOf(status)).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public ComplaintResponse updateComplaintStatus(Long id, String status) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));

        complaint.setStatus(Complaint.ComplaintStatus.valueOf(status));
        complaint = complaintRepository.save(complaint);

        emailService.sendComplaintStatusUpdateEmail(
                complaint.getStudent().getEmail(),
                complaint.getStudent().getName(),
                complaint.getComplaintId().toString(),
                status
        );

        return mapToResponse(complaint);
    }

    @Transactional
    public void deleteComplaint(Long id) {
        if (!complaintRepository.existsById(id)) {
            throw new ResourceNotFoundException("Complaint not found");
        }
        complaintRepository.deleteById(id);
    }

    public Long countPendingComplaints() {
        return complaintRepository.countPendingComplaints();
    }

    public Long countResolvedComplaints() {
        return complaintRepository.countResolvedComplaints();
    }

    private ComplaintResponse mapToResponse(Complaint complaint) {
        return new ComplaintResponse(
                complaint.getComplaintId(),
                complaint.getStudent().getStudentId(),
                complaint.getStudent().getName(),
                complaint.getDescription(),
                complaint.getSubmittedDate(),
                complaint.getStatus().name()
        );
    }
}