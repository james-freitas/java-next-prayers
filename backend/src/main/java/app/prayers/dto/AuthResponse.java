package app.prayers.dto;

import lombok.*;
import java.time.Instant;
import java.util.UUID;

@Data @AllArgsConstructor
public class AuthResponse {
    private String  token;
    private UserDto user;

    @Data @AllArgsConstructor
    public static class UserDto {
        private UUID    id;
        private String  name;
        private String  email;
        private Instant createdAt;
    }
}
