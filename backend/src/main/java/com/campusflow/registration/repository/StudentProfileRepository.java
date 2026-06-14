package com.campusflow.registration.repository;

import com.campusflow.registration.model.StudentProfile;
import com.campusflow.registration.model.User;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentProfileRepository extends JpaRepository<StudentProfile, Long> {
    Optional<StudentProfile> findByUser(User user);
}

