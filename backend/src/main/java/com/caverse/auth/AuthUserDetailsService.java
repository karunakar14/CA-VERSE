package com.caverse.auth;

import java.util.Locale;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class AuthUserDetailsService implements UserDetailsService {
    private final JdbcTemplate jdbc;
    public AuthUserDetailsService(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    @Override public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        return jdbc.query("select email, password_hash, app_role, status from auth_users where lower(email)=lower(?)",
                rs -> {
                    if (!rs.next()) throw new UsernameNotFoundException("Invalid email or password");
                    String role = "ROLE_" + rs.getString("app_role").toUpperCase(Locale.ROOT).replace(' ', '_');
                    return User.withUsername(rs.getString("email")).password(rs.getString("password_hash"))
                            .authorities(role).disabled(!"Active".equalsIgnoreCase(rs.getString("status"))).build();
                }, email);
    }
}
