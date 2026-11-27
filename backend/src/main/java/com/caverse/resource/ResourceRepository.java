package com.caverse.resource;

import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class ResourceRepository {
    private final JdbcTemplate jdbc;

    public ResourceRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<ResourceRecord> findAll(String resource) {
        return jdbc.query("select resource, public_id, cast(payload as char) payload from resource_records " +
                        "where resource = ? order by id desc",
                (rs, row) -> new ResourceRecord(rs.getString("resource"), rs.getString("public_id"),
                        rs.getString("payload")), resource);
    }

    public Optional<ResourceRecord> find(String resource, String id) {
        return jdbc.query("select resource, public_id, cast(payload as char) payload from resource_records " +
                        "where resource = ? and public_id = ?",
                (rs, row) -> new ResourceRecord(rs.getString("resource"), rs.getString("public_id"),
                        rs.getString("payload")), resource, id).stream().findFirst();
    }

    public ResourceRecord insert(String resource, String id, String payload) {
        jdbc.update("insert into resource_records (resource, public_id, payload) values (?, ?, cast(? as json))",
                resource, id, payload);
        return find(resource, id).orElseThrow();
    }

    public Optional<ResourceRecord> update(String resource, String id, String payload) {
        int count = jdbc.update("update resource_records set payload = cast(? as json) " +
                "where resource = ? and public_id = ?", payload, resource, id);
        return count == 0 ? Optional.empty() : find(resource, id);
    }

    public boolean delete(String resource, String id) {
        return jdbc.update("delete from resource_records where resource = ? and public_id = ?", resource, id) > 0;
    }

    public long nextSequence(String resource) {
        jdbc.update("insert into resource_sequences (resource, next_value) values (?, last_insert_id(1)) " +
                "on duplicate key update next_value = last_insert_id(next_value + 1)", resource);
        Long next = jdbc.queryForObject("select last_insert_id()", Long.class);
        return next == null ? 1 : next;
    }
}
