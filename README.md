# Chasescroll Event & Marketplace Platform

## 1. Project Overview
Chasescroll Event & Marketplace (`eventproject`) is a Next.js App Router web application for discovering, creating, and managing **Events**, **Fundraising** campaigns, and the **Kiosk / Marketplace** hub (Products, Rentals, and Business Services — including orders, receipts, bookings, reviews, shipping addresses, and Paystack checkout).

---

## 2. Tech Stack
- **Framework**: Next.js 16 (App Router) & React 19 + TypeScript 5
- **UI & Styling**: Chakra UI v3 (`@chakra-ui/react`), Tailwind CSS v4, `react-icons`, `iconsax-react`
- **Data Fetching & Caching**: TanStack React Query v5 (`@tanstack/react-query`) & Axios (`src/lib/httpService.ts`)
- **State Management**: Zustand (`src/store/`)
- **Forms & Validation**: Formik + Yup + shared custom form primitives (`src/components/shared/custom/`)
- **Payments & Media**: `react-paystack`, `heic2any` + HTML5 Canvas JPEG compression
- **Testing**: Vitest 5, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, MSW v2 (`msw`), `@vitest/coverage-v8`
- **Linting**: ESLint 9 (flat config) + `eslint-config-next` + `eslint-plugin-check-file`

---

## 3. Getting Started

### Install dependencies
```bash
npm install
```

### Environment variables
Copy `.env.example` to `.env` and populate the values (variable names only; never commit secrets):
- `NEXT_PUBLIC_BASE_URL`
- `NEXT_PUBLIC_RESOURCE_URL`
- `NEXT_PUBLIC_AWS_BASE_URL`
- `NEXT_PUBLIC_WEBSITE_DOMAIN`
- `NEXT_PUBLIC_LANDINGPAGE_URL`
- `NEXT_PUBLIC_DASHBOARDPAGE_URL`
- `NEXT_PUBLIC_SHAREPAGE_URL`
- `NEXT_PUBLIC_EVENTPAGE_URL`
- `NEXT_PUBLIC_PAYSTACK_KEY`
- `NEXT_PUBLIC_STRIPE_KEY`
- `NEXT_PUBLIC_GOOGLE_API_KEY`
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
- `NEXT_PUBLIC_GOOGLE_CLIENT_SECRET`
- `NEXT_PUBLIC_AWS_REGION`
- `NEXT_PUBLIC_AWS_BUCKET_NAME`
- `NEXT_PUBLIC_AWS_ACCESS_KEY`
- `NEXT_PUBLIC_AWS_SECRET_KEY`
- `NEXTAUTH_SECRET`
- `NEXT_PUBLIC_SECRET`

### Commands
```bash
npm run dev            # Start local dev server on port 5080 (Turbopack)
npm run build          # Production build
npm run start          # Start production server on port 5080
npm run lint           # Run ESLint (includes URL & camelCase checks)
npm test               # Run Vitest unit tests once
npm run test:watch     # Run Vitest in watch mode
npm run test:coverage  # Run Vitest with V8 coverage report
```

---

## 4. Folder Structure
```
src/
  app/                      # Next.js App Router routes (thin entrypoints)
  constants/                # App-wide constants; urls.ts is the single source of all URLs
  features/                 # Feature-sliced modules (camelCase)
    createEvent/            # Event creation & draft/edit screens
    createFundraising/      # Fundraising creation & collaborator management
    eventDetails/           # Event detail, tickets, scanner, collaborators
    events/                 # Event listing, cards, filters
    fundraising/            # Fundraising listing & cards
    fundraisingDetails/     # Fundraising detail & donations
    kiosk/                  # Kiosk, Rental, Service & Marketplace feature
      api/                  # React Query keys + typed Axios functions using urls.ts
      components/           # Presentational UI components
      hooks/                # Stateful hooks (state, queries, mutations, handlers)
      utils.ts              # Pure helper functions (no React)
      index.ts              # Public feature barrel export
    map/                    # Map view, search, directions
    pr/                     # PR & affiliate promotion components
    share/                  # QR code, share link, and in-app share modals
  components/               # Shared reusable UI, layout, and providers
    custom/                 # Upgraded camelCase form/UI components (CustomInput, CustomSelect, etc.)
    dashboardLayout/        # App shell, navbar, sidebar, ProductTab
    provider/               # Root providers (React Query, Chakra, RootModalHost)
    shared/                 # Shared widgets & backwards-compatible re-exports
    ui/                     # Chakra UI theme & toaster primitives
  lib/                      # Configured API client (httpService.ts), bus, image conversion
  hooks/                    # Shared app-wide hooks only (useAuth, useFetchData, useGetUser, useInfiniteScroller, useNotificationHook, usePayStack, useTheme)
  store/                    # Global Zustand stores (useKioskStore, useProductStore, useRootModalStore, etc.)
  types/                    # Global TypeScript models & interfaces
  utils/                    # Shared pure utility functions + utils.test.ts
  test/                     # Vitest setup, renderWithProviders, MSW server/handlers, fixtures
  svg/                      # SVG icon library
```

