package com.smartcity.grievance.util;

import com.smartcity.grievance.entity.User;
import com.smartcity.grievance.exception.ResourceNotFoundException;
import com.smartcity.grievance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class SecurityUtil {

    private final UserRepository userRepository;

    /**
     * Returns the currently authenticated User entity, resolved from the
     * email stored in the JWT subject claim (set as the Spring Security principal name).
     */
    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found"));
    }
}
