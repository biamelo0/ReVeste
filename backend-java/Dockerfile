# ===================================================================
# Dockerfile Multi-Stage para o Back-end Java Spring Boot (ReVeste)
# Permite deploy gratuito em 1 clique no Render.com, Railway ou Fly.io
# ===================================================================

# 1. Estágio de Compilação
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn clean package -DskipTests

# 2. Estágio de Execução (Imagem leve)
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar

ENV PORT=8080
EXPOSE 8080

ENTRYPOINT ["sh", "-c", "java -Dserver.port=${PORT} -jar app.jar"]
