# PaperTrail – Order Tracking System

## Overview
PaperTrail is a full-stack order tracking application that helps operations teams manage customer applications and allows customers to track their application status.

## Features
- View and manage customer orders.
- Filter orders by stage and status.
- Calculate due dates using working days (Monday–Friday).
- Identify late and at-risk orders.
- Update order stages one step at a time.
- Put orders on hold and resume them.
- Maintain order history with user and timestamp.
- Customer tracking using reference number and email.
- Top 10 priority order list.

## Tech Stack
- Frontend: React, TypeScript, CSS
- Backend: Node.js, Express.js, TypeScript
- Database: SQLite
- ORM: Prisma
- Testing: Vitest

## Run Locally

**Backend:**
```bash
cd backend
npm install
npx prisma migrate dev
npx tsx prisma/seed.ts
npm run dev
```

**Frontend (new terminal):**
```bash
cd frontend
npm install
npm run dev
```

**Run tests (backend terminal):**
```bash
npx vitest run
```

## Part 2 – Order Prioritization

The Top 10 feature prioritizes open orders based on urgency. Late orders are ranked first, followed by at-risk orders and then other open orders. Within the same category, orders with earlier due dates are ranked higher. Delivered orders are excluded.

## Design Decisions
- Due dates are calculated from the received date.
- Weekends are excluded from working-day calculations.
- Orders remain on their calculated schedule while on hold.
- Customer tracking does not expose internal hold reasons or order history.
- Email addresses are trimmed and converted to lowercase for matching.

## New Tool Learned
I learned Prisma ORM to work with a relational database, define models, run migrations, seed data and perform database operations.

## AI Usage
AI assistance was used for understanding concepts, debugging and improving code. I reviewed the generated suggestions, tested API endpoints and ran automated tests to verify the implementation.

## Future Improvements
- Add authentication and role-based access.
- Improve error handling and validation.
- Add more automated API and integration tests.
