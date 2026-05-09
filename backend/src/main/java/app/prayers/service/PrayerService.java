package app.prayers.service;

import app.prayers.dto.*;
import app.prayers.exception.ApiException;
import app.prayers.model.*;
import app.prayers.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PrayerService {

    private final PrayerRepository  prayerRepository;
    private final PersonRepository  personRepository;
    private final ReasonRepository  reasonRepository;
    private final UserRepository    userRepository;

    public List<PrayerResponse> listPrayers(UUID userId) {
        return prayerRepository.findTop200ByUserIdOrderByPrayedAtDesc(userId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public PrayerResponse createPrayer(CreatePrayerRequest req, UUID userId) {
        // Re-fetch as managed references within this transaction
        var user   = userRepository.getReferenceById(userId);
        var person = personRepository.findByIdAndUserId(req.getPersonId(), userId)
                .orElseThrow(() -> ApiException.notFound("Person not found"));

        ReasonsToPray reason = null;
        if (req.getReasonId() != null) {
            reason = reasonRepository.findById(req.getReasonId())
                    .orElseThrow(() -> ApiException.notFound("Reason not found"));
        }

        var prayer = Prayer.builder()
                .user(user)
                .person(person)
                .reason(reason)
                .notes(req.getNotes())
                .build();

        prayer = prayerRepository.save(prayer);
        return toResponse(prayer);
    }

    private PrayerResponse toResponse(Prayer p) {
        var personSummary = new PrayerResponse.PersonSummary(
                p.getPerson().getId(),
                p.getPerson().getName(),
                p.getPerson().getAvatarColor());

        PrayerResponse.ReasonSummary reasonSummary = null;
        if (p.getReason() != null) {
            reasonSummary = new PrayerResponse.ReasonSummary(
                    p.getReason().getId(), p.getReason().getTitle());
        }

        return new PrayerResponse(
                p.getId(), personSummary, reasonSummary,
                p.getNotes(), p.getPrayedAt());
    }
}
