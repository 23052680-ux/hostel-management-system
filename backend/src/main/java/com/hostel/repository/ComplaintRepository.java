package com.hostel.repository;

import com.hostel.entity.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    List<Complaint> findByStudentStudentId(Long studentId);
    List<Complaint> findByStatus(Complaint.ComplaintStatus status);

    @Query("SELECT COUNT(c) FROM Complaint c WHERE c.status = 'PENDING'")
    Long countPendingComplaints();

    @Query("SELECT COUNT(c) FROM Complaint c WHERE c.status = 'RESOLVED'")
    Long countResolvedComplaints();
}