package com.caverse.client;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ClientRepository extends JpaRepository<ClientEntity, Long> {
    @EntityGraph(attributePaths = {"documents", "services"})
    @Query("select distinct c from ClientEntity c where " +
            "(:status is null or c.status = :status) and " +
            "(:query is null or lower(c.name) like lower(concat('%', :query, '%')) " +
            "or lower(coalesce(c.firmName, '')) like lower(concat('%', :query, '%')) " +
            "or lower(c.pan) like lower(concat('%', :query, '%')) " +
            "or lower(c.gstin) like lower(concat('%', :query, '%'))) " +
            "order by c.id desc")
    List<ClientEntity> findAllFiltered(@Param("query") String query, @Param("status") ClientStatus status);

    @EntityGraph(attributePaths = {"documents", "services"})
    @Query("select c from ClientEntity c where c.id = :id")
    java.util.Optional<ClientEntity> findDetailedById(@Param("id") Long id);
}
