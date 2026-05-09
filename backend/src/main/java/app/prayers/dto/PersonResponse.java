package app.prayers.dto;

import lombok.*;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Data @AllArgsConstructor
public class PersonResponse {
    private UUID              id;
    private String            name;
    private String            description;
    private String            avatarColor;
    private List<ReasonResponse> reasons;
    private long              prayerCount;
    private Instant           createdAt;
}
