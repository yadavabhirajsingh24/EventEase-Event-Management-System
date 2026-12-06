# EventEase – Project Report Outline

## Abstract
EventEase is a web-based event management platform that replaces manual spreadsheets, emails and chat-based registration with a centralised application. It provides role-based access, event publishing, seat-controlled bookings and reporting.

## Problem
Manual event registration can create duplicate entries, inaccurate capacity tracking, fragmented participant records and time-consuming reporting.

## Objectives
1. Provide secure login and role-based access.
2. Let organisers create, update and publish events.
3. Allow participants to book and cancel seats.
4. Prevent duplicate registrations and bookings beyond capacity.
5. Provide dashboard metrics and participant reports.
6. Automate build and deployment using GitHub Actions and Azure.

## Architecture
React browser client → Express REST API → MongoDB database. JWT bearer tokens identify signed-in users. Middleware enforces roles. GitHub Actions builds the client and deploys the application to Azure App Service.

## Main database collections
- Users: name, email, password hash, role.
- Events: title, description, venue, date, capacity, booked count, status, creator.
- Bookings: event, participant, status, timestamps. A unique compound index prevents duplicate event/participant records.

## Test cases
- Correct and incorrect login.
- Participant cannot access organiser-only endpoints.
- Duplicate registration is rejected.
- Last available seat can be booked; next booking is rejected.
- Cancellation releases a seat.
- Organiser cannot edit another organiser's event.
- Super Admin can change user roles.

## Future scope
Email confirmations, QR-code tickets, CSV/PDF exports, event search and filters, audit logs, automated tests and payment integration.