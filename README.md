# Employee Rota Management System

A rota managemnet project built with Next.js 15 for managing employees, shifts, schedules, and leave requests.

## What This Project Does

This application supports two roles:

- Manager
- Employee

### Manager Features

- View dashboard summary
- Manage employees
- Manage shifts
- Assign schedules in a calendar-style view
- Review weekly and monthly schedules
- View and process leave requests

### Employee Features

- View personal dashboard
- See upcoming shifts
- View personal schedule
- Submit leave requests
- View leave request status

## Tech Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- Prisma ORM
- PostgreSQL on Neon
- NextAuth Credentials authentication
- React Hook Form
- Zod

## Demo Credentials

### Manager

- Email: `manager@example.com`
- Password: `password123`

### Employees

- `employee1@example.com`
- `employee2@example.com`
- `employee3@example.com`
- `employee4@example.com`
- `employee5@example.com`

Password for all employees:

- `password123`

## Setup

1. Install dependencies:

```bash
npm install
```

2. Make sure `.env` contains the database URL and auth secret.

3. Push the Prisma schema:

```bash
npm run prisma:push
```

4. Seed the database:

```bash
npm run prisma:seed
```

5. Start the development server:

```bash
npm run dev
```

## Available Scripts

- `npm run dev` - start the development server
- `npm run build` - build the project
- `npm run start` - start the production server
- `npm run prisma:push` - sync Prisma schema with the database
- `npm run prisma:seed` - seed demo data

## Pages

- `/login`
- `/dashboard`
- `/employees`
- `/employees/new`
- `/employees/[id]/edit`
- `/shifts`
- `/shifts/new`
- `/shifts/[id]/edit`
- `/schedules`
- `/schedules/new`
- `/schedules/[id]/edit`
- `/leave`
- `/my-schedule`
- `/my-leave`

## Folder Structure

- `app` - routes and layouts
- `actions` - server actions for CRUD operations
- `components` - reusable UI and forms
- `lib` - database, auth, validation, and helpers
- `prisma` - database schema and seed file
- `types` - custom type declarations
