package com.hostel.repository;

import com.hostel.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByEmail(String email);
    List<Student> findByNameContainingIgnoreCase(String name);

    @Query("SELECT s FROM Student s WHERE s.room.roomId = :roomId")
    List<Student> findByRoomId(@Param("roomId") Long roomId);

    @Query("SELECT COUNT(s) FROM Student s")
    Long countTotalStudents();

    @Query("SELECT COUNT(s) FROM Student s WHERE s.room IS NOT NULL")
    Long countStudentsWithRoom();
}