# Strategic Planner SaaS

A full-stack SaaS Strategic Planner web application for small business strategic consulting in Portuguese.

## Architecture

- **Frontend**: React + Vite (`artifacts/strategic-planner/`) at preview path `/`
- **Backend**: Express 5 API server (`artifacts/api-server/`) at `/api`
- **Database**: PostgreSQL with Drizzle ORM (`lib/db/`)
- **API Contract**: OpenAPI 3.0 spec (`lib/api-spec/openapi.yaml`) + Orval codegen
- **UI**: shadcn/ui + TailwindCSS v4 + Radix UI + Recharts + Framer Motion

## Running the App

- Frontend: workflow `artifacts/strategic-planner: web` on PORT env
- API: workflow `artifacts/api-server: API Server` on port 3000
- API routes are proxied via Vite's `/api` proxy

## Database Schema (`lib/db/src/schema/index.ts`)

| Table | Description |
|-------|-------------|
| `companies` | Company registration |
| `mission_vision_values` | MVV per company |
| `swot_items` | SWOT (strengths, weaknesses, opportunities, threats) |
| `strategies` | FO/FA/DO/DA strategies auto-generated from SWOT |
| `objectives` | Strategic objectives by area |
| `kpis` | KPI definitions with targets and progress |
| `kpi_library` | Pre-seeded KPI templates by sector (~50 entries) |
| `okrs` | OKRs with key results |
| `key_results` | Individual key results linked to OKRs |
| `action_plans` | 5W2H action plans |
| `pdca_cycles` | PDCA (Plan/Do/Check/Act) cycles |

## Key Features

1. **Company Management** — Register companies with sector, size, location
2. **Mission, Visão e Valores** — Define organizational identity
3. **Análise SWOT** — 2x2 matrix with Forças/Fraquezas/Oportunidades/Ameaças
4. **Motor Estratégico** — Auto-generates FO/FA/DO/DA strategies by crossing SWOT items
5. **Objetivos Estratégicos** — By area (Marketing, Operações, Logística, RH, Finanças)
6. **KPIs** — With targets, progress tracking, and status (on_track/at_risk/off_track)
7. **Biblioteca de KPIs** — 50+ pre-seeded templates across 7 sectors (varejo, serviços, indústria, tecnologia, agronegócio, saúde, construção) with "Importar" functionality
8. **OKRs** — Objectives + Key Results with progress tracking
9. **Planos de Ação** — 5W2H: What, Why, Who, Where, When, How, How Much
10. **PDCA** — Plan/Do/Check/Act continuous improvement cycles
11. **Dashboard Estratégico** — Score 0-100, radar chart by area, KPI health, alerts
12. **Relatório Estratégico** — Auto-generated executive report with PDF/print

## API Routes (`artifacts/api-server/src/routes/index.ts`)

- `GET/POST /api/companies`
- `GET/PUT/DELETE /api/companies/:id`
- `GET/PUT /api/companies/:id/mission-vision-values`
- `GET/POST/PUT/DELETE /api/companies/:id/swot`
- `GET/POST /api/companies/:id/strategies` + `POST /api/companies/:id/strategies/generate`
- `GET/POST/PUT/DELETE /api/companies/:id/objectives`
- `GET/POST/PUT/DELETE /api/companies/:id/kpis` + PATCH progress
- `GET /api/kpi-library` + `POST /api/kpi-library/:id/import/:companyId`
- `GET/POST/PUT/DELETE /api/companies/:id/okrs` + key results CRUD
- `GET/POST/PUT/DELETE /api/companies/:id/action-plans`
- `GET/POST/PUT/DELETE /api/companies/:id/pdca`
- `GET /api/companies/:id/dashboard`
- `GET /api/companies/:id/report`

## Frontend Pages (`artifacts/strategic-planner/src/pages/`)

- `companies.tsx` — Company list with card grid
- `company-dashboard.tsx` — Dashboard with score, radar chart, alerts
- `mission-vision.tsx` — MVV form
- `swot.tsx` — SWOT 2x2 matrix
- `strategies.tsx` — Motor Estratégico with auto-generate
- `objectives.tsx` — Objectives by area
- `kpis.tsx` — KPI tracking with progress updates
- `kpi-library.tsx` — KPI library browser with import
- `okrs.tsx` — OKR management
- `action-plans.tsx` — 5W2H action plans
- `pdca.tsx` — PDCA cycles
- `report.tsx` — Strategic report with print/PDF

## Styling

- Navy sidebar (`--sidebar: 222 47% 14%`) with blue highlights (`--primary: 217 91% 60%`)
- Light background (`--background: 220 20% 97%`)
- Print styles hide sidebar for PDF reports
- Dark mode supported
