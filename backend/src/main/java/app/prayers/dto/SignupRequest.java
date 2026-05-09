package app.prayers.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class SignupRequest {
    @NotBlank
    @Size(min = 2, message = "Name must be at least 2 characters")
    private String name;

    @NotBlank
    @Email(message = "Invalid email address")
    private String email;

    @NotBlank
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;
}
