package app.prayers.controller;

import app.prayers.dto.*;
import app.prayers.model.User;
import app.prayers.service.PrayerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/prayers")
@RequiredArgsConstructor
public class PrayerController {

    private final PrayerService prayerService;

    @GetMapping
    public List<PrayerResponse> list(@AuthenticationPrincipal User user) {
        return prayerService.listPrayers(user.getId());
    }

    @PostMapping
    public ResponseEntity<PrayerResponse> create(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody CreatePrayerRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(prayerService.createPrayer(req, user.getId()));
    }
}
