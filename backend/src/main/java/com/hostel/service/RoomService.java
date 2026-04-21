package com.hostel.service;

import com.hostel.dto.RoomRequest;
import com.hostel.dto.RoomResponse;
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
public class RoomService {

    private final RoomRepository roomRepository;
    private final StudentRepository studentRepository;
    private final EmailService emailService;

    @Transactional
    public RoomResponse createRoom(RoomRequest request) {
        if (roomRepository.findByRoomNumber(request.getRoomNumber()).isPresent()) {
            throw new ResourceNotFoundException("Room number already exists");
        }

        Room room = new Room();
        room.setRoomNumber(request.getRoomNumber());
        room.setRoomType(request.getRoomType());
        room.setCapacity(request.getCapacity());
        room.setAvailability(request.getAvailability() != null ? request.getAvailability() : true);

        room = roomRepository.save(room);
        return mapToResponse(room);
    }

    public List<RoomResponse> getAllRooms() {
        return roomRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public RoomResponse getRoomById(Long id) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found"));
        return mapToResponse(room);
    }

    public List<RoomResponse> getAvailableRooms() {
        return roomRepository.findAvailableRooms().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<RoomResponse> getRoomsByType(String roomType) {
        return roomRepository.findByRoomType(roomType).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public RoomResponse updateRoom(Long id, RoomRequest request) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found"));

        room.setRoomNumber(request.getRoomNumber());
        room.setRoomType(request.getRoomType());
        room.setCapacity(request.getCapacity());
        room.setAvailability(request.getAvailability());

        room = roomRepository.save(room);
        return mapToResponse(room);
    }

    @Transactional
    public void deleteRoom(Long id) {
        if (!roomRepository.existsById(id)) {
            throw new ResourceNotFoundException("Room not found");
        }
        Room room = roomRepository.findById(id).get();
        if (room.getStudents() != null && !room.getStudents().isEmpty()) {
            for (Student student : room.getStudents()) {
                student.setRoom(null);
                studentRepository.save(student);
            }
        }
        roomRepository.deleteById(id);
    }

    @Transactional
    public RoomResponse assignRoomToStudent(Long roomId, Long studentId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found"));

        if (!room.getAvailability()) {
            throw new ResourceNotFoundException("Room is not available");
        }

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        student.setRoom(room);

        int occupiedSeats = room.getStudents() != null ? room.getStudents().size() : 0;
        if (occupiedSeats >= room.getCapacity()) {
            room.setAvailability(false);
        }

        roomRepository.save(room);
        studentRepository.save(student);

        emailService.sendRoomAllocationEmail(
                student.getEmail(),
                student.getName(),
                room.getRoomNumber()
        );

        return mapToResponse(room);
    }

    public Long countTotalRooms() {
        return roomRepository.countTotalRooms();
    }

    public Long countAvailableRooms() {
        return roomRepository.countAvailableRooms();
    }

    private RoomResponse mapToResponse(Room room) {
        int occupiedSeats = room.getStudents() != null ? room.getStudents().size() : 0;
        return new RoomResponse(
                room.getRoomId(),
                room.getRoomNumber(),
                room.getRoomType(),
                room.getCapacity(),
                room.getAvailability(),
                occupiedSeats
        );
    }
}