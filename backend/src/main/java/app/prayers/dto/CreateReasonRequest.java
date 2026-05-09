package app.prayers.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.UUID;

@Data
public class CreateReasonRequest {
    @JsonProperty("person_id")
    @NotNull
    private UUID personId;

    @NotBlank
    @Size(min = 2, message = "Title must be at least 2 characters")
    private String title;

    private String description;
}
