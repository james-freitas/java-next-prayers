package app.prayers.dto;

import lombok.*;
import java.time.Instant;
import java.util.UUID;

@Data @AllArgsConstructor
public class PrayerResponse {
    private UUID          id;
    private PersonSummary person;
    private ReasonSummary reason;
    private String        notes;
    private Instant       prayedAt;

    @Data @AllArgsConstructor
    public static class PersonSummary {
        private UUID   id;
        private String name;
        private String avatarColor;
    }

    @Data @AllArgsConstructor
    public static class ReasonSummary {
        private UUID   id;
        private String title;
    }
}
