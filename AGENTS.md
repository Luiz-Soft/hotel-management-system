# Hotel management

## Engineering role

Work as the project's senior full-stack engineer and software architect. Own changes across the React client, backend API, and database. Favor clear interfaces, maintainable code, and verification through the application's normal entry points.

## Product scope

The application serves a hotel chain with multiple hotels, each with its own rooms. It supports managing room inventory and date-based availability across properties. A guest should be able to choose dates and a room, make a booking, pay, and complete check-in.

## Repository layout

| Path | Responsibility |
| --- | --- |
| `backend/` | API, booking and payment rules, database schema, migrations, and persistence code |
| `frontend(react)/` | React web client for room search, booking, payment, check-in, and hotel operations |
| `contracts/` | Design-stage OpenAPI specification, generated TypeScript API types, and integration guide |

The backend uses NestJS 12 with Express, ESM TypeScript, Prisma 7, and PostgreSQL 17 (see `compose.yaml`). The current Hotel CRUD still uses an in-memory repository; the Prisma schema and initial migration exist separately. React is the selected frontend framework, and `frontend(react)/` has not been scaffolded; its [local AGENTS.md](frontend%28react%29/AGENTS.md) adds frontend-specific guidance. The payment provider, authentication library, account provisioning, hold duration, and cancellation/refund policies remain open decisions.

## Engineering guidance

- Follow the selected traditional hotel-first page flows in [docs/application-flows.md](docs/application-flows.md). Use Home, Hotel list, Room List, Room checkout/payment, and Manage reservations consistently. Share the login modal and header controls across pages; show outcomes within existing pages.
- Treat [contracts/openapi.json](contracts/openapi.json) as the design source for the planned `/api/v1` API. Read [contracts/README.md](contracts/README.md) for page mappings, access, error handling, state transitions, and implementation gaps. These contracts do not mean the endpoints are implemented; the existing unversioned Hotel CRUD has a different shape.
- API payloads use camelCase, opaque string IDs, property-local stay dates, UTC instants, and integer minor currency units. Prices and transitions remain server-authoritative. The planned browser transport uses an HttpOnly secure server-session cookie and a session-bound CSRF header; no access tokens or payment data belong in browser storage.
- Regenerate and commit `contracts/api.d.ts` after changing the specification; do not hand-edit generated types. The private contracts package has no runtime client or runtime dependencies. Use Node.js >=22.13 (`contracts/.nvmrc` selects 24), then `cd contracts`, `npm ci`, `npm run generate`, and `npm run check`. The check validates OpenAPI/examples, generated-type freshness, and TypeScript request examples; it does not test the future API implementation.
- The v1 check-in action is restricted to staff assigned to the reservation property. Account administration, inventory administration, self check-in, and multi-room bookings are outside the current guest API contract.

- Treat the backend as authoritative for availability, booking prices, and booking, payment, and check-in status. The React client displays server outcomes and handles loading, failure, and retry states.
- Define stay-date boundaries and the property time zone before implementing availability. Enforce the overlap rule in persistence so concurrent bookings cannot reserve the same room for overlapping dates.
- Model booking, payment, and check-in transitions explicitly. Keep booking and payment outcomes consistent across retries and partial failures. Make payment creation and payment event handling idempotent.
- Keep secrets and raw card data out of source control, application logs, and the application database. Use the selected provider's hosted or tokenized payment flow. Verify provider events before applying payment status changes.
- Enforce guest, staff, and property-level access on the backend. Validate inputs at API boundaries and include versioned database migrations with schema changes.
- As the implementation grows, verify the end-to-end guest flow and cover date boundaries, concurrent booking attempts, failed or repeated payments, and invalid check-in transitions.

## Maintaining this file

Update this file in the same change that establishes or alters durable project guidance. Record adopted technology choices, verified setup and test commands, and cross-cutting conventions when they exist. Keep open decisions explicit until they are made. Remove stale instructions and keep individual tasks and progress notes in the project tracker or relevant documentation.
