package com.campusflow.registration.controller;

import com.campusflow.registration.dto.ApiMessage;
import com.campusflow.registration.dto.ApplicationRequest;
import com.campusflow.registration.dto.ApplicationResponse;
import com.campusflow.registration.dto.StatusUpdateRequest;
import com.campusflow.registration.service.ApplicationService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @PostMapping
    public ApplicationResponse create(@Valid @RequestBody ApplicationRequest request, Authentication authentication) {
        return applicationService.create(request, authentication);
    }

    @GetMapping
    public List<ApplicationResponse> list(Authentication authentication) {
        return applicationService.list(authentication);
    }

    @PatchMapping("/{id}/status")
    public ApplicationResponse updateStatus(@PathVariable Long id,
                                            @Valid @RequestBody StatusUpdateRequest request,
                                            Authentication authentication) {
        return applicationService.updateStatus(id, request.getStatus(), authentication);
    }

    @DeleteMapping("/{id}")
    public ApiMessage delete(@PathVariable Long id, Authentication authentication) {
        applicationService.delete(id, authentication);
        return new ApiMessage("Application deleted successfully");
    }
}

