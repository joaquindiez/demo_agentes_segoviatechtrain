# syntax=docker/dockerfile:1

FROM node:24.12.0-bookworm-slim AS web-build
WORKDIR /web
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web/ ./
RUN npm run test && npm run build

FROM maven:3.9.16-eclipse-temurin-25 AS application-build
WORKDIR /application
COPY pom.xml ./
RUN mvn -B -ntp dependency:go-offline
COPY src/ ./src/
COPY datos-segovia/gasto_turistico.csv ./datos-segovia/gasto_turistico.csv
COPY --from=web-build /web/dist/ ./web/dist/
RUN mvn -B -ntp package

FROM eclipse-temurin:25-jre
WORKDIR /application
COPY --from=application-build /application/target/gasto-turistico.jar ./application.jar
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/application/application.jar"]
