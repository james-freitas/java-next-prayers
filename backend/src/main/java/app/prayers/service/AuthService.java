package app.prayers.service;

import app.prayers.dto.*;
import app.prayers.exception.ApiException;
import app.prayers.model.User;
import app.prayers.repository.UserRepository;
import app.prayers.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse signup(SignupRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw ApiException.conflict("Email already registered");
        }

        var user = User.builder()
                .name(req.getName())
                .email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .build();

        user = userRepository.save(user);
        String token = jwtService.generateToken(
                user.getId().toString(), user.getEmail(), user.getName());

        return new AuthResponse(token, toUserDto(user));
    }

    public AuthResponse login(LoginRequest req) {
        var user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> ApiException.badRequest("Invalid credentials"));

        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw ApiException.badRequest("Invalid credentials");
        }

        String token = jwtService.generateToken(
                user.getId().toString(), user.getEmail(), user.getName());

        return new AuthResponse(token, toUserDto(user));
    }

    private AuthResponse.UserDto toUserDto(User u) {
        return new AuthResponse.UserDto(u.getId(), u.getName(), u.getEmail(), u.getCreatedAt());
    }
}
