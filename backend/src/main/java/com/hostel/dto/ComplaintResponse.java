package com.hostel.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ComplaintResponse {
    private Long complaintId;
    private Long studentId;
    private String studentName;
    private String description;
    private LocalDate submittedDate;
    private String status;
}