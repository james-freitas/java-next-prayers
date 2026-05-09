package app.prayers.repository;

import app.prayers.model.Prayer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface PrayerRepository extends JpaRepository<Prayer, UUID> {

    @Query("SELECT p FROM Prayer p " +
           "JOIN FETCH p.person pe " +
           "LEFT JOIN FETCH p.reason r " +
           "WHERE p.user.id = :userId " +
           "ORDER BY p.prayedAt DESC")
    List<Prayer> findTop200ByUserIdOrderByPrayedAtDesc(@Param("userId") UUID userId);
}
