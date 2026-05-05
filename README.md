# ✂️ Snip — Scalable URL Shortener

A full-stack URL shortener with click analytics, custom aliases, QR codes, and link expiration.

## Features
- Shorten URLs with auto-generated or custom short codes
- QR code generation for every link
- Click analytics — browser, OS, device, referrer, clicks over time
- Link expiration (1h, 24h, 7d, 30d)
- Pagination
- One-click copy to clipboard

## Tech Stack
- **Backend:** Node.js, Express, MongoDB, Mongoose
- **Frontend:** React, Vite, Tailwind CSS, Recharts
- **Libraries:** nanoid, qrcode, ua-parser-js

## Quick Start

```bash
# Install all dependencies
npm install
npm run install-all

# Make sure MongoDB is running, then:
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/urls/shorten` | Create a short URL |
| GET | `/api/urls` | List all URLs (paginated) |
| GET | `/api/urls/:code/analytics` | Get click analytics |
| DELETE | `/api/urls/:code` | Delete a URL |
| GET | `/:code` | Redirect to original URL |
