package app.prayers.service;

import app.prayers.dto.*;
import app.prayers.exception.ApiException;
import app.prayers.model.*;
import app.prayers.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PersonService {

    private final PersonRepository personRepository;
    private final ReasonRepository reasonRepository;
    private final UserRepository   userRepository;

    public List<PersonResponse> listPersons(UUID userId) {
        return personRepository.findAllByUserIdWithReasons(userId).stream()
                .map(p -> toResponse(p, personRepository.countPrayersByPersonId(p.getId())))
                .collect(Collectors.toList());
    }

    @Transactional
    public PersonResponse createPerson(UUID userId, CreatePersonRequest req) {
        // Re-fetch the user as a managed entity within this transaction
        // to avoid "detached entity passed to persist" error
        var user = userRepository.getReferenceById(userId);

        var person = PersonToPrayerTo.builder()
                .user(user)
                .name(req.getName())
                .description(req.getDescription())
                .avatarColor(req.getAvatarColor() != null ? req.getAvatarColor() : "#6366f1")
                .build();

        person = personRepository.save(person);

        // Build response manually — do NOT call person.getReasons() on a
        // freshly persisted entity because Hibernate hasn't loaded the
        // collection yet and it will be null
        return new PersonResponse(
                person.getId(),
                person.getName(),
                person.getDescription(),
                person.getAvatarColor(),
                Collections.emptyList(),
                0L,
                person.getCreatedAt()
        );
    }

    @Transactional
    public void deletePerson(UUID personId, UUID userId) {
        var person = personRepository.findByIdAndUserId(personId, userId)
                .orElseThrow(() -> ApiException.notFound("Person not found"));
        personRepository.delete(person);
    }

    @Transactional
    public ReasonResponse createReason(CreateReasonRequest req, UUID userId) {
        var person = personRepository.findByIdAndUserId(req.getPersonId(), userId)
                .orElseThrow(() -> ApiException.notFound("Person not found"));

        var reason = ReasonsToPray.builder()
                .person(person)
                .title(req.getTitle())
                .description(req.getDescription())
                .build();

        reason = reasonRepository.save(reason);
        return new ReasonResponse(
                reason.getId(),
                reason.getTitle(),
                reason.getDescription(),
                reason.isActive(),
                reason.getCreatedAt()
        );
    }

    private PersonResponse toResponse(PersonToPrayerTo p, long prayerCount) {
        // getReasons() is safe here because findAllByUserIdWithReasons uses
        // JOIN FETCH — the collection is guaranteed to be initialized
        List<ReasonResponse> reasons = Optional.ofNullable(p.getReasons())
                .orElse(Collections.emptyList())
                .stream()
                .filter(ReasonsToPray::isActive)
                .map(r -> new ReasonResponse(
                        r.getId(), r.getTitle(),
                        r.getDescription(), r.isActive(), r.getCreatedAt()))
                .collect(Collectors.toList());

        return new PersonResponse(
                p.getId(), p.getName(), p.getDescription(),
                p.getAvatarColor(), reasons, prayerCount, p.getCreatedAt()
        );
    }
}
