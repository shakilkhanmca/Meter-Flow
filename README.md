# MeterFlow API Gateway (Java Edition)

A full-stack SaaS platform for API management, rate limiting, logging, and billing.

## Tech Stack
- **Backend:** Java 17, Spring Boot 3, Spring Security, Spring Data JPA
- **Database:** MySQL
- **Message Broker:** Apache Kafka (for async request logging)
- **Cache:** Redis (for rate limiting)
- **Frontend:** React, Vite, Tailwind CSS, Zustand

## Prerequisites
- Java 17+
- Maven
- Node.js 18+
- MySQL Server (running on port 3306)
- Redis Server (running on port 6379)
- Apache Kafka & Zookeeper (running locally)

## Setup Instructions

### 1. Database
Create a MySQL database named `meterflow`.
```sql
CREATE DATABASE meterflow;
```

### 2. Backend
1. Navigate to the `backend` directory.
2. The `application.yml` is configured to connect to `jdbc:mysql://localhost:3306/meterflow` with username `root` and an empty password. Modify if necessary.
3. Ensure Kafka and Redis are running on their default ports.
4. Run the Spring Boot application:
   ```bash
   mvn spring-boot:run
   ```

### 3. Frontend
1. Navigate to the `frontend` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite dev server:
   ```bash
   npm run dev
   ```
4. Access the application at `http://localhost:5173`.

## Features
- **Authentication:** JWT-based login and signup.
- **API Management:** Register your target APIs.
- **API Keys:** Generate secure API keys to authenticate requests.
- **Gateway Core:** Proxy requests securely to target URLs (`/gateway/{apiId}/**`).
- **Rate Limiting:** Redis-based request throttling per API Key.
- **Analytics:** Asynchronous request logging via Kafka to prevent gateway blocking.
- **Billing:** Track API usage and upgrade subscription plans.

## Theme
The frontend uses a custom vibrant Green & White aesthetic inspired by GeeksforGeeks (GFG).
