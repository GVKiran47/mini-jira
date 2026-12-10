# ---- Stage 1: Build the Spring Boot JAR ----
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Copy pom.xml first to cache Maven dependencies in a separate Docker layer
COPY pom.xml .
RUN mvn dependency:resolve -B

# Copy source code and package the executable JAR
COPY src ./src
RUN mvn package -DskipTests -B

# ---- Stage 2: Lightweight Runtime Image ----
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Run as a non-root user for better container security
RUN addgroup -S spring && adduser -S spring -G spring
USER spring:spring

# Copy only the fat JAR from Stage 1 (no source code, JDK, or Maven in final image)
COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

# Respect container RAM limits (important for 512MB free-tier hosts like Render/Koyeb)
ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
