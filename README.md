# Reservation MFE

A Vue 3 + TypeScript micro-frontend for the [Reservation Management API](../../REST_API/Reservation-Management-API),
built with Vite, the Composition API, Auth0 (Authorization Code + PKCE), and
[`single-spa-vue`](https://github.com/single-spa/single-spa-vue). It can run
standalone (as it does today) or be registered as an application inside a
single-spa root config.

## Features

- List a customer's reservations (`GET /api/v1/reservations?customerId=`)
- Create a reservation (`POST /api/v1/reservations`)
- Confirm a reservation (`POST /api/v1/reservations/{id}/confirm`)
- Cancel a reservation (`POST /api/v1/reservations/{id}/cancel`)
- Auth0 login via Authorization Code + PKCE, with the access token attached
  as a `Bearer` header on every API call
- Customer ID field is pre-filled from `GET /api/v1/auth/me` when the
  authenticated user's `userId` is a valid GUID (still editable manually)

## Project structure

```
src/
├── api/
│   ├── auth.ts               # GET /api/v1/auth/me
│   ├── httpClient.ts        # Axios instance; attaches Auth0 access token
│   └── reservations.ts      # Typed wrappers for the reservation endpoints
├── auth/
│   ├── auth0-client.ts       # Shared Auth0 SPA client (PKCE)
│   └── useAuth.ts             # Composable: login/logout/session state, current user
├── composables/
│   └── useReservations.ts     # List/create/confirm/cancel state + API calls
├── components/
│   ├── AuthPanel.vue            # Login/logout button + user info
│   ├── ReservationCreateForm.vue
│   └── ReservationList.vue
├── types/
│   ├── auth.ts                  # CurrentUser type (GET /api/v1/auth/me response)
│   └── reservation.ts          # Shared DTO types matching the API contracts
├── App.vue                      # Root component wiring everything together
├── single-spa.ts                 # single-spa-vue lifecycle exports (bootstrap/mount/unmount)
└── main.ts                       # Standalone entry point (calls the lifecycles above)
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
  callback handling, login/logout, and `/api/v1/auth/me` loading, with the
  Auth0 client and API module mocked
- `src/components/__tests__/ReservationList.spec.ts` - loading/error/empty
  states and confirm/cancel emits per reservation status
- `src/components/__tests__/ReservationCreateForm.spec.ts` - form validation
  and submit payload shape
- `src/utils/__tests__/uuid.spec.ts` - deterministic UUID v5 derivation used
  for the customer id pre-fill

Run with `pnpm test`.
