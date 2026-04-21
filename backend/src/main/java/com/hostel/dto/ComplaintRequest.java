package com.hostel.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ComplaintRequest {

    @NotNull(message = "Student ID is required")
    private Long studentId;

    @NotBlank(message = "Description is required")
    private String description;

    private String status;
}