# 🌍 Stage-2 Country API

A RESTful API that fetches country data from external APIs, stores it in a MySQL database, computes estimated GDP, and serves cached images. Built with **Node.js, TypeScript, Express, Sequelize, and MySQL**.

---

## Installation

```bash
### clone repository
git clone https://github.com/Demandtech/hng13-stage-2-backend.git

### navigate to directory
cd hng13-stage-2-backend.git

### install dependency
npm install

### Run app
npm run dev
```

### ENV

- PORT=3000
- DB_HOST= your-db-host
- DB_PORT=3306
- DB_USER= your-db-user
- DB_PASS= your-db-password
- DB_NAME= your-db-name

## Features

- Fetch countries from [REST Countries API](https://restcountries.com/v2/all)
- Fetch currency exchange rates from [Open Exchange Rates API](https://open.er-api.com/v6/latest/USD)
- Compute `estimated_gdp = population × random(1000–2000) ÷ exchange_rate`
- CRUD operations for countries
- Endpoint for fetching cached summary image
- Logging middleware with **Winston**
- Validation with **Zod**
- Supports filters and sorting

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Endpoints](#endpoints)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Scripts](#scripts)
- [Deployment](#deployment)

---

## Tech Stack

- Node.js + TypeScript
- Express.js
- Sequelize ORM with MySQL
- Winston for logging
- Zod for validation
- Node-canvas (for image generation)
