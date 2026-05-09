package app.prayers.controller;

import app.prayers.dto.*;
import app.prayers.model.User;
import app.prayers.service.PersonService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/persons")
@RequiredArgsConstructor
public class PersonController {

    private final PersonService personService;

    @GetMapping
    public List<PersonResponse> list(@AuthenticationPrincipal User user) {
        return personService.listPersons(user.getId());
    }

    @PostMapping
    public ResponseEntity<PersonResponse> create(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody CreatePersonRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(personService.createPerson(user.getId(), req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal User user,
            @PathVariable UUID id) {
        personService.deletePerson(id, user.getId());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/reasons")
    public ResponseEntity<ReasonResponse> createReason(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody CreateReasonRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(personService.createReason(req, user.getId()));
    }
}
