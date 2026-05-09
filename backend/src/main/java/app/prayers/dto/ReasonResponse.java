package app.prayers.dto;

import lombok.*;
import java.time.Instant;
import java.util.UUID;

@Data @AllArgsConstructor
public class ReasonResponse {
    private UUID    id;
    private String  title;
    private String  description;
    private boolean active;
    private Instant createdAt;
}
