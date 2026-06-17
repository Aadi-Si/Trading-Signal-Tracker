# 🚀 KillShill Trading Signal Tracker

A full-stack trading signal tracking application built with **React, Tailwind CSS, Node.js, Express, SQLite, and Binance Public API**.

## 📸 Screenshots


### Dashboard
![Dashboard](./screenshots/dashboard.jpg)

### Create Signal
![Create Signal](./screenshots/create-signal.jpg)

---

## ✨ Features

- Create BUY and SELL trading signals
- Live Binance price integration
- Automatic signal status tracking
- ROI calculation with 2 decimal precision
- Signal expiry handling
- Auto-refresh dashboard every 15 seconds
- SQLite database persistence
- RESTful API architecture
- Validation and error handling

---

## 🛠️ Tech Stack

### Frontend
- React
- Tailwind CSS v4
- Axios

### Backend
- Node.js
- Express.js

### Database
- SQLite

### External API
- Binance Public API

---

## 📂 Backend Structure

```text
backend/
│
├── config/
│
├── data/
│   ├── signals.db
│   ├── signals.db-shm
│   └── signals.db-wal
│
├── src/
│   ├── controllers/
│   │   └── signalController.js
│   │
│   ├── middleware/
│   │   └── errorHandler.js
│   │
│   ├── models/
│   │   └── database.js
│   │
│   ├── routes/
│   │   └── signals.js
│   │
│   ├── services/
│   │   ├── binanceService.js
│   │   └── signalService.js
│   │
│   └── index.js
│
├── package.json
└── package-lock.json
```

---

## 🧠 Business Logic

### BUY Signals

- Stop Loss < Entry Price
- Target Price > Entry Price

### SELL Signals

- Stop Loss > Entry Price
- Target Price < Entry Price

### Status Logic

OPEN → Signal active

TARGET_HIT → Target reached

STOPLOSS_HIT → Stop loss reached

EXPIRED → Expiry time passed

---

## 💰 ROI Formula

### BUY

```text
(Current - Entry) / Entry × 100
```

### SELL

```text
(Entry - Current) / Entry × 100
```

---

## 🔌 API Endpoints

### Create Signal

```http
POST /api/signals
```

### Get All Signals

```http
GET /api/signals
```

### Get Signal By ID

```http
GET /api/signals/:id
```

### Delete Signal

```http
DELETE /api/signals/:id
```

### Get Live Status

```http
GET /api/signals/:id/status
```

---

## ⚙️ Installation

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## 🏗️ Architecture

```text
React + Tailwind
       │
       ▼
 Express API
       │
       ▼
 Business Logic
       │
       ▼
 SQLite Database
       │
       ▼
 Binance API
```

---
Built for the KillShill Full-Stack Engineering Assignment.
