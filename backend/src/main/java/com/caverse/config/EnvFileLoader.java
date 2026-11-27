package com.caverse.config;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.regex.Pattern;

public final class EnvFileLoader {
    private static final Pattern KEY = Pattern.compile("[A-Za-z_][A-Za-z0-9_]*");

    private EnvFileLoader() {}

    public static void load() {
        Path workingDirectory = Path.of("").toAbsolutePath().normalize();
        List<Path> candidates = List.of(workingDirectory.resolve("backend/.env"), workingDirectory.resolve(".env"));
        for (Path file : candidates) {
            if (!Files.isRegularFile(file)) continue;
            try {
                for (String rawLine : Files.readAllLines(file)) loadLine(rawLine);
            } catch (IOException exception) {
                throw new IllegalStateException("Unable to read backend environment file", exception);
            }
            return;
        }
    }

    private static void loadLine(String rawLine) {
        String line = rawLine.trim();
        if (line.isEmpty() || line.startsWith("#")) return;
        int separator = line.indexOf('=');
        if (separator < 1) return;
        String key = line.substring(0, separator).trim();
        if (!KEY.matcher(key).matches() || System.getenv(key) != null || System.getProperty(key) != null) return;
        String value = line.substring(separator + 1).trim();
        if (value.length() >= 2 && ((value.startsWith("\"") && value.endsWith("\"")) ||
                (value.startsWith("'") && value.endsWith("'")))) {
            value = value.substring(1, value.length() - 1);
        }
        System.setProperty(key, value);
    }
}
