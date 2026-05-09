package app.prayers.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.UUID;

@Data
public class CreatePrayerRequest {
    @JsonProperty("person_id")
    @NotNull
    private UUID personId;

    @JsonProperty("reason_id")
    private UUID reasonId;

    private String notes;
}
