# Selected approach: traditional hotel-first navigation

Guests search for a hotel, inspect its rooms, and sign in at checkout. Each page has one clear purpose. Home contains the search form, Hotel list presents property cards, Room List shows the selected hotel's rooms, and Room checkout/payment combines guest details, price review, and payment. Manage reservations lists bookings with cancellation actions.

This approach provides familiar navigation, clear page responsibilities, and relatively little interface complexity.

## Pages and shared components

| Page or component | Responsibility |
| --- | --- |
| Home | Search by destination, stay dates, and guest count |
| Hotel list | Display matching hotels and select a property |
| Room List | Display available rooms within the selected hotel and select a room |
| Room checkout/payment | Guest details, required account login, authoritative quote, payment, and booking outcome |
| Manage reservations | View owned reservations, review cancellation terms, and cancel |
| Shared header | Consistent login, logout, and reservation-management controls |
| Login modal | Authenticate without leaving the originating page or losing booking selections |

The Hotel component supplies hotel and room information. User handles identity and access. Reservation controls quotes, room holds, payment status, and cancellation. Reuse these responsibilities and page names across flows.

## Make a reservation

```mermaid
flowchart TD
    S([Start]) --> HOME["Home"]
    HOME -->|Search destination, dates and guests| HOTELS["Hotel list"]
    HOTELS -->|Choose hotel| ROOMS["Room List"]
    HOTELS -->|No results or exit| E([End: no reservation])
    ROOMS -->|Choose room| CHECKOUT["Room checkout/payment"]
    ROOMS -->|No availability or exit| E
    CHECKOUT --> AUTH{"Signed in?"}
    AUTH -->|No| LOGIN["Login modal"]
    LOGIN -->|Success| QUOTE["Validate availability; hold room; show total"]
    LOGIN -->|Failure or dismissal| E
    AUTH -->|Yes| QUOTE
    QUOTE --> ACCEPT{"Room available and total accepted?"}
    ACCEPT -->|No| E
    ACCEPT -->|Yes| PAY["Complete hosted payment"]
    PAY --> RESULT{"Verified payment result"}
    RESULT -->|Confirmed| OK([End: confirmation shown in checkout])
    RESULT -->|Pending| WAIT([End: pending shown in checkout])
    RESULT -->|Failed or expired| FAIL([End: unsuccessful shown in checkout])
```

## Cancel a reservation

```mermaid
flowchart TD
    S([Start]) --> MANAGE["Manage reservations"]
    MANAGE --> ACCESS{"Authenticated owner and cancellation allowed?"}
    ACCESS -->|No| E([End: access or policy message shown])
    ACCESS -->|Yes| TERMS["Select booking; review fee and refund"]
    TERMS --> CONFIRM{"Confirm cancellation?"}
    CONFIRM -->|No| KEEP([End: reservation unchanged])
    CONFIRM -->|Yes| CANCEL["Cancel; release room; request refund if due"]
    CANCEL --> DONE([End: canceled status shown in Manage reservations])
```

Ownership and policy checks apply to the selected reservation before revealing private details or allowing cancellation. Signed-out users can open the shared login modal from Manage reservations; successful login returns to that page.

## Login

```mermaid
flowchart TD
    S([Start: any page]) --> HEADER["Shared header"]
    HEADER --> LOGIN["Login modal"]
    LOGIN --> VALID{"Credentials valid?"}
    VALID -->|No or dismissed| OUT([End: signed out; original page preserved])
    VALID -->|Yes| SESSION["Create secure session; close modal"]
    SESSION --> DONE([End: signed in; original page preserved])
```

The same modal opens from checkout when authentication is required. Invalid credentials show an inline error with retry available.

## Logout

```mermaid
flowchart TD
    S([Start: any page]) --> HEADER["Shared header"]
    HEADER --> REVOKE{"Server invalidates session?"}
    REVOKE -->|No| FAIL([End: logout incomplete; retry shown])
    REVOKE -->|Yes| CLEAR["Clear private cache; hide protected content"]
    CLEAR --> DONE([End: signed out; current page preserved])
```

## Cross-flow rules

- Every flow has an explicit beginning and end. End nodes describe the outcome; they are not additional pages.
- Preserve dates, guest count, selected hotel, selected room, and originating page through login and navigation.
- Show loading, empty, failure, retry, confirmation, and pending states within the existing pages. Hosted payment may use the provider's interface and return to Room checkout/payment.
- Stay dates use the half-open interval `[check-in, check-out)` in the property's configured time zone. Exact property time zones remain configuration decisions.
- The backend validates inputs, prices, availability, ownership, and cancellation policy. Create room holds atomically and enforce non-overlapping reservations in persistence.
- Holds expire. Rejected terms, failed payment, or checkout abandonment release or expire the hold. Accept any revised total before starting payment.
- Use idempotent hold and payment creation, verified and deduplicated provider events, and idempotent confirmation, cancellation, and refund operations.
- Pending payment is not a confirmed reservation. Confirm only after a verified successful payment and a valid room hold. Reconcile or refund late successful payments without confirming an unavailable room.
- Cancellation atomically changes reservation status and releases inventory. Show canceled status separately from refund completion, including pending or failed refunds.
- Logout is complete only after server session invalidation succeeds or the session is already expired. Remove protected content and private cached data on successful logout.

## Open decisions

The backend now uses NestJS, Prisma, and PostgreSQL; its Hotel CRUD is still in memory. The planned browser API uses server sessions with a secure HttpOnly cookie and a session-bound CSRF token. Payment provider, authentication library and account provisioning, hold duration, cancellation-quote validity, and cancellation/refund policies remain undecided. Property time zones and commercial policies must be configured by the backend. These flows establish product behavior, not an implemented system. Check-in remains in product scope but is outside these four flows.

## API contract

[contracts/openapi.json](../contracts/openapi.json) defines the planned `/api/v1` guest API, with generated TypeScript types and integration details in [contracts/README.md](../contracts/README.md). It maps these existing pages to search, session, hold/quote, hosted payment, reservation polling, and cancellation operations. It also specifies a property-scoped staff check-in action without adding a guest page. The current unversioned `/hotels` CRUD does not yet implement this contract.
