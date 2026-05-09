package app.prayers.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CreatePersonRequest {
    @NotBlank
    @Size(min = 2, message = "Name must be at least 2 characters")
    private String name;

    private String description;

    @JsonProperty("avatar_color")
    private String avatarColor;
}
