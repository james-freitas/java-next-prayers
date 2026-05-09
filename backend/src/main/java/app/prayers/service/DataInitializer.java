package app.prayers.service;

import app.prayers.model.*;
import app.prayers.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
@Profile("seed")
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository   userRepository;
    private final PersonRepository personRepository;
    private final ReasonRepository reasonRepository;
    private final PasswordEncoder  passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        log.info("🌱 Seeding database...");

        // ── User ──────────────────────────────────────────────────────────────
        var user = userRepository.findByEmail("demo@prayers.app").orElseGet(() ->
                userRepository.save(User.builder()
                        .name("Demo User")
                        .email("demo@prayers.app")
                        .password(passwordEncoder.encode("password123"))
                        .build())
        );
        log.info("  ✅ User: demo@prayers.app (id={})", user.getId());

        // ── Person ────────────────────────────────────────────────────────────
        var existing = personRepository.findAllByUserIdWithReasons(user.getId());

        PersonToPrayerTo person;
        boolean isNew = existing.isEmpty();

        if (isNew) {
            person = personRepository.save(PersonToPrayerTo.builder()
                    .user(user)
                    .name("Maria Silva")
                    .description("Amiga de longa data passando por dificuldades")
                    .avatarColor("#f59e0b")
                    .build());
        } else {
            person = existing.get(0);
        }
        log.info("  ✅ Person: Maria Silva (id={})", person.getId());

        // ── Reasons — only seed if person was just created ────────────────────
        // Avoid checking getReasons() on a newly persisted entity (Hibernate
        // does not initialize the @OneToMany collection until after a flush/reload)
        long reasonCount = reasonRepository.countByPersonId(person.getId());

        if (reasonCount == 0) {
            List.of(
                    new String[]{"Saúde", "Recuperação da cirurgia"},
                    new String[]{"Família", "Reconciliação com os filhos"}
            ).forEach(r -> {
                reasonRepository.save(ReasonsToPray.builder()
                        .person(person)
                        .title(r[0])
                        .description(r[1])
                        .build());
                log.info("  ✅ Reason: {}", r[0]);
            });
        }

        log.info("\n✅ Seed complete!");
        log.info("   Login: demo@prayers.app / password123");
    }
}
