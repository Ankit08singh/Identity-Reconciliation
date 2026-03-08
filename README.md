# Identity Reconciliation API

Identifies and reconciles customer contacts across multiple purchases using shared email/phone data.

## Live URL

```
https://identity-reconciliation-45f4.onrender.com
```

## Endpoint

**POST** `/identify`

**Request:**
```json
{
  "email": "mcfly@hillvalley.edu",
  "phoneNumber": "123456"
}
```

**Response:**
```json
{
  "contact": {
    "primaryContactId": 1,
    "emails": ["mcfly@hillvalley.edu"],
    "phoneNumbers": ["123456"],
    "secondaryContactIds": []
  }
}
```

## Setup

```bash
npm install
npx prisma migrate deploy
npm run dev
```

## Tech Stack

- Node.js + Express + TypeScript
- PostgreSQL + Prisma ORM
- Hosted on Render
