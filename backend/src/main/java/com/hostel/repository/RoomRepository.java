package com.hostel.repository;

import com.hostel.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {
    Optional<Room> findByRoomNumber(String roomNumber);
    List<Room> findByAvailability(Boolean availability);
    List<Room> findByRoomType(String roomType);

    @Query("SELECT r FROM Room r WHERE r.availability = true")
    List<Room> findAvailableRooms();

    @Query("SELECT COUNT(r) FROM Room r")
    Long countTotalRooms();

    @Query("SELECT COUNT(r) FROM Room r WHERE r.availability = true")
    Long countAvailableRooms();
}