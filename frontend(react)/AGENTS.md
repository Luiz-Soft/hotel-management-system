# React frontend

## Guided development workflow

- Work as a mentor: the user writes the code, installs dependencies, runs commands, and verifies the application.
- Explain one small step at a time, including its purpose, the exact file changes or commands, and how to verify the result. Connect React concepts to Vue when useful. Wait for the user's result before advancing to dependent steps.
- Do not proactively modify files, install dependencies, run project commands or checks, start servers, or operate applications. Perform a specific action only when the user explicitly requests that action. General instructions such as "let's proceed" mean continue the guidance, not execute development work.
- Keep explicitly requested actions scoped to the request; an instruction to update this file authorizes that documentation edit only. Read-only inspection may support answering questions or reviewing the user's work.

## Scope and current state

This file applies to `frontend(react)/` and its descendants. It supplements the [repository guidance](../AGENTS.md).

React is selected, but the application has not been scaffolded. There is no `package.json`, source tree, or runnable frontend command yet. The build tool, language configuration, router, styling, server-state library, and test tools remain open. Record adopted choices and verified commands here when scaffolding; backend tooling does not establish frontend conventions.

## Product flows

- Follow [application-flows.md](../docs/application-flows.md): Home, Hotel list, Room List, Room checkout/payment, and Manage reservations. Keep confirmation, pending, failure, and cancellation outcomes within these pages.
- Reuse the shared header and login modal. Preserve destination, stay dates, guest count, selected hotel and room, and originating page through navigation and authentication.
- Guest self check-in, account administration, inventory administration, and multi-room bookings are outside the current guest API contract. The planned check-in action is restricted to staff assigned to the property.

## React and interface conventions

- Use function components and Hooks. Keep rendering pure; start user-triggered mutations in event handlers. Use Effects for external synchronization, with cleanup for requests, subscriptions, and timers.
- Keep state close to its owner. Separate form and navigation state from server data; derive values instead of maintaining duplicate state. Introduce shared abstractions and dependencies when a concrete use justifies them.
- Keep HTTP transport and API error handling outside presentation components. Group related UI and behavior by feature as the app grows; extract shared components when they have a clear shared responsibility.
- Prevent stale search responses from replacing results for newer inputs. Cancel or ignore obsolete requests, and stop polling when its owner unmounts or the user logs out.
- Build responsive interfaces with semantic HTML, labeled inputs, keyboard access, visible focus, and accessible status/error messages. The login modal must manage focus, support dismissal, and restore focus to its trigger.
- Handle loading, empty, validation, failure, retry, pending, and success states. Preserve user input on recoverable errors and prevent duplicate submissions while a request is in flight.

## API integration

Read [contracts/README.md](../contracts/README.md) before integrating a flow; [openapi.json](../contracts/openapi.json) defines the planned `/api/v1` API. It is not implemented yet: the existing unversioned `/hotels` CRUD has a different shape and uses in-memory storage.

- Base mocks on contract examples and keep them clearly separate from live transport. Never silently replace a failed live request with mock success.
- Consume generated types from the local `@hotel-management/api-contracts` package using type-only imports when setting up the client. It contains no runtime HTTP client. Do not copy API models or hand-edit `../contracts/api.d.ts`; regenerate and check contracts after specification changes as described in the repository guidance. TypeScript types do not validate response JSON at runtime.
- Treat IDs as opaque strings. Keep stay dates as property-local `YYYY-MM-DD` values with the interval `[checkIn, checkOut)`; do not convert them through `toISOString()` or calculate nights from elapsed milliseconds. Instants use UTC timestamps.
- Display server-calculated money using its currency and minor-unit exponent. Do not assume every currency has two decimal places. Search prices are indicative; the server controls quotes, availability, policies, and transitions.
- Inspect HTTP status before parsing a response; a 204 has no JSON body. Handle transport failures and non-JSON errors. Branch on API error `code`, display field errors where relevant, and provide a fallback for unknown codes.

## Sessions, checkout, and reservations

- Use `credentials: 'include'`. Bootstrap with `GET /session`, keep the CSRF token in memory, and send `X-CSRF-Token` on mutations, including login. Replace the token after login. Prefer same-origin `/api` calls through a development proxy once configured.
- Keep secrets, access tokens, raw card data, and private reservation data out of browser storage and public caches. Use the provider's hosted checkout; do not log checkout URLs or payment details.
- On `UNAUTHENTICATED`, reopen the login modal without losing booking context. Show `INVALID_CREDENTIALS` inline. Complete logout only after server invalidation succeeds or the session is already expired, then clear private client state and caches.
- Generate an `Idempotency-Key` once per reservation, payment, cancellation, or check-in operation. Keep the same key and payload across retries; use a new key for a new operation. Follow the contract's recovery rules and respect `Retry-After`.
- Require acceptance of the authoritative quote before payment and renewed acceptance after an expired hold or revised terms. After hosted checkout returns, fetch the reservation; a redirect or successful payment alone does not establish a confirmed booking. Show confirmation only for `CONFIRMED`.
- Poll pending resources according to the contract, with backoff on failures and reduced activity in hidden tabs. Refresh current state after idempotent replays, which may contain older responses.
- Review a current cancellation quote before submitting cancellation. Show reservation cancellation and refund progress separately. Use server-provided `actions` to render available controls, handle rejected or stale actions, and leave authorization enforcement to the backend.

## Verification and maintenance

- Once scaffolded, document the actual runtime version and install, development, build, lint, type-check, and test commands supported by `package.json`. Do not claim checks passed before running them.
- Verify changed behavior through normal page entry points. Add focused behavioral tests for meaningful flow changes, especially login context, stale searches, date boundaries, hold expiry, mutation retries, pending payments, cancellation/refund states, and logout cache clearing.
- Use contract-based mocks while endpoints are unavailable and state that limitation when reporting validation. Mocked UI checks do not prove live API integration or backend concurrency guarantees.
- Update this file when durable frontend conventions or verified commands change. Keep task progress elsewhere.
