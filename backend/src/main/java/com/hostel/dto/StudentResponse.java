package com.hostel.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentResponse {
    private Long studentId;
    private String name;
    private String email;
    private String phone;
    private String address;
    private String course;
    private LocalDate joiningDate;
    private RoomResponse room;
}