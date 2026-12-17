<<<<<<< HEAD
# YYJCPL Admin Panel – Web

The responsive web version of the YYJCPL admin app. One React app serves phones, tablets and desktops in the browser. It contains the **frontend only**: the backend APIs are added later by the backend developer.

**Stack:** React 18 · TypeScript · Vite · Tailwind CSS · React Router · Axios · Recharts · Lucide icons · React Hook Form + Zod

## Run it

```bash
cd admin-web
npm install
cp .env.example .env      # then edit the values
npm run dev               # http://localhost:5173 (also reachable from a phone on the same Wi-Fi)
npm run build             # type-check + production build into dist/
npm run preview           # serve the production build
```

**Preview mode.** Set `VITE_USE_SAMPLE_DATA=true` to show static sample data from `src/services/sample-data/`. Sign in with `admin@yyjcpl.com` / `Admin@123`. While this mode is on, a "Sample data" pill appears in the top bar.

## Environment variables

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | API base path. Use `/api` with the development proxy, or a full API URL when CORS is configured. |
| `VITE_API_PROXY_TARGET` | Development-only backend origin used by Vite to proxy `/api` requests. |
| `VITE_API_TIMEOUT_MS` | Request timeout (default 20000) |
| `VITE_USE_SAMPLE_DATA` | `true` uses sample data; `false` calls the real API |

## Folder structure

```
src/
├── assets/
├── components/
│   ├── common/     Button, Badge/StatusBadge, Card, StatCard, Modal, ConfirmDialog, Tabs,
│   │               DropdownMenu, DescriptionList, Avatar, Loading/Empty/Error states, Can
│   ├── layout/     AdminLayout (sidebar + drawer + topbar), AuthLayout, PageHeader
│   ├── tables/     DataTable (table ≥768px, cards on phones), Pagination, FilterBar
│   ├── forms/      Input, PasswordInput, Select, Textarea, Checkbox, Switch, SearchInput, DateRangeFilter
│   └── charts/     ChartCard, TrendChart (area/bar), DonutChart, palette
├── pages/          auth, dashboard, job-seekers, recruiters (incl. block/unblock), jobs,
│                   verification (candidates), placements, locations (branch/state/city),
│                   complaints, notifications, reports, subscriptions (revenue)
├── routes/         router, guards (auth + permission), paths
├── services/       apiClient (Axios), endpoints, request helper, one *.service.ts per module
│   └── sample-data/  ⚠️ preview data only – delete once all APIs are connected
├── hooks/          useApiQuery, useApiMutation, useListParams (URL-synced filters), useMediaQuery…
├── context/        AuthContext (session, permissions), ToastContext
├── types/          API response / request interfaces
├── config/         env, app constants, sidebar navigation
└── utils/          formatting, errors, validation schemas, status → badge mapping, downloads
```

## Responsive behaviour

| Width | Navigation | Tables | Dashboard cards |
|---|---|---|---|
| ≥ 1024px (laptop/desktop) | Full sidebar, collapsible to icons | Full table | 3 per row |
| 768–1023px (tablet) | Icon sidebar, expandable | Table (low-priority columns hidden, actions pinned right) | 3 per row |
| < 768px (phone) | Hamburger → slide-in drawer | One card per row | Stacked |

Modals open as bottom sheets on phones. Inputs use 16px text on phones, so iOS doesn't zoom in when a field is focused. Touch targets are at least 40px.

## Connecting the backend (for the backend developer)

1. **Endpoints:** every path lives in `src/services/endpoints.ts`.
   - Paths marked ✅ are already used by the mobile apps.
   - Paths marked ⚠️ are placeholders. Replace them with the real paths.
2. **Response shapes:** the UI types are in `src/types/`. If the API returns different field names, map them in the third argument of `apiRequest(config, sample, map)` inside that module's service file. No component changes are needed.
3. **Pagination:** `toPaginated()` already accepts these response shapes:
   - `{ items, total }`
   - Spring's `{ content, totalElements, number, size }`
   - `{ data: [], meta: { total } }`
   - `{ results, count }`

   List calls send `page`, `pageSize`, `search`, `dateFrom`, `dateTo` and the filter fields as query params.
4. **Auth:**
   - Login calls `POST /admin/auth/login`. The session token is read from `token` or `accessToken`.
   - Only `ADMIN` / `SUPER_ADMIN` roles are let in.
   - The token is sent as `Authorization: Bearer …`.
   - A 401 response signs the admin out.
   - If the user object includes `permissions: ["jobs.approve", …]`, menus and buttons follow them. Without that field, an ADMIN gets full access.
5. **Errors:** `{ message }`, `{ error }` and field errors (`{ errors: { field: msg } }` or `[{ field, message }]`) are shown automatically.
6. **Exports:** `GET …/reports/:type/export?format=csv|xlsx|pdf` should return a file. The file name is taken from `Content-Disposition`.
7. **Go live:** set `VITE_USE_SAMPLE_DATA=false`. Once nothing references `src/services/sample-data/` any more, delete that folder.
=======
# Yyjcpl_AdminPanel
YYJCPL Jobs is a React Native mobile app connecting candidates and recruiters, with role-based workflows for job discovery, applications, candidate search, shortlisting, and interview management
>>>>>>> 9dd35933b81d0c95e74c50b35aaee741c956afdb
