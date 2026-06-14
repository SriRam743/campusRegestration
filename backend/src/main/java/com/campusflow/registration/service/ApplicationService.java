package com.campusflow.registration.service;

import com.campusflow.registration.dto.ApplicationRequest;
import com.campusflow.registration.dto.ApplicationResponse;
import com.campusflow.registration.model.ApplicationStatus;
import com.campusflow.registration.model.RegistrationApplication;
import com.campusflow.registration.model.StudentProfile;
import com.campusflow.registration.model.User;
import com.campusflow.registration.repository.RegistrationApplicationRepository;
import com.campusflow.registration.repository.StudentProfileRepository;
import com.campusflow.registration.repository.UserRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.CONFLICT;
import static org.springframework.http.HttpStatus.FORBIDDEN;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class ApplicationService {

    private final RegistrationApplicationRepository applicationRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final UserRepository userRepository;

    public ApplicationService(RegistrationApplicationRepository applicationRepository,
                              StudentProfileRepository studentProfileRepository,
                              UserRepository userRepository) {
        this.applicationRepository = applicationRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ApplicationResponse create(ApplicationRequest request, Authentication authentication) {
        User user = findCurrentUser(authentication);
        if (isAdmin(authentication)) {
            throw new ResponseStatusException(FORBIDDEN, "Admin users cannot submit student applications");
        }

        String courseName = normalizeText(request.getCourseName());
        String departmentName = normalizeText(request.getDepartmentName());
        Integer enrollmentYear = request.getEnrollmentYear();

        validateUniqueApplication(user, courseName, departmentName, enrollmentYear);

        StudentProfile profile = studentProfileRepository.findByUser(user).orElseGet(StudentProfile::new);
        profile.setUser(user);
        profile.setPhone(normalizeText(request.getPhone()));
        profile.setDateOfBirth(parseDateOfBirth(request.getDateOfBirth()));
        profile.setGender(normalizeText(request.getGender()));
        profile.setAddressLine(normalizeText(request.getAddressLine()));
        profile.setCity(normalizeText(request.getCity()));
        profile.setState(normalizeText(request.getState()));
        profile.setPostalCode(normalizeText(request.getPostalCode()));
        profile.setGuardianName(normalizeText(request.getGuardianName()));
        studentProfileRepository.save(profile);

        RegistrationApplication application = new RegistrationApplication();
        application.setUser(user);
        application.setCourseName(courseName);
        application.setDepartmentName(departmentName);
        application.setSemester(request.getSemester());
        application.setEnrollmentYear(enrollmentYear);
        application.setPreviousQualification(normalizeText(request.getPreviousQualification()));
        application.setStatementOfPurpose(normalizeText(request.getStatementOfPurpose()));
        application.setStatus(ApplicationStatus.PENDING);

        try {
            return map(applicationRepository.saveAndFlush(application));
        } catch (DataIntegrityViolationException ex) {
            throw duplicateApplicationException();
        }
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> list(Authentication authentication) {
        User user = findCurrentUser(authentication);
        boolean isAdmin = isAdmin(authentication);

        List<RegistrationApplication> applications = isAdmin
            ? applicationRepository.findAllByOrderBySubmittedAtDesc()
            : applicationRepository.findByUserOrderBySubmittedAtDesc(user);

        return applications.stream().map(this::map).toList();
    }

    @Transactional
    public ApplicationResponse updateStatus(Long id, String status, Authentication authentication) {
        boolean isAdmin = isAdmin(authentication);
        if (!isAdmin) {
            throw new ResponseStatusException(FORBIDDEN, "Only admin can update status");
        }

        RegistrationApplication application = applicationRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Application not found"));

        application.setStatus(parseStatus(status));
        application.setReviewedAt(LocalDateTime.now());
        return map(applicationRepository.save(application));
    }

    @Transactional
    public void delete(Long id, Authentication authentication) {
        User user = findCurrentUser(authentication);
        RegistrationApplication application = applicationRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Application not found"));

        boolean isAdmin = isAdmin(authentication);
        if (!isAdmin && !application.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(FORBIDDEN, "You cannot delete another user's application");
        }

        applicationRepository.delete(application);
    }

    private User findCurrentUser(Authentication authentication) {
        return userRepository.findByEmailIgnoreCase(authentication.getName())
            .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Authenticated user not found"));
    }

    private void validateUniqueApplication(User user, String courseName, String departmentName, Integer enrollmentYear) {
        boolean exists = applicationRepository.existsByUserAndCourseNameAndDepartmentNameAndEnrollmentYear(
            user,
            courseName,
            departmentName,
            enrollmentYear
        );

        if (exists) {
            throw duplicateApplicationException();
        }
    }

    private ResponseStatusException duplicateApplicationException() {
        return new ResponseStatusException(
            CONFLICT,
            "A registration application already exists for this course, department, and enrollment year"
        );
    }

    private String normalizeText(String value) {
        return value == null ? null : value.trim().replaceAll("\\s+", " ");
    }

    private LocalDate parseDateOfBirth(String dateOfBirth) {
        try {
            return LocalDate.parse(dateOfBirth);
        } catch (DateTimeParseException ex) {
            throw new ResponseStatusException(BAD_REQUEST, "Date of birth must use YYYY-MM-DD format");
        }
    }

    private ApplicationStatus parseStatus(String status) {
        try {
            return ApplicationStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(BAD_REQUEST, "Status must be PENDING, APPROVED, or REJECTED");
        }
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
            .anyMatch(authority -> authority.getAuthority().equals("ROLE_ADMIN"));
    }

    private ApplicationResponse map(RegistrationApplication application) {
        ApplicationResponse response = new ApplicationResponse();
        response.setId(application.getId());
        response.setFullName(application.getUser().getFullName());
        response.setEmail(application.getUser().getEmail());
        response.setCourseName(application.getCourseName());
        response.setDepartmentName(application.getDepartmentName());
        response.setSemester(application.getSemester());
        response.setEnrollmentYear(application.getEnrollmentYear());
        response.setStatus(application.getStatus().name());
        response.setSubmittedAt(application.getSubmittedAt());
        return response;
    }
}