---

## 5. Architecture & Conventions

### The Hook Rule
- **Components are presentational**: they receive data and callbacks and render JSX only — no `useState`, `useEffect`, API calls, or business logic inside feature component files.
- **All logic lives in custom hooks** (`use<Thing>.ts`) that return a typed object of state, derived values, and handlers.
- **Pure logic with no React** goes in `utils.ts`.

```tsx
// src/features/kiosk/hooks/useReviews.ts
export function useReviews({ typeId, reviewType }: UseReviewsParams) {
  // state, useQuery, useMutation, validation, handlers
  return { reviews, isLoading, rating, setRating, description, setDescription, isSubmitting, handleSubmit };
}

// src/features/kiosk/components/reviewsSection.tsx
export function ReviewsSection({ typeId, reviewType }: ReviewsSectionProps) {
  const { reviews, isLoading, rating, setRating, description, setDescription, isSubmitting, handleSubmit } =
    useReviews({ typeId, reviewType });
  return (/* JSX only */);
}
```

### File Size Limits
- Components: **<= 150 lines** (one component per file)
- Hooks: **<= 120 lines** (one exported hook per file)
- Utils / API files: **<= 150 lines**
- Test files: **<= 200 lines**
- **Exception**: `src/constants/urls.ts` is exempt so every URL remains in one centralized file.

### Import Order & Path Aliases
1. External packages (`react`, `@chakra-ui/react`, `@tanstack/react-query`)
2. `@/` path aliases (`@/constants/urls`, `@/features/...`, `@/components/...`)
3. Relative imports (`./utils`, `../api/kioskApi`)
4. Type-only imports (`import type { ... }`)

Use `index.ts` barrels at the feature root (`src/features/<name>/index.ts`), not inside nested `components/` folders.

---

## 6. URLs (`src/constants/urls.ts`)
Every URL in the application lives in **`src/constants/urls.ts`**:
- **`BASE_URLS`**: Validated once from `NEXT_PUBLIC_*` environment variables (`API`, `IMAGE`, `AWS_RESOURCE`, `DASHBOARD`, `EVENT_PAGE`, `LANDING`, `SHARE`, `WEBSITE`).
- **`API_ENDPOINTS`**: Alphabetically grouped resource endpoints relative to `BASE_URLS.API` (`ADDRESSES`, `AUTH`, `BOOKINGS`, `BUSINESS_SERVICE`, `EVENTS`, `FUNDRAISING`, `ORDERS`, `PAYMENTS`, `PRODUCTS`, `RECEIPTS`, `RENTALS`, `REVIEWS`, `USERS`, etc.).
- **`ROUTES`**: Internal Next.js App Router paths (`EVENTS`, `FUNDRAISING`, `KIOSK`, `RENTAL`, `SERVICE`).
- **`EXTERNAL_LINKS`**: Cross-app dashboard, landing, share, and Google Maps directions URLs.
- **Helpers**: `buildUrl(path, query)` (skips `undefined`/`null`/`""`), `assetUrl(path)`, and `requiredEnv(value, name)`.

### Adding a Static or Dynamic URL
```ts
// Static
PRODUCTS: {
  SEARCH: "/products/search",
}

// Dynamic (always encode params)
PRODUCTS: {
  UPDATE: (id: string) => `/products/${encodeURIComponent(id)}`,
}
```

### Usage
- `src/lib/httpService.ts` sets `baseURL: BASE_URLS.API`.
- Feature `api/` files call `httpService.get(API_ENDPOINTS.PRODUCTS.SEARCH)`.
- Hooks navigate via `router.push(ROUTES.KIOSK.HUB("mykiosk"))`.
- MSW handlers and unit tests import `BASE_URLS` and `API_ENDPOINTS` directly from `@/constants/urls`.
- **ESLint enforcement**: `eslint.config.mjs` includes a `no-restricted-syntax` rule blocking hardcoded `http://`, `https://`, `mailto:`, and `ws://`/`wss://` literals outside `src/constants/urls.ts`, `src/test/**`, and `src/svg/**`.

