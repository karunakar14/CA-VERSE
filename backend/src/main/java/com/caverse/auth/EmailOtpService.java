package com.caverse.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.security.NoSuchAlgorithmException;
import java.sql.Timestamp;
import java.time.Duration;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class EmailOtpService {
    private static final Duration OTP_LIFETIME = Duration.ofMinutes(5);
    private static final Duration SEND_COOLDOWN = Duration.ofSeconds(60);
    private static final int MAX_ATTEMPTS = 5;
    private final JdbcTemplate jdbc;
    private final JavaMailSender mailSender;
    private final SecureRandom random = new SecureRandom();
    private final String gmailUsername;
    private final String gmailAppPassword;

    public EmailOtpService(JdbcTemplate jdbc, JavaMailSender mailSender,
                           @Value("${spring.mail.username:}") String gmailUsername,
                           @Value("${spring.mail.password:}") String gmailAppPassword) {
        this.jdbc = jdbc;
        this.mailSender = mailSender;
        this.gmailUsername = gmailUsername.trim();
        this.gmailAppPassword = gmailAppPassword.replaceAll("\\s", "");
        if (mailSender instanceof JavaMailSenderImpl sender) {
            sender.setUsername(this.gmailUsername);
            sender.setPassword(this.gmailAppPassword);
        }
    }

    @Transactional
    public LoginChallenge sendLoginCode(String email) {
        String normalized = normalize(email);
        String challengeId = issue(normalized, "LOGIN");
        return new LoginChallenge(challengeId, normalized, (int) OTP_LIFETIME.toSeconds());
    }

    @Transactional
    public LoginChallenge resendLoginCode(String challengeId) {
        String email = jdbc.query("select email from auth_otp_challenges where challenge_id=? and purpose='LOGIN' and consumed_at is null",
                rs -> rs.next() ? rs.getString(1) : null, challengeId);
        if (email == null) throw invalidOtp();
        String replacement = issue(email, "LOGIN");
        return new LoginChallenge(replacement, email, (int) OTP_LIFETIME.toSeconds());
    }

    @Transactional
    public void sendPasswordResetCodeIfAccountExists(String email) {
        String normalized = normalize(email);
        Integer count = jdbc.queryForObject("select count(*) from auth_users where lower(email)=? and status='Active'", Integer.class, normalized);
        if (count != null && count > 0) issue(normalized, "PASSWORD_RESET");
    }

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public void resetPassword(String email, String code, String newPassword, org.springframework.security.crypto.password.PasswordEncoder encoder) {
        String normalized = normalize(email);
        Optional<OtpRow> challenge = jdbc.query("select challenge_id,email,otp_hash,attempts,expires_at <= current_timestamp as expired,consumed_at " +
                        "from auth_otp_challenges where lower(email)=? and purpose='PASSWORD_RESET' and consumed_at is null " +
                        "order by created_at desc limit 1", (rs, index) -> new OtpRow(rs.getString("challenge_id"),
                        rs.getString("email"), rs.getString("otp_hash"), rs.getInt("attempts"),
                        rs.getBoolean("expired"), rs.getTimestamp("consumed_at")), normalized).stream().findFirst();
        String accountEmail = consume(challenge.orElse(null), code);
        int updated = jdbc.update("update auth_users set password_hash=? where lower(email)=? and status='Active'",
                encoder.encode(newPassword), accountEmail);
        if (updated == 0) throw invalidOtp();
    }

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public String verifyLoginCode(String challengeId, String code) {
        Optional<OtpRow> challenge = jdbc.query("select challenge_id,email,otp_hash,attempts,expires_at <= current_timestamp as expired,consumed_at " +
                        "from auth_otp_challenges where challenge_id=? and purpose='LOGIN'", (rs, index) ->
                        new OtpRow(rs.getString("challenge_id"), rs.getString("email"), rs.getString("otp_hash"),
                                rs.getInt("attempts"), rs.getBoolean("expired"),
                                rs.getTimestamp("consumed_at")), challengeId).stream().findFirst();
        return consume(challenge.orElse(null), code);
    }

    private String issue(String email, String purpose) {
        if (gmailUsername.isBlank() || gmailAppPassword.isBlank() || gmailUsername.startsWith("your-") || gmailAppPassword.startsWith("your-")) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Email verification is not configured. Set GMAIL_USERNAME and GMAIL_APP_PASSWORD on the backend.");
        }
        Integer recentlySent = jdbc.queryForObject("select count(*) from auth_otp_challenges where email=? and purpose=? " +
                "and created_at > date_sub(current_timestamp, interval 60 second)", Integer.class, email, purpose);
        if (recentlySent != null && recentlySent > 0) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Wait one minute before requesting another code");
        }
        jdbc.update("update auth_otp_challenges set consumed_at=current_timestamp where lower(email)=? and purpose=? and consumed_at is null", email, purpose);
        jdbc.update("delete from auth_otp_challenges where created_at < date_sub(current_timestamp, interval 2 day)");
        String id = UUID.randomUUID().toString();
        String code = "%06d".formatted(random.nextInt(1_000_000));
        jdbc.update("insert into auth_otp_challenges(challenge_id,email,purpose,otp_hash,expires_at) " +
                        "values(?,?,?,?,date_add(current_timestamp, interval 5 minute))",
                id, email, purpose, hash(id, code));
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(gmailUsername);
        message.setTo(email);
        message.setSubject(purpose.equals("LOGIN") ? "Your CA-VERSE sign-in code" : "Reset your CA-VERSE password");
        message.setText("Your CA-VERSE verification code is " + code + ".\n\n" +
                "It expires in 5 minutes and can only be used once. If you did not request this code, you can ignore this email.");
        try {
            mailSender.send(message);
        } catch (MailException exception) {
            jdbc.update("update auth_otp_challenges set consumed_at=current_timestamp where challenge_id=?", id);
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Could not send the verification email. Check Gmail SMTP settings.");
        }
        return id;
    }

    private String consume(OtpRow row, String code) {
        if (row == null || row.consumedAt() != null || row.expired() || row.attempts() >= MAX_ATTEMPTS) {
            throw invalidOtp();
        }
        if (!MessageDigest.isEqual(hash(row.challengeId(), code).getBytes(StandardCharsets.US_ASCII),
                row.otpHash().getBytes(StandardCharsets.US_ASCII))) {
            int attempts = row.attempts() + 1;
            jdbc.update("update auth_otp_challenges set attempts=?, consumed_at=if(? >= ?, current_timestamp, consumed_at) " +
                            "where challenge_id=? and consumed_at is null",
                    attempts, attempts, MAX_ATTEMPTS, row.challengeId());
            throw invalidOtp();
        }
        int consumed = jdbc.update("update auth_otp_challenges set consumed_at=current_timestamp " +
                        "where challenge_id=? and consumed_at is null and expires_at > current_timestamp and attempts < ?",
                row.challengeId(), MAX_ATTEMPTS);
        if (consumed == 0) throw invalidOtp();
        return row.email();
    }

    private String hash(String challengeId, String code) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest((challengeId + ":" + code).getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable", exception);
        }
    }

    private String normalize(String email) { return email.trim().toLowerCase(Locale.ROOT); }
    private ResponseStatusException invalidOtp() { return new ResponseStatusException(HttpStatus.BAD_REQUEST, "The verification code is invalid or expired"); }
    private record OtpRow(String challengeId, String email, String otpHash, int attempts, boolean expired, Timestamp consumedAt) {}
    public record LoginChallenge(String challengeId, String email, int expiresInSeconds) {}
}
