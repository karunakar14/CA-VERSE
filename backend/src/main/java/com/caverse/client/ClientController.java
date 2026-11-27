package com.caverse.client;

import jakarta.validation.Valid;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/clients")
public class ClientController {
    private final ClientService service;
    private final com.caverse.security.RoleAuthorizationService authorization;

    public ClientController(ClientService service, com.caverse.security.RoleAuthorizationService authorization) {
        this.service = service;
        this.authorization = authorization;
    }

    @GetMapping
    public List<ClientResponse> list(@RequestParam(required = false) String q,
                                     @RequestParam(required = false) String status, Authentication authentication) {
        authorization.require("clients", HttpMethod.GET, authentication);
        List<ClientResponse> clients = service.list(q, status);
        if (authorization.isClientPortal(authentication)) {
            String clientId = authorization.clientId(authentication);
            return clients.stream().filter(client -> client.id().equals(clientId)).toList();
        }
        return clients;
    }

    @GetMapping("/{id}")
    public ClientResponse get(@PathVariable String id, Authentication authentication) {
        authorization.require("clients", HttpMethod.GET, authentication);
        ClientResponse client = service.get(id);
        if (authorization.isClientPortal(authentication) && !client.id().equals(authorization.clientId(authentication))) {
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "Client not found");
        }
        return client;
    }

    @PostMapping
    public ResponseEntity<ClientResponse> create(@Valid @RequestBody ClientRequest request, Authentication authentication) {
        authorization.require("clients", HttpMethod.POST, authentication);
        ClientResponse created = service.create(request);
        return ResponseEntity.created(URI.create("/api/clients/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    public ClientResponse update(@PathVariable String id, @Valid @RequestBody ClientRequest request, Authentication authentication) {
        authorization.require("clients", HttpMethod.PUT, authentication);
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id, Authentication authentication) {
        authorization.require("clients", HttpMethod.DELETE, authentication);
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