---

## 7. Naming Conventions
All new files and folders use **camelCase**. Exported components and types remain **PascalCase**; hooks and functions use **camelCase**; constants use **UPPER_SNAKE_CASE**.

| Thing | File / Folder | Export |
|---|---|---|
| Component | `reviewsSection.tsx` | `ReviewsSection` |
| Hook | `useReviews.ts` | `useReviews` |
| Util | `utils.ts` | `normalizeCategoryList` |
| URLs | `urls.ts` | `BASE_URLS`, `API_ENDPOINTS`, `ROUTES`, `EXTERNAL_LINKS` |
| Feature folder | `features/kiosk/` | `index.ts` |
| Test | `reviewsSection.test.tsx` | n/a |

**Exceptions (do not rename)**: Next.js reserved files (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `route.ts`), dynamic route segments in `src/app/` (`[slug]`), and root config files (`next.config.ts`, `vitest.config.ts`, `eslint.config.mjs`).

**Safe renaming on macOS / Windows**:
```bash
git mv OldName.tsx oldName.tmp.tsx && git mv oldName.tmp.tsx oldName.tsx
```

---

## 8. Testing
Tests live beside the source file as `<fileName>.test.ts(x)` and run via Vitest + React Testing Library + MSW v2.

- **Run tests**: `npm test` or `npm run test:watch`
- **Run coverage**: `npm run test:coverage` (target: **>= 80% lines** on `constants/urls.ts`, `features/**/hooks/`, `features/**/api/`, and `utils.ts`)
- **Providers**: Use `renderWithProviders` and `renderHookWithProviders` from `src/test/renderWithProviders.tsx` (fresh `QueryClient` with retries disabled + Chakra UI provider).
- **HTTP mocking**: Add default handlers in `src/test/mocks/handlers.ts` using `BASE_URLS` + `API_ENDPOINTS`, and override per test with `server.use(...)`.

### Example Hook Test
```ts
import { act, waitFor } from "@testing-library/react";
import { renderHookWithProviders } from "@/test/renderWithProviders";
import { useReviews } from "./useReviews";

it("submits a review and resets the form on success", async () => {
  const { result } = renderHookWithProviders(() =>
    useReviews({ typeId: "prod-1", reviewType: "PRODUCT" })
  );
  await waitFor(() => expect(result.current.isLoading).toBe(false));
  act(() => result.current.setDescription("Great item"));
  act(() => result.current.handleSubmit());
  await waitFor(() => expect(result.current.description).toBe(""));
});
```

---

## 9. Adding a New Feature
1. Create `src/features/<featureName>/` (camelCase) with `api/`, `components/`, `hooks/`, `utils.ts`, and `index.ts`.
2. Add all endpoints, routes, and external links to `src/constants/urls.ts` and cover dynamic builders in `src/constants/urls.test.ts`.
3. Add typed API functions in `api/<feature>Api.ts` and query keys in `api/queryKeys.ts`.
4. Implement logic in `hooks/use<Feature>.ts` and keep UI components in `components/` presentational (`<= 150` lines).
5. Wire a thin Next.js route in `src/app/.../page.tsx` that renders the feature screen.
6. Add MSW handlers/fixtures in `src/test/` and co-located `*.test.ts(x)` tests.
7. Run `npx tsc --noEmit`, `npm run lint`, and `npm run test:coverage`.

---

## 10. Known Exceptions / TODOs
- **Pre-existing TypeScript errors in untouched files**: `next.config.ts` (`eslint` key in Next 16), `src/features/createEvent/components/communityFunnel/createCommunity.tsx`, and `src/features/createEvent/components/communityFunnel/getCommunityFunnel.tsx` have 5 pre-existing TS errors unrelated to this refactor.
- **Large legacy files (`src/svg/index.tsx` at 4,877 lines, `addCollaborator.tsx`, `updateCollaborators.tsx`, `getBookings.tsx`, `getReceipt.tsx`)**: Moved into their target `src/features/` folders with camelCase filenames; internal hook extraction and sub-component splitting can be done incrementally.
- **Bug discovered during testing**: `isDateInPast` in `src/utils/isPast.ts` uses `new Date(date) > new Date()` (inverted comparison — returns `false` for past dates and `true` for future dates). Documented with a skipped test (`// BUG:`) in `src/utils/utils.test.ts` rather than changing behavior silently.
