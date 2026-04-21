package com.hostel.service;

import com.hostel.dto.StudentRequest;
import com.hostel.dto.StudentResponse;
import com.hostel.entity.Room;
import com.hostel.entity.Student;
import com.hostel.exception.ResourceNotFoundException;
import com.hostel.repository.RoomRepository;
import com.hostel.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;
    private final RoomRepository roomRepository;
    private final EmailService emailService;

    @Transactional
    public StudentResponse createStudent(StudentRequest request) {
        Student student = new Student();
        student.setName(request.getName());
        student.setEmail(request.getEmail());
        student.setPhone(request.getPhone());
        student.setAddress(request.getAddress());
        student.setCourse(request.getCourse());
        student.setJoiningDate(request.getJoiningDate());

        if (request.getRoomId() != null) {
            Room room = roomRepository.findById(request.getRoomId())
                    .orElseThrow(() -> new ResourceNotFoundException("Room not found"));
            if (room.getAvailability()) {
                student.setRoom(room);
            }
        }

        student = studentRepository.save(student);
        emailService.sendWelcomeEmail(student.getEmail(), student.getName());

        return mapToResponse(student);
    }

    public List<StudentResponse> getAllStudents() {
        return studentRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public StudentResponse getStudentById(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
        return mapToResponse(student);
    }

    public List<StudentResponse> searchStudents(String name) {
        return studentRepository.findByNameContainingIgnoreCase(name).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public StudentResponse updateStudent(Long id, StudentRequest request) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        student.setName(request.getName());
        student.setEmail(request.getEmail());
        student.setPhone(request.getPhone());
        student.setAddress(request.getAddress());
        student.setCourse(request.getCourse());
        student.setJoiningDate(request.getJoiningDate());

        if (request.getRoomId() != null) {
            Room room = roomRepository.findById(request.getRoomId())
                    .orElseThrow(() -> new ResourceNotFoundException("Room not found"));
            student.setRoom(room);
        }

        student = studentRepository.save(student);
        return mapToResponse(student);
    }

    @Transactional
    public void deleteStudent(Long id) {
        if (!studentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Student not found");
        }
        studentRepository.deleteById(id);
    }

    @Transactional
    public StudentResponse assignRoom(Long studentId, Long roomId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found"));

        if (!room.getAvailability()) {
            throw new ResourceNotFoundException("Room is not available");
        }

        student.setRoom(room);
        student = studentRepository.save(student);

        emailService.sendRoomAllocationEmail(student.getEmail(), student.getName(), room.getRoomNumber());

        return mapToResponse(student);
    }

    public Long countTotalStudents() {
        return studentRepository.countTotalStudents();
    }

    public Long countStudentsWithRoom() {
        return studentRepository.countStudentsWithRoom();
    }

    private StudentResponse mapToResponse(Student student) {
        StudentResponse response = new StudentResponse();
        response.setStudentId(student.getStudentId());
        response.setName(student.getName());
        response.setEmail(student.getEmail());
        response.setPhone(student.getPhone());
        response.setAddress(student.getAddress());
        response.setCourse(student.getCourse());
        response.setJoiningDate(student.getJoiningDate());

        if (student.getRoom() != null) {
            Room room = student.getRoom();
            response.setRoom(new com.hostel.dto.RoomResponse(
                    room.getRoomId(),
                    room.getRoomNumber(),
                    room.getRoomType(),
                    room.getCapacity(),
                    room.getAvailability(),
                    room.getStudents() != null ? room.getStudents().size() : 0
            ));
        }

        return response;
    }
}