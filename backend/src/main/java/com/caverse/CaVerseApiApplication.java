package com.caverse;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import com.caverse.config.EnvFileLoader;

@SpringBootApplication
public class CaVerseApiApplication {
    public static void main(String[] args) {
        EnvFileLoader.load();
        SpringApplication.run(CaVerseApiApplication.class, args);
    }
}
