# Hotel Offer Orchestrator

This project aggregates hotel offers from two suppliers, deduplicates by hotel name, and returns the best price per hotel. It uses Node.js, Express, Temporal, Redis, and Docker Compose.

## Features

- Fetches hotel offers from two mock suppliers
- Deduplicates hotels by name and picks the best price
- Filters hotels by price range
- Orchestrates logic using Temporal
- Caches results in Redis
- Health check endpoint for supplier status

## Getting Started

### Prerequisites

- Docker and Docker Compose installed

### Quick Start (Recommended)

1. Clone this repository.
2. Run:
   ```sh
   docker-compose up --build
   ```
3. The API will be available at [http://localhost:3000](http://localhost:3000)

### Endpoints

- `GET /api/hotels?city=delhi` — Get best-priced hotels for a city
- `GET /api/hotels?city=delhi&minPrice=5000&maxPrice=8000` — Filter by price
- `GET /supplierA/hotels?city=delhi` — Mock supplier A
- `GET /supplierB/hotels?city=delhi` — Mock supplier B
- `GET /health` — Check supplier health

### Running Locally (Dev)

1. Install dependencies:
   ```sh
   npm install
   ```
2. Start Temporal and Redis using Docker Compose:
   ```sh
   docker-compose up temporal redis
   ```
3. In a new terminal, start the API and worker:
   ```sh
   npm run dev
   # In another terminal
   npm run build && node dist/temporal/worker.js
   ```

### Running Tests

```sh
npm test
```

### Postman Collection

A Postman collection is provided in `postman_collection.json` for easy API testing.

---

## Notes

- The supplier endpoints return static data with overlapping hotel names for meaningful comparison.
- The `/api/hotels` endpoint uses Temporal to orchestrate supplier calls and deduplication.
- Results are cached in Redis for performance.
- The `/health` endpoint checks if both suppliers are up.

---

## License

MIT
