# TP9 Kafka Node.js App

This project produces Kafka sensor events, consumes them, stores them in PostgreSQL, and exposes the saved messages with Express.

## Setup

```powershell
npm install
Copy-Item .env.example .env
```

Update `.env` with your PostgreSQL credentials.

## Database

Start PostgreSQL yourself, or use Docker:

```powershell
docker compose up -d postgres
```

Then run:

```powershell
npm run init-db
```

The app creates the `kafka_messages` table automatically. The schema is also available in `schema.sql`.

## Run

Start each process in a separate terminal:

```powershell
npm run api
npm run consumer
npm run producer
```

Then retrieve messages:

```powershell
curl http://localhost:3000/messages
curl http://localhost:3000/messages/1
```
