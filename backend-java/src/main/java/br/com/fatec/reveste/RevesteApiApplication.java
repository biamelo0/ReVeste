package br.com.fatec.reveste;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class RevesteApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(RevesteApiApplication.class, args);
        System.out.println("==========================================================");
        System.out.println("  🌿 API ReVeste - Spring Boot inicializada com sucesso!");
        System.out.println("  ☁️ Banco de Dados:          PostgreSQL na Nuvem (Supabase)");
        System.out.println("  📖 Documentação Swagger UI: http://localhost:8080/swagger-ui/index.html");
        System.out.println("==========================================================");
    }
}
