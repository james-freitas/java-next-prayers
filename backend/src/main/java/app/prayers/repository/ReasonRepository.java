package app.prayers.repository;

import app.prayers.model.ReasonsToPray;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface ReasonRepository extends JpaRepository<ReasonsToPray, UUID> {
    long countByPersonId(UUID personId);
}
