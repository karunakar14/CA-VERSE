package com.caverse.resource;

import com.fasterxml.jackson.databind.JsonNode;
import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpMethod;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ResourceController {
    private final ResourceService service;
    private final com.caverse.security.RoleAuthorizationService authorization;

    public ResourceController(ResourceService service, com.caverse.security.RoleAuthorizationService authorization) {
        this.service = service;
        this.authorization = authorization;
    }

    @GetMapping("/{resource}")
    public List<JsonNode> list(@PathVariable String resource, Authentication authentication) {
        authorization.require(resource, HttpMethod.GET, authentication);
        List<JsonNode> rows = service.list(resource);
        return authorization.isClientPortal(authentication)
                ? rows.stream().filter(row -> authorization.ownsClientRecord(row, authentication)).toList()
                : rows;
    }

    @GetMapping("/users/assignees")
    public List<com.caverse.auth.AuthAccountService.AssigneeOption> assignableUsers(Authentication authentication) {
        authorization.require("clients", HttpMethod.GET, authentication);
        if (authorization.isClientPortal(authentication)) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.FORBIDDEN, "Client portal users cannot view staff assignees");
        }
        return service.assignableUsers();
    }

    @GetMapping("/{resource}/{id}")
    public JsonNode get(@PathVariable String resource, @PathVariable String id, Authentication authentication) {
        authorization.require(resource, HttpMethod.GET, authentication);
        JsonNode row = service.get(resource, id);
        if (authorization.isClientPortal(authentication) && !authorization.ownsClientRecord(row, authentication)) {
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "Record not found");
        }
        return row;
    }

    @PostMapping("/{resource}")
    public ResponseEntity<JsonNode> create(@PathVariable String resource, @RequestBody JsonNode input, Authentication authentication) {
        authorization.require(resource, HttpMethod.POST, authentication);
        JsonNode created = service.create(resource, input);
        return ResponseEntity.created(URI.create("/api/" + resource + "/" + created.get("id").asText()))
                .body(created);
    }

    @PutMapping("/{resource}/{id}")
    public JsonNode update(@PathVariable String resource, @PathVariable String id, @RequestBody JsonNode input, Authentication authentication) {
        authorization.require(resource, HttpMethod.PUT, authentication);
        return service.update(resource, id, input);
    }

    @DeleteMapping("/{resource}/{id}")
    public ResponseEntity<Void> delete(@PathVariable String resource, @PathVariable String id, Authentication authentication) {
        authorization.require(resource, HttpMethod.DELETE, authentication);
        service.delete(resource, id);
        return ResponseEntity.noContent().build();
    }
}
