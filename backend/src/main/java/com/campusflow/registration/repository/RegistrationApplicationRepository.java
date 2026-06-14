package com.campusflow.registration.repository;

import com.campusflow.registration.model.RegistrationApplication;
import com.campusflow.registration.model.User;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RegistrationApplicationRepository extends JpaRepository<RegistrationApplication, Long> {
    @EntityGraph(attributePaths = "user")
    List<RegistrationApplication> findByUserOrderBySubmittedAtDesc(User user);

    @EntityGraph(attributePaths = "user")
    List<RegistrationApplication> findAllByOrderBySubmittedAtDesc();

    @Override
    @EntityGraph(attributePaths = "user")
    Optional<RegistrationApplication> findById(Long id);

    boolean existsByUserAndCourseNameAndDepartmentNameAndEnrollmentYear(
        User user,
        String courseName,
        String departmentName,
        Integer enrollmentYear
    );
}
