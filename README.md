# Reservation MFE

A Vue 3 + TypeScript micro-frontend for the [Reservation Management API](../../REST_API/Reservation-Management-API),
built with Vite, the Composition API, Auth0 (Authorization Code + PKCE), and
[`single-spa-vue`](https://github.com/single-spa/single-spa-vue). It can run
standalone (as it does today) or be registered as an application inside a
single-spa root config.

## Features

A responsive **app shell** (sidebar + top bar) built on a small reusable UI
toolkit, with two views switched via local state (no router, to stay
single-spa friendly):

- **Dashboard** — KPI cards (total / pending / confirmed / cancelled) and an
  upcoming-stays panel, all derived from the reservation list.
- **Reservations** — searchable, sortable, status-filterable list with:
  - List a customer's reservations (`GET /api/v1/reservations?customerId=`)
  - Create a reservation in a dialog (`POST /api/v1/reservations`)
  - Confirm via a confirmation dialog (`POST /api/v1/reservations/{id}/confirm`)
  - Cancel via a dialog that captures an optional **reason**
    (`POST /api/v1/reservations/{id}/cancel`)
- **Sidebar** — primary navigation, live status filters with counts, the
  signed-in account block, and an **API health indicator** polling
  `GET /health/live`.
- **Toast notifications** for operation success/failure.
- **Light / dark theme** with a toggle (top bar and login screen). The choice is
  persisted to `localStorage` and defaults to the OS `prefers-color-scheme`; an
  inline script in `index.html` applies it before first paint to avoid a flash.
- **Two ways to sign in**, both yielding a `Bearer` token attached to every API call:
  - **Username / password** (`POST /api/v1/auth/login`) and **registration**
    (`POST /api/v1/auth/register`). The access + refresh tokens are kept in
    `sessionStorage` (tab-scoped). The access token is short-lived (~15 min), so
    when it expires the `httpClient` **silently refreshes** it via
    `POST /api/v1/auth/refresh` (rotating both tokens — a sliding session up to
    the 7-day refresh-token lifetime). Only if a refresh fails is the session
    cleared and the user returned to the login screen.
  - **Auth0** via Authorization Code + PKCE.
  - The `httpClient` interceptor is provider-agnostic: it attaches a stored JWT
    (refreshing it on demand) if present, otherwise falls back to the Auth0
    token — so a JWT-only setup never needs Auth0 configured.
- Customer ID is resolved from `GET /api/v1/auth/me` after login (a valid GUID
  `userId` is used directly; an Auth0 user id is mapped to a stable UUID v5).

## Project structure

```
src/
├── api/
│   ├── auth.ts                # /auth/me, /auth/login, /auth/register
│   ├── health.ts             # GET /health/live (anonymous)
│   ├── httpClient.ts         # Axios instance; attaches JWT or Auth0 token
│   └── reservations.ts       # Typed wrappers for the reservation endpoints
├── auth/                      # auth0-client (PKCE), jwtSession (token store),
│                              #   jwtRefresh (silent refresh), authEvents,
│                              #   useAuth composable (Auth0 + username/password)
├── composables/
│   ├── useReservations.ts     # List/create/confirm/cancel state + API calls
│   ├── useHealth.ts           # Polls API liveness for the status indicator
│   └── useToasts.ts           # Shared toast queue
├── components/
│   ├── ui/                    # Reusable design-system primitives
│   │   ├── AppIcon.vue        #   inline SVG icon set
│   │   ├── BaseButton.vue · BaseModal.vue · StatusBadge.vue
│   │   ├── StatCard.vue · EmptyState.vue · ToastHost.vue
│   ├── layout/
│   │   ├── AppSidebar.vue     # Nav, status filters, account, health
│   │   └── AppTopbar.vue      # Page title + actions
│   ├── auth/
│   │   └── CredentialsForm.vue           # Email/password sign-in + register
│   ├── reservations/
│   │   ├── ReservationCard.vue           # Reused in list + dashboard
│   │   ├── CreateReservationDialog.vue
│   │   ├── ConfirmReservationDialog.vue
│   │   └── CancelReservationDialog.vue   # Captures cancellation reason
│   ├── ReservationCreateForm.vue
│   └── ReservationList.vue
├── views/
│   ├── DashboardView.vue · ReservationsView.vue · LoginView.vue
├── types/                     # auth · reservation · health · navigation
├── utils/                     # uuid (v5) · datetime formatting
├── App.vue                    # Shell: orchestrates auth, views, dialogs, toasts
├── style.css                  # Design tokens (CSS custom properties) + resets
├── single-spa.ts              # single-spa-vue lifecycle exports
└── main.ts                    # Standalone entry point
```

## Single-spa integration

`src/single-spa.ts` exports the standard single-spa lifecycle functions
(`bootstrap`, `mount`, `unmount`, `update`) created via `single-spa-vue`.
This is the entry a single-spa **root config** would register, e.g.:

```js
// root-config.js (separate repo/package)
import { registerApplication, start } from 'single-spa'

registerApplication({
  name: 'reservation-mfe',
  app: () => System.import('reservation-mfe'),
  activeWhen: ['/reservations'],
})

start()
```

`src/main.ts` is a thin standalone entry that calls the **same**
`bootstrap`/`mount` lifecycles directly, mounting into the `#app` element
declared in `index.html`. This lets the MFE run on its own today
(`pnpm dev`/`pnpm build`) while remaining drop-in compatible with a future
single-spa root config — no changes to `single-spa.ts` would be needed, only
how it's loaded.

> **Note:** for production consumption by a single-spa root config, the build
> would typically be configured to emit a SystemJS module (`format: 'system'`)
> from `src/single-spa.ts` instead of (or in addition to) the standalone
> `index.html` build. That build target isn't wired up yet since there's no
> root config to consume it - it's the natural next step when this MFE is
> added to a multi-app shell.

## Getting started

### Prerequisites

- Node.js 20+ and [pnpm](https://pnpm.io/)
- The [Reservation Management API](../../REST_API/Reservation-Management-API)
  running locally (see its `QUICKSTART.md`)
- An Auth0 tenant configured for Authorization Code + PKCE (see
  [AUTHENTICATION.md](../../REST_API/Reservation-Management-API/AUTHENTICATION.md)
  in the API repo)

### Setup

```bash
pnpm install
cp .env.example .env.local
```

Edit `.env.local`:

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Base URL of the Reservation API. Use `https://localhost:7071` for `dotnet run` (Kestrel HTTPS dev profile), or `http://localhost:8080` for `docker compose up` (the container only serves plain HTTP) |
| `VITE_AUTH0_DOMAIN` | Your Auth0 tenant domain, e.g. `dev-reservation-api.us.auth0.com` |
| `VITE_AUTH0_CLIENT_ID` | Client ID of an Auth0 **Single Page Application** |
| `VITE_AUTH0_AUDIENCE` | API identifier configured in Auth0, e.g. `https://reservation-api/` |
| `VITE_AUTH0_REDIRECT_URI` | Must match the dev URL and be in Auth0's Allowed Callback URLs / Web Origins / Logout URLs, e.g. `http://localhost:5173` |

### Scripts

```bash
pnpm dev         # start the Vite dev server at http://localhost:5173
pnpm build       # type-check (vue-tsc) and build for production into dist/
pnpm preview     # preview the production build locally
pnpm test        # run Vitest unit tests once
pnpm test:watch  # run Vitest in watch mode
pnpm typecheck   # vue-tsc type checking only
```

## Connecting to the .NET API

All API calls go through `src/api/httpClient.ts`, an Axios instance whose
`baseURL` is `import.meta.env.VITE_API_BASE_URL`. A request interceptor checks
`useAuth`'s Auth0 client and, if the user is authenticated, attaches
`Authorization: Bearer <access_token>` (refreshed silently as needed via
`getTokenSilently`).

### Customer ID pre-fill via `/api/v1/auth/me`

After login, `useAuth` calls `GET /api/v1/auth/me` (`src/api/auth.ts`) and
exposes the result as `currentUser`. `App.vue` watches `currentUser` and, if
the Customer ID field is still empty, pre-fills it from `currentUser.userId`:

- For the custom JWT scheme, `userId` (the `sub` claim) is already the
  customer's GUID, so it's used directly.
- For Auth0-issued tokens, `userId` is the Auth0 user identifier (e.g.
  `auth0|abc123`), which is **not** a valid `customerId` GUID. In that case a
  UUID v5 is deterministically derived from it (`src/utils/uuid.ts`), so the
  same Auth0 user always maps to the same `customerId` across sessions.

The field stays editable either way, so it can be overridden manually.

### CORS

The Reservation API's `Program.cs` already registers a permissive
`DevelopmentPolicy` (`AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader()`)
that is applied **only when `ASPNETCORE_ENVIRONMENT=Development`**. Running
the API in Development mode and this MFE's dev server on `http://localhost:5173`
should work with **no backend changes**.

If the API is run in a non-Development environment (or the dev policy is
tightened later), add an explicit policy that allows this app's origin, e.g.:

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("ReservationMfe", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// ...

app.UseCors("ReservationMfe");
```

This is a **follow-up only** - no backend changes have been made as part of
this project.

## Testing

Vitest + `@vue/test-utils` cover:

- `src/composables/__tests__/useReservations.spec.ts` - fetch/create/confirm/cancel
  state transitions and error handling, with the API module mocked
- `src/auth/__tests__/useAuth.spec.ts` - session initialization, redirect
  callback handling, login/logout, `/api/v1/auth/me` loading, and the
  username/password (JWT) sign-in + restore paths, with the Auth0 client and
  API module mocked
- `src/auth/__tests__/jwtSession.spec.ts` - JWT session save/read, access-token
  expiry vs. session/refresh-token retention, and clear
- `src/auth/__tests__/jwtRefresh.spec.ts` - silent token refresh: rotation,
  failure handling, and single-flight de-duplication
- `src/components/__tests__/CredentialsForm.spec.ts` - sign-in vs register
  fields and the submit payload
- `src/components/__tests__/ReservationList.spec.ts` - loading/error/empty
  states and confirm/cancel emits per reservation status
- `src/components/__tests__/ReservationCreateForm.spec.ts` - form validation
  and submit payload shape
- `src/components/__tests__/ReservationCard.spec.ts` - per-status actions and
  confirm/cancel emits
- `src/components/__tests__/StatusBadge.spec.ts` - status label and modifier
  class mapping
- `src/views/__tests__/ReservationsView.spec.ts` - status filtering, search and
  the no-matches state
- `src/composables/__tests__/useToasts.spec.ts` - queueing, auto-dismiss and
  manual dismissal
- `src/utils/__tests__/uuid.spec.ts` - deterministic UUID v5 derivation used
  for the customer id pre-fill

Run with `pnpm test`.
