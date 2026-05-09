package app.prayers.repository;

import app.prayers.model.PersonToPrayerTo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PersonRepository extends JpaRepository<PersonToPrayerTo, UUID> {

    @Query("SELECT p FROM PersonToPrayerTo p LEFT JOIN FETCH p.reasons r " +
           "WHERE p.user.id = :userId AND (r IS NULL OR r.isActive = true) " +
           "ORDER BY p.createdAt DESC")
    List<PersonToPrayerTo> findAllByUserIdWithReasons(@Param("userId") UUID userId);

    Optional<PersonToPrayerTo> findByIdAndUserId(UUID id, UUID userId);

    @Query("SELECT COUNT(pr) FROM Prayer pr WHERE pr.person.id = :personId")
    long countPrayersByPersonId(@Param("personId") UUID personId);
}
