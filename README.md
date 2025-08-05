# NutriChain Logistics - Store Microservice

This microservice is part of the NutriChain Logistics ecosystem. It is responsible for managing customer orders, validating product stock against the Warehouse microservice, and notifying the warehouse upon order creation.

## Tech Stack
- **Framework**: Nest.js (v10)
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **API Documentation**: Swagger (OpenAPI)
- **Containerization**: Docker

## Prerequisites
- Node.js (v18 or higher)
- Docker & Docker Compose
- A running instance of MongoDB
- A running instance of the [Warehouse Microservice](link-to-warehouse-repo)

## Environment Variables
Create a `.env` file in the root directory based on the `.env.example` file and fill in the required values.

| Variable              | Description                                                    | Default Value                |
| --------------------- | -------------------------------------------------------------- | ---------------------------- |
| `PORT`                | The port on which the application will run.                    | `3002`                       |
| `MONGO_URI`           | The connection string for the MongoDB database.                | `mongodb://...`              |
| `JWT_SECRET`          | A long, secret key for signing JWTs.                           | `YourSuperSecretKey...`      |
| `CORS_ORIGIN`         | The allowed origin for CORS requests. Use `*` for open access. | `http://localhost:3000`      |
| `RATE_LIMIT_MAX`      | Max number of requests from an IP in the TTL window.           | `100`                        |
| `RATE_LIMIT_TTL`      | The time window for rate limiting in seconds.                  | `60`                         |
| `WAREHOUSE_API_URL`   | The base URL for the Warehouse microservice.                   | `http://localhost:3001`      |
| `WAREHOUSE_API_KEY`   | An API key for secure inter-service communication.             | `SomeSecretApiKey...`        |

## Installation
```bash
npm install
```
## Running the App

Development Mode
```bash
npm run start:dev
```

## Production Mode

```bash
npm run build

# Then, start the compiled application
npm run start:prod
```

## Running with Docker

To build and run the service using Docker Compose (which also includes a MongoDB instance for convenience):
```bash
docker-compose up --build -d
```

The service will be available at http://localhost:3002.

## API Documentation
Once the application is running, you can access the Swagger API documentation at:
http://localhost:3002/api

## Authorizing Requests in Swagger
 - Click the "Authorize" button on the top right.
 - In the bearerAuth section, enter your JWT token in the format Bearer <your_token>.
 - Click "Authorize" and close the modal. All subsequent requests will include this token.

## API Endpoints
 - POST /v1/orders: Create a new order. Requires a valid JWT.
 - GET /v1/orders: Get a list of all orders. Requires a valid JWT.
 - GET /v1/orders/:id: Get a single order by its ID. Requires a valid JWT.
 - GET /health: Health check endpoint.