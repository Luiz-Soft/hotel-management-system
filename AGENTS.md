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

Both directories are empty at project inception. React is the chosen frontend framework. The backend stack, database engine, and payment provider are open decisions.

## Engineering guidance

- Follow the selected traditional hotel-first page flows in [docs/application-flows.md](docs/application-flows.md). Use Home, Hotel list, Room List, Room checkout/payment, and Manage reservations consistently. Share the login modal and header controls across pages; show outcomes within existing pages.

- Treat the backend as authoritative for availability, booking prices, and booking, payment, and check-in status. The React client displays server outcomes and handles loading, failure, and retry states.
- Define stay-date boundaries and the property time zone before implementing availability. Enforce the overlap rule in persistence so concurrent bookings cannot reserve the same room for overlapping dates.
- Model booking, payment, and check-in transitions explicitly. Keep booking and payment outcomes consistent across retries and partial failures. Make payment creation and payment event handling idempotent.
- Keep secrets and raw card data out of source control, application logs, and the application database. Use the selected provider's hosted or tokenized payment flow. Verify provider events before applying payment status changes.
- Enforce guest, staff, and property-level access on the backend. Validate inputs at API boundaries and include versioned database migrations with schema changes.
- As the implementation grows, verify the end-to-end guest flow and cover date boundaries, concurrent booking attempts, failed or repeated payments, and invalid check-in transitions.

## Maintaining this file

Update this file in the same change that establishes or alters durable project guidance. Record adopted technology choices, verified setup and test commands, and cross-cutting conventions when they exist. Keep open decisions explicit until they are made. Remove stale instructions and keep individual tasks and progress notes in the project tracker or relevant documentation.
