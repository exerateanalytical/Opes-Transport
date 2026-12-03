# Single-Company Interurban Transport ERP — Master Build Specification

**TRANSPORT-ERP-SRS-001 | v1.0.0 | 2026-12-03**

> Give this entire document to the implementation agent as the master build prompt. The JSON companion is the canonical machine-readable representation. Do not interpret this as a completed software repository or production certification.

## Identity

- **Document id:** TRANSPORT-ERP-SRS-001
- **Title:** Single-Company Interurban Transport ERP — Master Build Specification
- **Version:** 1.0.0
- **Date:** 2026-12-03
- **Status:** Implementation specification; code not yet built or independently validated
- **Product name:** Transport ERP (working name; operator branding configurable)
- **Target:** One legal transport operator per deployment; any number of its own branches, depots, terminals and counters. Cameroon-first, configurable for another jurisdiction.
- **Normative language:** MUST = required; SHOULD = default unless documented exception; MAY = optional. This document and its JSON representation are equivalent; JSON is canonical for automation.
### Scope boundary

- One company, one authoritative production database, one operator brand, no multi-company marketplace, tenant registry, cross-operator settlement or aggregator commissions.
- Support vehicles (buses, minibuses, cars, trucks), company travel cards, employee identity cards (optional printable identification, no access by visual ID alone) and fuel cards.
- All 45 modules must be implemented; do not silently reduce scope. Public booking website, responsive ERP/agency POS, employee/driver/logistics/workshop/boarding workspaces, customer PWA and native customer/crew companion apps.
- Multiple agencies are branches of this single legal operator. Branches can operate independently within assigned scope, not financially independent legal tenants.
- No AI service is required in production. AI Studio is a development environment, not an operational dependency.
- Optional: customer mobile app store publication, dedicated hardware adapters, GTFS export, card printer, offline edge deployment where contracted; implement adapter contracts and fail closed when disabled.


## Builder directive

- **Instruction:** Act as principal software architect, senior Java/Spring engineer, database engineer, product designer, QA/security engineer and DevOps engineer. Build the complete source repository, not a proposal or a static prototype. Treat all sections, page IDs, workflows, tests and data invariants as implementation requirements.
### Non negotiable

- Production API is Java 21 LTS + Spring Boot + PostgreSQL. Never substitute Firebase/Firestore/Supabase, Node.js, Python, mock APIs or browser storage as the business backend. A Node server may only serve the frontend or proxy HTTP to the Java API; it owns no business state.
- Do not use an LLM to calculate fares, allocate seats, authorize dispatch, post accounting, validate payments or make payroll decisions. Deterministic server-side business rules only.
- Generate backend/, web/, mobile/, edge/, contracts/, infra/, docs/, tests/ and a requirement-traceability register. Implement migrations, DTOs, validators, domain services, command handlers, repositories, controllers, real frontend calls, tests and reproducible deployment.
- For every page: implement responsive layout, loading/error/empty/forbidden/offline states, all listed actions, forms with validation, live API, accessibility and correct role-specific navigation. No dead buttons, fake charts, hardcoded totals, blank modules, lorem ipsum or TODO-only endpoints.
- Any unknown provider, law, tax rate, safety threshold or actual operator data must be configurable, explicitly unverified, and block only the impacted production feature until approved. Demo data is clearly synthetic and isolated. Do not invent credentials or legal facts.
- Generate full repository files, not just a summary; build/run tests and preserve results. Never report tests as passed unless actually executed. Continue in dependency phases and stop release if a gate fails.
- AI Studio Build mode may preview React through a Node runtime. If Java/PostgreSQL cannot run there, create full backend source, migrations, Docker and CI anyway; use a clearly labeled development preview only, and export repository for Java execution. Do not misrepresent a frontend preview as a working production ERP.
- Do not auto-deploy with real data, real payment keys or live messages. Start local demo using sandbox adapters; external integrations require explicit approved credentials.
- Use no glowing effects, glassmorphism, neon, gradients, mismatched colors, excessive shadows, emoji navigation or decorative icons. Follow design tokens and accessibility tests.

### Execution protocol

- Read entire JSON/Markdown before editing; emit scope inventory and traceability matrix from M01-M45 and platform requirements.
- Create repo scaffold, architecture decision records (ADRs), source/target contract generation, backend build, database migrations, role/permission baseline and CI.
- Implement vertical slices in dependency phases; complete backend, frontend, API tests and negative tests for each; no wholesale stub generation.
- Maintain docs/build-status.json with per-requirement states NOT_STARTED/IMPLEMENTED/TESTED/FAILED/BLOCKED, evidence path, commit SHA and failure reason. Never mark blocked tests passed.
- Use supplied entities as minimum normalized logical schema; resolve actual types, nullability, explicit FK targets, enum transitions and indexes in checked-in schema dictionary. For unresolved references use owning-module stable ID or reviewed typed resource reference, not loose strings.
- Run Maven verification against actual PostgreSQL Testcontainers, frontend typecheck/build/unit/E2E, native builds, migration upgrade/restore checks, dependency/secret/SAST scans, and traceability validation.
- Deliver repo ZIP or GitHub export with README, setup commands, demo users/seed, OpenAPI, operations and security runbooks, tests and honest known limitations.


## Architecture

- **Pattern:** Domain-driven modular monolith initially; 45 functional modules grouped into bounded contexts, one deployable central Spring Boot API plus independently scalable worker and optional branch edge. Not 45 microservices.
### Bounded contexts

#### Organization identity

- M02
- M12
- M29
- M45

#### Transport supply

- M03
- M04
- M05
- M06
- M21
- M22
- M23
- M25
- M26
- M39
- M40

#### Commerce

- M07
- M08
- M09
- M10
- M11
- M13
- M14
- M15
- M41
- M42

#### Logistics

- M16
- M17
- M18
- M19
- M20

#### Resources

- M24
- M27
- M28
- M30
- M31
- M35
- M36
- M37
- M38

#### Finance

- M32
- M33
- M34

#### Governance reporting

- M01
- M43
- M44


### Module boundaries

- Package by bounded context/module with domain, application (commands/queries), infrastructure, api. Domain no Spring MVC, HTTP or JPA-specific dependency where practical.
- Module dependency lists in module records are business relationships, not permission to create cyclic Java dependencies. Resolve cycles using public application ports, orchestration services and domain events. Use ArchUnit and compatible Spring Modulith verification or explicit architectural tests.
- Owning module is sole writer to its tables. Cross-module reads via typed public interfaces or authorized projections; no direct mutation of other schemas. Orchestrate atomic seat+booking+cash/verified payment+ticket issuance inside one DB transaction using public ports. External I/O outside DB transactions.
- PostgreSQL is system of record. Redis for non-authoritative cache/rate limit, PostGIS for geometry, durable transactional outbox/inbox; no Kafka required for first deployment. Optional broker later via outbox, not as prerequisite.
- Prefer straightforward synchronous transactions for hard invariants; async for notifications, exports, GPS projections, reconciliation retries and accounting event processing if posting not in the originating transaction. Mandatory posting failures visible and block closure.
- Read models for dashboards only, visibly timestamped; aggregate writes require optimistic version or row locks. Never rely on cache for availability or authorization.
- API gateway/reverse proxy same-origin routes public web and /api; external provider callbacks on isolated allowlisted endpoints with signature verification and rate limits. Internal DB/Redis/Keycloak admin not public.
- Separate central and edge trust domains. One authority for each offline seat lease and gate session. Edge is never a writable copy of all central business tables.

### Stack

- **Language:** Java 21 LTS, current supported vendor security patch; Maven Wrapper (Maven 3.9.x compatible).
- **Framework:** Spring Boot 4.2.x (stable 4.2.0 verified at specification date); pin tested patched BOM. If incompatible dependencies, document ADR and use a supported compatible Spring Boot 4.x release; do not change language. Spring MVC, Spring Security OAuth2 resource server/client, Jakarta Validation, Spring Data JPA for ordinary aggregates, JdbcClient or jOOQ for concurrency-critical SQL.
- **Database:** PostgreSQL 18.x (18.7 verified supported at specification date); PostGIS compatible package, btree_gist, Flyway with PostgreSQL module; verify managed-host extensions. Use test and production same major.
- **Api:** REST JSON; OpenAPI 3.1.x stable tooling; RFC 9457 Problem Details; versioned event schemas; optional SSE for realtime notifications (auth, reconnect, scoped event cursor).
- **Web:** React + TypeScript + Vite, React Router, TanStack Query/Table, React Hook Form + Zod, Tailwind CSS or plain CSS variables using exact design tokens; accessible Radix-style components, lucide-react; single responsive web codebase. Static public marketing pages pre-rendered for SEO or SSR where deployment supports it. PWA with explicit offline read cache policy; no authoritative browser store.
- **Native:** React Native + Expo stable mutually compatible SDK, TypeScript, Expo Router, secure token storage; lucide-react-native. Share OpenAPI-generated client, domain display types, translations and tokens; customer/crew/logistics role workspaces; no embedded production secrets.
- **Offline edge:** Optional but complete deployable Java 21 Spring Boot edge service on agency LAN with dedicated PostgreSQL and device identity, local POS PWA. Single local authoritative node per signed lease/gate; no disconnected-device free selling. Optional printer agent via local authenticated device bridge; no unreviewed Electron/desktop replacement.
- **Identity:** Keycloak supported tested version, OIDC authorization code + PKCE, Spring Security; Web HttpOnly Secure SameSite cookie session/BFF or backend-managed server session; mobile system browser auth and secure refresh.
- **Cache:** Redis optional, rate limiting/session cache only; app remains safe when cache fails.
- **Storage:** S3-compatible private object storage (MinIO or managed S3 compatible) with approved licensing/operational review, malware scan (ClamAV or verified service), short-lived signed links.
- **Reporting:** Server-side PDF/receipt templates using tested PDFBox or compatible reporting library, CSV/XLSX through Apache POI, async report jobs, safe fonts for FR/EN; no browser-generated official fiscal document.
- **Maps:** PostGIS + MapLibre with approved tile and routing provider; respect attribution, quotas, geocoding policies; integrate Traccar or equivalent authenticated GPS provider through adapter. No external map keys in source.
- **Observability:** Actuator, Micrometer, OpenTelemetry, Prometheus/Grafana, structured JSON logs, alerting; redact personal data.
- **Tests:** JUnit 5, Testcontainers PostgreSQL, Spring Security tests, ArchUnit, WireMock/provider contract tests, Vitest, React Testing Library, Playwright, axe accessibility, k6 load tests, mobile native build and smoke tests.
- **Infra:** Docker Compose for local and small dedicated production with hardened containers; managed PostgreSQL or secured host with PITR; HTTPS reverse proxy; GitHub Actions CI; Kubernetes only with justified demand. No cloud-provider lock-in.
- **Versions:** Pin exact dependency versions/lockfiles and container digests after compatibility test; record SBOM and vulnerability gate. Do not use floating latest tags. Framework and database choices are design decisions, not guarantees of every dependency combination.

### Repository

#### Root tree

- backend/pom.xml, mvnw, src/main/java/com/operator/transport/{context}/{module}/{domain,application,infra,api}, src/main/resources/db/migration, src/test
- web/package.json, src/{app,features,components,design,api,i18n,auth,offline,tests}, public
- mobile/{app,features,api,design,i18n,tests}, app.config.ts
- edge/pom.xml, src/main, src/test, device provisioning and signed lease validator
- contracts/openapi.yaml, events/*.schema.json, permission-catalog.json, schema-dictionary.json, requirements-traceability.json
- infra/compose.dev.yml, compose.prod.example.yml, Dockerfiles, proxy, keycloak realm template, monitoring, backup scripts
- docs/ADR, setup, operator guide, training, security threat model, compliance register, DR, release-checklist, build-status.json
- tests/e2e, performance, migration, security; .github/workflows/ci.yml; README.md; .env.example; LICENSE decision record

#### Developer commands

- ./mvnw -f backend/pom.xml verify
- npm ci --prefix web && npm run typecheck --prefix web && npm run test --prefix web && npm run build --prefix web
- npm ci --prefix mobile && npm run typecheck --prefix mobile && npm run test --prefix mobile
- ./mvnw -f edge/pom.xml verify
- docker compose -f infra/compose.dev.yml up --build -d
- npm run test:e2e --prefix web
- Run k6 and documented restore rehearsal in staging.
- Generate OpenAPI and typed clients; CI fails on drift, missing requirement IDs, missing tests or unapproved migration edits.

#### Configuration

- APP_ENV, PUBLIC_BASE_URL, API_BASE_URL, DB_URL, DB_USER, DB_PASSWORD_FILE, OIDC_ISSUER, OIDC_CLIENT_ID, OIDC_CLIENT_SECRET_FILE, STORAGE_ENDPOINT, STORAGE_BUCKET, STORAGE_SECRET_FILE, SIGNING_KEY_REF, PAYMENT_PROVIDER_CONFIG_REF, NOTIFICATION_PROVIDER_CONFIG_REF, EDGE_CA_REF, TZ=Africa/Douala, BASE_CURRENCY=XAF, DEFAULT_LOCALE=fr-CM (switch en-CM), DEMO_MODE=false.
- No real values in .env.example. Production bootstrap must fail on demo seed, default credentials, missing mandatory encryption/signing keys or insecure URLs. Separate secret manager/environment injection; rotate without downtime.



## Product surfaces

### Apps

- **Id:** WEB-ERP | **Audience:** All authorized staff | **Route prefix:** /erp | **Description:** Headquarters and branches; all module pages; responsive from 320px to wide desktop.
- **Id:** AGENCY-POS | **Audience:** Cashier and parcel officers | **Route prefix:** /erp/ticketing/pos and /erp/parcels/acceptance | **Description:** Touch/keyboard fast paths, cash drawer, thermal/A4 print, scanner and local edge if enabled.
- **Id:** PUBLIC-WEB | **Audience:** Public and verified customer | **Route prefix:** / | **Description:** Company-only route search, checkout, help, policies and branches, no competitor or marketplace.
- **Id:** CUSTOMER-PWA | **Audience:** Customer and guest | **Route prefix:** /account | **Description:** Installable responsive customer application with tickets, parcel tracking, passes, rewards, account, support.
- **Id:** CREW-WORKSPACE | **Audience:** Drivers/conductors/dispatchers | **Route prefix:** /crew | **Description:** Same API and scoped module workbenches; assigned trips, gate and safety actions; usable when allowed offline.
- **Id:** LOGISTICS-WORKSPACE | **Audience:** Parcel/warehouse/cargo/delivery staff | **Route prefix:** /logistics | **Description:** Scanner-first custody, load plans, delivery proof and exceptions.
- **Id:** WORKSHOP-WORKSPACE | **Audience:** Mechanics and fleet staff | **Route prefix:** /workshop | **Description:** Assigned work orders, fault reports, parts and inspection release.
- **Id:** EMPLOYEE-SELF-SERVICE | **Audience:** Employees | **Route prefix:** /employee | **Description:** Own attendance, leave, claims, payslips and notifications.
- **Id:** NATIVE-MOBILE | **Audience:** Customer/crew/logistics | **Route prefix:** Expo role-aware routes | **Description:** Native Android/iOS clients with real API and secure storage; no duplicated business logic.

### Public pages

- **Route:** / | **Title:** Company home | **Icon:** bus-front | **Components:** Company logo, bilingual header, origin/destination/date/passengers search, quick actions Book ticket / Track parcel / Find branch, service classes, notices and contacts; no fabricated ratings.
- **Route:** /travel/search | **Title:** Search departures | **Icon:** search | **Components:** Only published company trips; stop-to-stop fare, date, class, accessibility, remaining availability, flexible date and loading/empty state.
- **Route:** /travel/:tripId/seats | **Title:** Select seats | **Icon:** armchair | **Components:** Accessible graphical + list mode, board/alight stops, exact price, disabled blocked/occupied seats, selected seat summary, server TTL countdown.
- **Route:** /checkout | **Title:** Passenger details and checkout | **Icon:** ticket | **Components:** Guest or account, traveller list, validated contact, baggage/assistance request, quote breakdown, terms, payment choices, save pending reference, retry inquiry not duplicate order.
- **Route:** /payment/status/:reference | **Title:** Payment status | **Icon:** credit-card | **Components:** Pending/success/failed/expired/review states polled from server; verified ticket link only if issued; clear late-payment instructions.
- **Route:** /booking/lookup | **Title:** Find booking | **Icon:** ticket-check | **Components:** Reference plus one-time verified contact challenge; no direct ID access.
- **Route:** /parcel/send | **Title:** Request parcel quote | **Icon:** package-plus | **Components:** Origin, destination, pieces, dimensions, goods category, sender/recipient contacts, provisional quote and acceptance terms; physical verification required.
- **Route:** /parcel/track | **Title:** Track parcel | **Icon:** package-search | **Components:** Redacted status and coarse location, no personal contact or contents; verified customer detail separately.
- **Route:** /routes | **Title:** Destinations and timetable | **Icon:** route | **Components:** Published route/stop schedules; availability not guaranteed until hold.
- **Route:** /branches | **Title:** Branches and terminals | **Icon:** map-pin | **Components:** Approved addresses, hours, phone, accessibility; map with accessible list.
- **Route:** /travel-cards | **Title:** Travel cards and passes | **Icon:** credit-card | **Components:** Approved products, benefits, price and policy; purchase after verified sign-in.
- **Route:** /help | **Title:** Help centre | **Icon:** headset | **Components:** Search approved articles, contact channels and create case.
- **Route:** /terms | **Title:** Terms and refund policy | **Icon:** file-text | **Components:** Effective-dated operator-approved terms; archive version; no invented legal terms.
- **Route:** /privacy | **Title:** Privacy notice and choices | **Icon:** shield-check | **Components:** Approved notice, rights channel, consent/preferences; no compulsory marketing consent.
- **Route:** /accessibility | **Title:** Accessibility | **Icon:** accessibility | **Components:** Service accommodations, accessible booking alternate, contact and feedback.
- **Route:** /sign-in | **Title:** Sign in | **Icon:** log-in | **Components:** OIDC redirect, account recovery and safe error messages; no custom password storage.

### Account pages

- **Route:** /account | **Title:** Account home | **Icon:** layout-dashboard | **Components:** Upcoming journeys, Buy ticket, Track parcel, Show pass quick actions before recent activity.
- **Route:** /account/bookings | **Title:** My bookings | **Icon:** ticket | **Components:** Own booking list, payment status, cancellation/change request and itinerary.
- **Route:** /account/tickets/:id | **Title:** My ticket | **Icon:** qr-code | **Components:** Signed QR, route/stops, seat, boarding time, print/save accessible ticket, change/refund eligibility.
- **Route:** /account/parcels | **Title:** My parcels | **Icon:** package | **Components:** Verified sent/received parcel history, full allowed tracking, collection instructions, claims.
- **Route:** /account/pass | **Title:** My travel pass | **Icon:** credit-card | **Components:** Digital identifier, entitlements, buy/renew, loss and replacement.
- **Route:** /account/rewards | **Title:** My rewards | **Icon:** award | **Components:** Points ledger, tiers, expiration, available rewards.
- **Route:** /account/profile | **Title:** Profile and preferences | **Icon:** user-round | **Components:** Verified contacts, language, consent, privacy requests and session control.
- **Route:** /account/support | **Title:** My requests | **Icon:** message-square | **Components:** Case list, new request, evidence, replies and status.
- **Route:** /account/notifications | **Title:** Notifications | **Icon:** bell | **Components:** Service messages, preferences, read/unread and contextual link.

### Shared routes

- /erp (role landing and quick actions)
- /erp/search (scoped search)
- /erp/me (profile, preferences and sessions)
- /erp/notifications (inbox)
- /erp/403 (permission denied)
- /erp/404 (not found)
- /erp/offline (limited mode)
- /erp/maintenance (service unavailable)

- **Routing rules:** Workspace routes deep-link into owning module pages using shared components; do not implement duplicate business workflows. Use permission-filtered menus and route guards as UX only, API independently authorizes.

## Design system

- **Direction:** Quiet, professional enterprise application, light default with optional dark mode only after complete contrast audit. White/near-white surfaces, crisp typography, restrained navy brand, no flashy visuals. Operator logo and one tested accent configurable.
### Tokens

- **Font family:** Inter, system-ui, sans-serif; self-host properly licensed fonts; support French accents
#### Font sizes px

- **Caption:** 12
- **Label:** 13
- **Body:** 14
- **Body large:** 16
- **Page title:** 24
- **Section title:** 18
- **Kpi:** 28

- **Line height:** 1.45 body; 1.2 headings
#### Spacing px

- 4
- 8
- 12
- 16
- 20
- 24
- 32
- 40
- 48

#### Radius px

- **Input:** 6
- **Card:** 8
- **Modal:** 12

#### Light colors

- **Background:** #F6F8FA
- **Surface:** #FFFFFF
- **Surface muted:** #EDF2F6
- **Text:** #172B3A
- **Text secondary:** #465A69
- **Border:** #D6DFE7
- **Primary:** #17446B
- **Primary hover:** #123653
- **Primary text:** #FFFFFF
- **Focus:** #245E9B
- **Success text:** #176448
- **Success bg:** #E9F5EF
- **Warning text:** #7A4600
- **Warning bg:** #FFF4DB
- **Danger text:** #A12222
- **Danger bg:** #FCECEC
- **Info text:** #215C91
- **Info bg:** #EAF2FA
- **Disabled text:** #657583
- **Disabled bg:** #E8EDF1

- **Shadow:** None on normal cards. Modal/popover may use minimal neutral elevation; never colored shadow or glow.
- **Icons:** Lucide, 20px navigation, 16px compact actions, 24px primary quick actions, consistent stroke width 1.75–2. Text labels for ambiguous and destructive actions.

### Visual rules

- No glowing effects, neon, gradient backgrounds, colored drop shadows, glass effects, excessive rounded pills, arbitrary random palettes, icon packs mixed together or emoji navigation.
- Primary brand color for main CTA only; neutral secondary button; outline/destructive red with label; semantic status color paired with text/icon, never solely color.
- Avoid color collision: do not put success green text on warning background, red/green-only charts, saturated adjoining cards or different accent colors for equivalent actions. Maintain one role-independent color language.
- WCAG 2.2 AA target: text 4.5:1 normal/3:1 large; non-text interactive boundaries and visible focus 3:1 where required; test actual token combinations, re-test any company branding overrides.
- Use icons from module catalogue and action mapping; verify each icon import exists in pinned Lucide version; substitute nearest documented icon if absent and document mapping. No unlabelled destructive icon buttons.
- Quick actions before KPIs, operational exceptions before decorative analytics; one main CTA per page. No fake or zeroed charts when data unavailable.
- Use 44px touch target product target, focus outline (not glow), keyboard navigation, logical tab order, screen reader names, skip links, reduced motion, accessible QR alternative and seat list.
- Responsive tables: desktop sticky header and scoped filters; mobile key columns in cards or horizontal region with labels; no entire-page overflow. Preserve row action access.
- Dates and times localized EN/FR; XAF formatting via Intl; status and buttons translated; never use strings in logic. Use proper French/English translations not machine-generated placeholders.

### Breakpoints px

- **Compact:** 320–479: one-column layouts, full-screen sheets, bottom tabs for customer role, no dense table squeezed
- **Mobile:** 480–767: one-column forms; two-column compact cards only if readable
- **Tablet:** 768–1023: collapsible sidebar, two-column form where feasible
- **Desktop:** 1024–1439: 248px collapsible sidebar, 56–64px top bar, main content, 2–4 KPI cards
- **Wide:** 1440+: max content widths for forms, flexible data grids, optional secondary details pane

### Navigation groups

#### Record

- **Label:** Overview
##### Modules

- M01
- M44


#### Record

- **Label:** Transport operations
##### Modules

- M03
- M04
- M06
- M10
- M11
- M21
- M22
- M23


#### Record

- **Label:** Sales and customers
##### Modules

- M07
- M08
- M09
- M12
- M13
- M14
- M15
- M41
- M42


#### Record

- **Label:** Parcels and logistics
##### Modules

- M16
- M17
- M18
- M19
- M20


#### Record

- **Label:** Fleet and resources
##### Modules

- M05
- M24
- M25
- M26
- M27
- M28
- M37
- M38


#### Record

- **Label:** People
##### Modules

- M29
- M30
- M31


#### Record

- **Label:** Finance
##### Modules

- M32
- M33
- M34
- M35
- M36


#### Record

- **Label:** Governance and settings
##### Modules

- M02
- M39
- M40
- M43
- M45



### Page templates

- **Dashboard:** Page title, branch scope and as-of; quick actions; blockers/alerts; KPIs; charts and source drilldowns. Skeleton, retry, empty, stale and denied states.
- **Registry:** Breadcrumb/title, one create CTA if allowed, filters/search, sortable server-paginated list, visible status, scoped bulk actions only when explicitly safe, row details, CSV export permission.
- **Detail:** Summary header + status, contextual primary action, tabs Details / History / Related records / Documents as relevant, immutable audit timeline and safe action drawer.
- **Form:** Label above control, required indication, explicit help, inline plus summary errors, save and cancel, dirty-state protection, no hidden required inputs, read-only server-derived values.
- **Editor:** Versioned draft editor with validation summary, diff/preview, submit for approval, published read-only snapshot.
- **Workbench:** Queue/filters + selected item; next valid action prominent, reason/evidence for exceptions, keyboard shortcuts with accessible alternatives, optimistic display only for harmless local UI.
- **Wizard:** Steps with current state, summary, back preserving data, server validation each stage, resume safe draft, no double submit, final real receipt/reference.
- **Report:** Filters, metric definition, freshness, data table accessible alongside chart, drilldown, scoped export and async job state.
- **Calendar:** Date navigation, accessible list fallback, time zone, conflict badges with text, drag alternatives.
- **Map:** Map + accessible list, attribution, last-update and stale marker, no exact public PII.
- **Search:** Filters, validated search, skeleton/empty/error, result summary and server pagination; no result implied available until transactional hold.

### Action icons

- **Create:** plus
- **Edit:** pencil
- **Save:** save
- **Delete or archive:** archive
- **Approve:** check-circle
- **Reject:** x-circle
- **Search:** search
- **Filter:** list-filter
- **Export:** download
- **Print:** printer
- **Scan:** scan-line
- **Refresh:** refresh-cw
- **Assign:** user-plus
- **Cancel:** ban
- **Refund:** rotate-ccw
- **History:** history
- **Warning:** triangle-alert
- **Settings:** settings
- **Close:** x
- **More:** ellipsis
- **External:** external-link
- **Lock:** lock-keyhole

### Interaction states

- loading: skeleton matches final layout; controls disabled during critical request
- empty: truthful no-records message and authorized CTA
- error: actionable localized problem code, retry where safe, preserve inputs
- 403: explain insufficient permission; never reveal hidden data
- offline: persistent banner and permitted local actions only, show last sync
- stale: data age and refresh; never use stale seat inventory to sell
- conflict: reload/compare latest version; no destructive last-write-wins
- success: concise confirmation with real reference; no success before durable response
- pending: payment/refund/provider pending; poll with backoff and stop on terminal state

### Token contrast checks

- **Foreground:** text | **Background:** surface | **Contrast ratio:** 14.55 | **Normal text target pass:** True
- **Foreground:** text_secondary | **Background:** surface | **Contrast ratio:** 7.17 | **Normal text target pass:** True
- **Foreground:** primary_text | **Background:** primary | **Contrast ratio:** 10.12 | **Normal text target pass:** True
- **Foreground:** success_text | **Background:** success_bg | **Contrast ratio:** 6.36 | **Normal text target pass:** True
- **Foreground:** warning_text | **Background:** warning_bg | **Contrast ratio:** 7.11 | **Normal text target pass:** True
- **Foreground:** danger_text | **Background:** danger_bg | **Contrast ratio:** 6.63 | **Normal text target pass:** True
- **Foreground:** info_text | **Background:** info_bg | **Contrast ratio:** 6.18 | **Normal text target pass:** True


## Shared rules

### Data types

- ID UUID. External human references unique by company, document type and configured sequence; never reuse even after cancellation. Offline numbers use signed branch/device prefix and reserved range; retain gaps with audit.
- All timestamps stored UTC timestamptz; business date/service_date derived from configured Africa/Douala zone; overnight trips preserve service date. ISO 8601 offset timestamps in API; local schedule time explicit.
- Money integer minor units bigint with ISO 4217 currency, XAF scale 0, exact BigDecimal for rates/unit cost/tax; rounding policy versioned and deterministic. JSON money amounts as decimal strings to avoid JS precision loss; no floating point ledger. Base XAF, other currency only after approved FX/accounting policy.
- Weight grams bigint, distance metres/kilometres explicit, liquid millilitres, volume cm3, measured units and conversion factors explicit. Coordinates WGS84 SRID 4326; longitude/latitude validation.
- Each mutable aggregate has version, created/updated actor/time and explicit state. Immutable transaction/history/event rows append only. Reference data can retire; no hard delete of posted transactions.
- Use normalized columns and FK constraints; JSONB for bounded versioned policy, provider metadata and immutable snapshot, not substitute for relational business tables. Polymorphic refs require typed resource registry/owner validation; no unvalidated generic ID.
- All `enum` types in logical schema require explicit domain value set and permitted transitions in checked-in dictionary; never accept arbitrary string. `uuid` reference target and nullability defined by owning command; no silently nullable required fields.
- Unique indexes on branch/route/vehicle codes, ticket/booking/parcel numbers, provider event+txn IDs, source event posting keys, serials, per-trip seat label, per-route version+stop sequence, customer contact lookup where verified.
- Sensitive contact values encrypted at application/storage level; exact lookups use keyed HMAC with key rotation and access audit. Redact logs, customer DTO, report outputs. Do not use live personal records in dev.

### Database transactions

- Isolation READ COMMITTED with explicit row locks and exclusion/unique constraints for critical invariants; SERIALIZABLE where justified, bounded retry on serialization/deadlock only for idempotent commands. Deterministic lock ordering trip→seat→booking→payment→financial item, item/store and account IDs sorted.
- Critical booking/order transactions use database time; explicitly expire HELD/PAYMENT_PENDING rows before retry; exclusion predicate must not depend on now(). Lock relevant trip status and version; freeze sales on substitution.
- Seat reservations use half-open int4range, e.g. Douala stop 0 to Bafoussam stop 2 [0,2), Bafoussam to Bamenda [2,3) same seat permitted. Range bounds must refer to trip-stop snapshot and legal pickup/alight flags.
- Vehicle and crew assignments use half-open tstzrange; GiST exclusion per resource for active assignments; check preparation/turnaround and required rest under same authorization transaction.
- Cargo: maintain capacity counters per trip segment under sorted row locks, include passenger baggage reservation and actual payload/volume/axle validation. Do not rely on calculated volume alone for dispatch.
- Stock and loyalty/pass/credit/budget reservations lock balance/account rows; total active reservations <= available; source movements immutable. Prevent negative stock and duplicate redemption.
- Cash drawer active shift partial unique index; each financial source and movement idempotent; close freezes shift, count/variance approved and posted separately.
- Posting: lock open fiscal period and source event, verify balanced nonnegative lines and currency/dimension/control accounts, append journal+subledger+audit in same transaction. Enforce database guard against modifying POSTED entries and lines.
- Every mutating business request writes audit and outbox together with domain change; external payment/GPS/SMS calls not made while holding DB locks.
- Use Flyway versioned immutable migrations; constraints added after validated backfill; zero-downtime expand/contract where feasible, no production auto ddl-update. Separate migration role and runtime least privilege.

### Api standard

- **Prefix:** /api/v1
- **Query:** GET list/detail, server-side filtering, stable sorting, pagination cursor or page/size (default 25, max 100), bounded filter whitelist, no arbitrary SQL. GET never mutates business state. Export as asynchronous POST job if expensive; GET only authorized read of completed job.
- **Command:** POST command endpoints with typed DTO, Idempotency-Key for business mutations, X-Correlation-ID optional server generated, If-Match/expectedVersion where mutable; response includes authoritative state/version/real reference. DELETE only safe ephemeral draft/consent according to approved lifecycle; financial/seat/custody changes explicit commands.
- **Response:** 200/201 with data and meta or 202 with job/status URL; 400 malformed, 401 unauthenticated, 403 unauthorized, 404 absent or conceal inaccessible, 409 state/idempotency/version/seat conflict, 422 domain validation, 429 throttled, 503 unavailable. RFC 9457 Problem Details with type, title, status, detail (safe), code, correlationId, fieldErrors.
- **Idempotency:** Persist principal+operation+key, canonical request hash and result within transaction. Same key/hash returns original outcome; same key/different hash 409. For financial/custody events durable source uniqueness remains even after request cache retention. Prevent concurrent duplicate execution.
- **Public:** Public search/tracking status limited, rate-limited and no PII; verified guest grant via short-lived contact challenge, only booking-specific scope. Staff/customer APIs separate DTO projections, no entity serialization.
- **Contract:** OpenAPI generated from actual typed controllers and reviewed; generate TS clients; contract tests for every listed action. Generic page endpoints are minimum required bindings; if a command aliases owning API, delegate to same service and retain typed permission mapping. No generic command executor accepting arbitrary action strings/fields.

### Events

- **Delivery:** At-least-once relay from PostgreSQL outbox; per aggregate ordered using aggregateVersion; consumer inbox unique (consumer,eventId); no exactly-once transport claim. Retry exponential capped jitter, classify transient/permanent, DLQ with audited replay; reconciliation after restart.
#### Envelope

- **Eventid:** uuid
- **Eventtype:** domain.action.past-tense
- **Schemaversion:** 1
- **Aggregatetype:** Booking
- **Aggregateid:** uuid
- **Aggregateversion:** 3
- **Branchid:** uuid or null HQ
- **Occurredat:** ISO-8601 UTC
- **Correlationid:** uuid
- **Causationid:** uuid or null
- **Actorref:** uuid or service identity
- **Payload:** versioned minimal typed object, no unrestricted PII

#### Examples

- **Eventtype:** booking.confirmed | **Fields:** bookingId, legIds, tripIds, currency, totalMinor, paymentAllocationIds, quoteVersion
- **Eventtype:** payment.succeeded | **Fields:** intentId, transactionId, orderType, orderId, amountMinor, currency, providerRef
- **Eventtype:** ticket.issued | **Fields:** ticketId, bookingLegId, tripId, issuedAt, tokenVersion
- **Eventtype:** passenger.boarded | **Fields:** ticketId, tripId, tripStopId, deviceId, occurredAt
- **Eventtype:** parcel.custody.transferred | **Fields:** pieceId, previousCustodianId, nextCustodianId, tripId, locationId, proofRef
- **Eventtype:** trip.arrived | **Fields:** tripId, actualArrival, manifestVersion, stopReconciliationRefs
- **Eventtype:** journal.posted | **Fields:** journalId, sourceEventId, periodId, currency, totalDebitMinor, totalCreditMinor
- **Eventtype:** sync.conflict.quarantined | **Fields:** deviceId, eventId, conflictCode, evidenceRef


### Permission model

- RBAC permission catalogue per page/action with ABAC resource attributes: company fixed, branch, assigned trip/device/warehouse, ownership, approval limits, field sensitivity, active role, lifecycle, policy version.
- Roles in each page action are eligible roles, not unrestricted rights. Grant minimal role only, explicit resource ownership and command-specific field constraints. The builder MUST generate a reviewed permission-to-command matrix and tests for every role × risk action; default deny on ambiguity.
- Never authorize based only on role or frontend visibility; query predicates enforce scope before pagination, filtering, count, exports and drilldowns. Branch operations may view assigned cross-branch trip manifests/custody handovers narrowly; no unrelated branch finance/HR.
- Customer and guest can only act on own verified entitlement. Employee self-service limited to self. Drivers/conductors/delivery agents only current assigned resources; crew app cannot mutate scheduling or payment. Auditor read-only and masked, not finance maker/approver.
- Maker-checker: irreversible, financial, rule publication, safety release, access change, stock variance, supplier bank change, period close/reopen require eligible independent reviewer per threshold/risk. Store request payload digest, approver, expiry, decision, approval policy. Changed request invalidates approval.
- Approver must not be maker, beneficiary or same principal through alternate role. No generic superadmin bypass. Approval limits configured and validated; default production no monetary approval until configured.
- Short access token lifetime target 5–10 min, validate issuer/audience/expiry/signature, re-check active staff status and security epoch for critical commands and revocation. Staff MFA required; step-up sensitive finance/admin; service accounts scoped and short-lived.
- Web secure HttpOnly cookies + CSRF if session auth; strict CORS allowlist, same-origin prefer, content security policy, HSTS and secure headers. Mobile PKCE and OS secure storage; no long-lived tokens in localStorage.
- Internal service identity mTLS or signed tokens with scope, device keys enrolled and revocable, rotate key versions; signed QR only minimal opaque reference and version, never raw personal data.


## Business defaults

- **Jurisdiction:** Cameroon; XAF; Africa/Douala; FR/EN. Operator must approve actual fares, taxes, payroll rules, permits, safety and privacy packs. Defaults below are technical choices and demo behaviors, not statutory statements.
### Booking

- Hold TTL default 10 minutes server controlled (configurable); provider confirmation window explicit, no indefinite hold. No overbooking; group/multi-leg all-or-nothing default. Return trips separate legs in one order.
- A trip is saleable only when published, future allowed pickup, no hard block and published fare; boarding closes per approved policy, no automatic missed-trip refund promise.
- Seat state distinct from booking, payment and ticket. Issued ticket from successful cash capture or verified external payment/authorized corporate/pass entitlement only. Payment success after hold expired => exception and refund/rebooking decision, no oversell.
- Guest checkout supported via verified contact; minimum necessary identity fields, passenger category eligibility confirmed as required; guardian rules configurable and reviewed. Accessibility needs optional and protected.
- Rescheduling holds replacement before voiding old seat; used legs immutable. Cancel unused eligible legs only; compute fee/refund using original policy version; trip cancellation re-accommodate or refund approved entitlement.
- No hidden surcharge; quote currency, base, discount, tax, fee, total, expiry, version stored; server authoritative. Price changed after expiry requires fresh consent.

### Payments

- Use licensed local provider contracts/adapters for MTN MoMo, Orange Money, bank-card hosted checkout and bank transfers if supported. No assumed API or fabricated endpoints. Cash at counter, approved corporate credit, pass/rewards permitted by policy.
- State machine CREATED/PENDING/SUCCEEDED/ALLOCATED/FAILED/EXPIRED/REVIEW; validate provider signature + event ID + server-to-server lookup where required + order/amount/currency. Never accept payment screenshot, callback URL alone or browser status.
- Allocate confirmed payment exactly once. Partial or excess payment separate exception; default online full capture required; configurable approved split tenders at POS with atomic allocations. Late/mismatched payment to suspense and reconcile.
- Refund original tender with independent approval; unused balance cap; cancellation fee and tax adjustments recorded. Refund failure retains obligation pending review; do not restore voided ticket automatically. Chargeback separate event and investigation.
- No raw PAN, CVV, PIN, mobile money credentials or bank credentials stored. Hosted provider checkout; assess residual PCI scope with acquirer. No stored-value wallet, cash-out, general payment services or COD by default.

### Safety

- Legal and manufacturer capacity, verified vehicle insurance/permits/inspection, eligible driver licence and duty/rest, no critical defect, physical passenger count and cargo plan are hard dispatch gates. Unknown or stale required rule fails closed.
- Dispatch clearance bound to exact trip, vehicle, crew, manifest version, load plan and checklist. Recheck immediately at departure; changed inputs invalidate. No bypass for capacity/qualification/critical safety blocks.
- Never encourage driver interaction with mobile app while vehicle moving. Emergency mode shows approved contact and offline manifest authorized to assigned crew; ERP cannot replace emergency responders.
- Track location only assigned vehicles during authorized service, stale fixes explicit; public customer sees coarse trip progress only and never driver personal contact.

### Logistics

- Prohibited/restricted goods table reviewed by operator/compliance; no dangerous goods service unless independently authorized. Online parcel request provisional pending weighing/inspection.
- Each parcel/freight/baggage piece unique barcode, one authoritative custodian/location; transfer requires sender and receiver evidence; no duplicate/unknown delivery.
- Cargo capacity allocated per trip segment in transaction; reconcile actual measured weight, volume, loading pattern, passenger baggage and vehicle requirements. Volumetric pricing distinct from safety weight.
- Delivery proof one-time verified OTP or approved identity evidence; hash OTP, expire and limit attempts; sensitive evidence private; lost/returned/damaged/disputed goods remain traceable.

### Finance

- Single legal operator with branch cost centres and interbranch clearing, not independent tenant settlements. Double-entry, immutable posted journals, SYSCOHADA-configurable chart reviewed by accountant.
- Distinguish cash received vs revenue earned. Default recognize transport service when fulfilled (leg or service completion policy approved); advance sales liability until earned; tax point and fee treatment separately approved.
- Default weighted-average owned inventory valuation subject to accountant review; customer parcel custody is not company inventory. All payroll and statutory rates effective-dated and verified; no invented Cameroon tax or social insurance rates.
- Cash shifts and provider settlements reconciled independently; missing posting/variance/chargeback exception visible and blocks close as applicable. Date of receipt, transaction, value and posting separate.

### Policies required

- approved fare/tax/rounding/fiscal receipt policy
- refund/rebooking/no-show/customer terms
- approved safety checklist, licence/permit/insurance and crew duty/rest thresholds
- prohibited goods, capacity/handling and claims/retention policy
- SYSCOHADA chart and posting rule mapping, period rules, expense/budget/approval limits
- payroll/CNPS/tax/labour rule pack
- privacy notice, lawful basis, retention, transfers, rights request and incident response
- provider contracts and sandbox certification; actual branch, vehicle and bank master data


## End to end flows

### Online passenger trip

- **Id:** E2E-01
- **Name:** Online passenger trip
#### Sequence

- M03 route/stop version + M04 published trip
- M06 available segment seat, M09 quote
- M07 hold all legs and verify passenger contact
- M08 create payment intent; provider callback verified; allocate funds and confirm booking/ticket
- M11 manifest generated; M10 gate scans once; M18 baggage
- M22 authorized release; M04 stop arrivals and final arrival
- M32 recognize earned revenue; M33/M34 reconcile; M44 report

- **Failure:** Seat conflict 409; late/wrong payment review; provider pending status; cancelled trip re-accommodation/refund; no ticket before confirmed entitlement.

### Counter ticket and cash close

- **Id:** E2E-02
- **Name:** Counter ticket and cash close
#### Sequence

- M33 open drawer
- M07 quote/hold from POS
- M08 collect cash and calculate change; issue ticket/receipt and movement in same transaction
- M10 scan
- M33 blind count and independent variance review
- M34 deposit reconciliation; M32 journal and trip cost report

- **Failure:** No open shift blocks sale; retry idempotent; variance not deleted; offline only assigned lease.

### Parcel agency to agency or last mile

- **Id:** E2E-03
- **Name:** Parcel agency to agency or last mile
#### Sequence

- M16 quote, physical goods screen, weigh/accept and payment
- M19 scan putaway
- M17 reserve segment payload, approve load plan
- M22 dispatch; M16 custody transfer to conductor
- M19 receive, reconcile pieces, notify recipient
- M20 verify delivery or M16 pickup OTP; store proof
- M32 service revenue and fees, M41 claim if exception

- **Failure:** Prohibited item rejected; overload blocked; missing item exception, not delivered; failed OTP retains custody.

### Vehicle maintenance and procurement

- **Id:** E2E-04
- **Name:** Vehicle maintenance and procurement
#### Sequence

- M05 vehicle/M25 due or driver fault
- M25 hard safety block if critical
- M26 work order; M27 reserve parts
- M28 requisition/approval/PO/receipt if shortage; M36 commitment
- M26 repair/task/actual costs; M25 independent safety release
- M32 asset/expense/stock journal; M05 availability restored

- **Failure:** No negative stock, no dispatch critical defect, no self-release of own safety-critical repair.

### Staff and payroll

- **Id:** E2E-05
- **Name:** Staff and payroll
#### Sequence

- M29 verified hire + branch/job assignment; M45 role grant
- M30 shift and approved attendance; M23 duty logs
- M31 pay profile/rules, calculation, approval and posting
- M34 disbursement and statement reconciliation
- M31 private payslip; M29 termination revokes M45 access

- **Failure:** Unapproved tax pack blocks live payroll, missing hours exceptions, maker-checker, duplicate run denied.

### Trip disruption or cancellation

- **Id:** E2E-06
- **Name:** Trip disruption or cancellation
#### Sequence

- M04 freeze sales and assess affected tickets/cargo
- M05 compatible substitute or cancel
- M06 atomic claim migration; M07 replacement offer or refund request
- M08 void old ticket version, issue replacement/obligation and provider refund if needed
- M11 regenerate manifest; M16/M17 reroute parcel custody
- M45 notify FR/EN; M32 reconcile financial consequences

- **Failure:** Do not silently drop accessible seat or parcel; if provider refund pending display obligation; no trip close with unresolved exceptions.

### Travel card and loyalty

- **Id:** E2E-07
- **Name:** Travel card and loyalty
#### Sequence

- M12 verified customer
- M13 pass purchase and digital/physical identifier
- M07 quote + seat hold, M13 reserve entitlement or M14 reward
- M08 issue ticket with authorized allocation; commit reservation once
- M04/M10 fulfilled journey, M14 earn once
- M32 post liability/revenue according to approved policy

- **Failure:** Lost card revoked; concurrent last unit one success; no cash-out; cancelled eligible redemption reverses once.

### Branch internet failure

- **Id:** E2E-08
- **Name:** Branch internet failure
#### Sequence

- M45 verified edge enrollment and scope
- M06 central allocates signed limited seat lease and fiscal reference range
- M33 edge opens authorized local shift, accepts cash only within lease
- M10 single authority gate with signed current manifest where allowed
- M45 upload signed sequential envelopes, detect gaps/conflicts
- M06 central atomically settles lease; M08/M32/M33 idempotent tickets/payments/ledger/cash reconciliation

- **Failure:** No lease no offline sale. Expiry prevents new sale; central seats remain quarantined until evidence settlement; no invented digital payment confirmation.

### Period close and audit

- **Id:** E2E-09
- **Name:** Period close and audit
#### Sequence

- M08 payment/refund exceptions resolved
- M33 cash/branch remittance reconciled; M34 bank/provider statements matched
- M27 stock and M37 asset reconciliations; M31 payroll and M28 AP reviewed
- M32 all source events posted, AR/AP and control accounts match, trial balance validates
- Independent close approval; freeze period; M44 statements and audit evidence

- **Failure:** Closed period rejects edits; reversal/adjustment in approved open period; no unexplained differences silently accepted.


## Reporting metrics

- **Metric:** Seat occupancy by segment | **Formula:** confirmed/boarded occupied sellable seat-segments divided by available sellable seat-segments; report booked vs actual separately; exclude blocked seats per versioned policy.
- **Metric:** Cash collected | **Formula:** verified cash tender net of change; separately show refunds and net cash, by shift and date.
- **Metric:** Revenue earned | **Formula:** posted revenue GL lines net of approved reversals; not payment intents or gross prepayments.
- **Metric:** Trip contribution | **Formula:** earned passenger+parcel+freight revenue minus attributed fuel, crew, tolls, commissions, maintenance/other direct costs; show allocation method and overhead exclusions.
- **Metric:** On-time departure | **Formula:** departed within operator-approved tolerance / eligible departed trips; cancellations separate.
- **Metric:** Fleet availability | **Formula:** eligible active vehicles / active fleet at snapshot; exclude retired; show maintenance/document blocks.
- **Metric:** Parcel delivery SLA | **Formula:** eligible delivered on/before promised window / eligible delivered; report undelivered overdue separately.
- **Metric:** Fuel efficiency | **Formula:** verified distance km / fuel litres for consistent interval; N/A if denominator missing/zero; distinguish estimate.
- **Metric:** Cash variance | **Formula:** counted cash − expected cash from shift ledger; separately display shortages and overages.
- **Metric:** Refund rate | **Formula:** approved/settled refund amount and count against comparable sales cohorts; no double count chargebacks.

## Accounting posting matrix

- **Note:** Illustrative account roles, not statutory account numbers or tax advice. Activate only after accountant approves exact SYSCOHADA mapping, revenue/tax timing and policies; each template must balance and reconcile. In XAF examples tax/fee excluded unless specified.
### Rules

- **Source:** Cash advance ticket sale 5,000 | **Debit:** Cash drawer 5,000 | **Credit:** Unearned transport revenue 5,000 | **Recognition:** On verified tender and ticket entitlement; tax split per approved tax point.
- **Source:** Verified mobile payment 5,000 | **Debit:** Provider clearing receivable 5,000 | **Credit:** Unearned transport revenue 5,000 | **Recognition:** On verified capture; unknown order funds credited suspense instead.
- **Source:** Service fulfilled 5,000 | **Debit:** Unearned transport revenue 5,000 | **Credit:** Transport revenue 5,000 | **Recognition:** On fulfilled leg/service according to approved policy; no duplicate event.
- **Source:** Provider settlement gross 5,000, fee 100 | **Debit:** Bank 4,900 + payment fee expense 100 | **Credit:** Provider clearing 5,000 | **Recognition:** Verified settlement statement.
- **Source:** Cancellation approved unused amount 5,000 | **Debit:** Unearned revenue 5,000 (or approved reversal of earned/tax components) | **Credit:** Refund payable 5,000 | **Recognition:** Create obligation when approved and entitlement voided.
- **Source:** Refund paid 5,000 | **Debit:** Refund payable 5,000 | **Credit:** Cash/bank/provider clearing 5,000 | **Recognition:** Only confirmed settlement; failed refund stays payable.
- **Source:** Corporate credit sale 5,000 | **Debit:** Corporate AR 5,000 | **Credit:** Unearned transport revenue 5,000 | **Recognition:** Approved credit allocation; invoice/tax policy effective.
- **Source:** Parcel accepted prepayment 2,000 | **Debit:** Cash/provider clearing 2,000 | **Credit:** Unearned logistics revenue 2,000 | **Recognition:** Earn according to approved delivery/transport obligation.
- **Source:** Fuel bought for trip 60,000 | **Debit:** Fuel expense or fuel inventory 60,000 | **Credit:** Cash/AP 60,000 | **Recognition:** According to receipt/issue policy; do not expense twice.
- **Source:** Spare part receipt 30,000 | **Debit:** Owned inventory 30,000 | **Credit:** Goods received not invoiced/AP 30,000 | **Recognition:** Approved acceptance; clear GRNI on invoice match.
- **Source:** Issue spare part 30,000 | **Debit:** Maintenance expense/WIP 30,000 | **Credit:** Owned inventory 30,000 | **Recognition:** Posted stock issue; capitalization requires approved criteria.
- **Source:** Payroll gross 100,000, illustrative deductions 10,000 | **Debit:** Payroll expense 100,000 | **Credit:** Net pay payable 90,000 + deductions payable 10,000 | **Recognition:** Approved locked run; example deductions not statutory rates.
- **Source:** Branch remittance 100,000 | **Debit:** Cash in transit 100,000 | **Credit:** Branch cash 100,000 | **Recognition:** On documented handover; receipt Dr HQ/bank Cr transit.
- **Source:** Depreciation 20,000 | **Debit:** Depreciation expense 20,000 | **Credit:** Accumulated depreciation 20,000 | **Recognition:** Approved depreciation run once per period.
- **Source:** Cash shortage 500 | **Debit:** Approved shortage expense/employee receivable as legally justified 500 | **Credit:** Cash drawer 500 | **Recognition:** Independent variance approval; no automatic payroll deduction.


## Offline

- **Scope:** Central online by default. Edge optional deployable module; no unrestricted offline online-equivalent operations. Offline PWA only caches minimal authorized records and captures allowed drafts unless connected to enrolled edge.
### Allowed

- Cash ticket sales using device-bound, signed seat segment leases and assigned receipt range; edge serializes claims using same exclusion invariant.
- Cash parcel acceptance only preauthorized tariff/version and local custody location, signed envelope; no loading without central/authorized capacity and dispatch proof.
- Attendance/fault/inspection drafts and approved signed gate manifest actions; offline gate one authority per trip/stop, no isolated multi-device boarding.
- Read own issued signed ticket/limited manifest with encrypted cache and freshness; no live availability claim.

### Not allowed

- New provider payments/refunds, unrestricted seats, new corporate credit, pass/loyalty spending (unless separately reserved), payroll, period close, access grants, supplier bank changes, policy changes, document purge.
- Offline trip release without verified current approved safety policy and all mandatory evidence; do not bypass safety for outage. If unavailable use approved operator manual continuity procedure and reconcile evidence, not fake ERP authorization.
- No releasing central lease on clock expiry alone; no destructive merge or trust in unsigned local data.

### Protocol

- Central enrolls device certificate/key; edge stores protected private key, verifies central lease signature and branch/device/trip/ranges, fiscal number allocation, policy version, start/expiry, clock skew limits.
- Issue central LEASED seat claims, blocks all overlapping online claims; edge uses one local PostgreSQL writer with signed range. Edge must reject expired or revoked lease based on last verified revocation freshness and protected time.
- Each local transaction creates signed event with monotonically increasing sequence, stable eventId, payload digest and previous digest; persist outbox before printing. Store encrypted minimal data; visible pending sync.
- Central authenticates device, verifies signature/digest/sequence, validates lease/number range/amount, deduplicates events. Reject or quarantine conflict; never silently create second seat or payment.
- On close, receive final signed sequence and all events; reconcile cash, tickets and used segments, freeze edge lease. Atomically replace central lease claims with confirmed/consumed child claims and release only unsold verified ranges.
- Device loss/clock manipulation/gap: quarantine edge and central claims, manual verified closure and independent approval, support customer re-accommodation; no forced reuse of potentially sold seat.
- Revoke device, expire cached PII after approved TTL, remote wipe if supported. Restore central via backup and reconcile edge watermark before issuing new leases.

- **Offline targets:** Design target: 8-hour branch outage simulation with bounded signed lease; actual lease duration and revocation freshness are operator-approved policy; no claim of indefinite offline use.

## Integration contracts

- **Adapter:** PaymentProvider | **Methods:** createIntent(orderRef,amount,currency,key), verifyWebhook(rawBytes,headers), queryTransaction(providerRef), requestRefund(transactionRef,amount,key), queryRefund(ref), importSettlement(cursor) | **Default:** Sandbox deterministic adapter, production disabled until approved credentials and official provider contract tests.
- **Adapter:** NotificationProvider | **Methods:** send(template,recipientRef,locale,variables,key), getDeliveryStatus(providerRef), verifyDeliveryCallback(raw,headers) | **Default:** Local mail/SMS capture in demo; FR/EN templates, consent/purpose checks; no real sending in tests.
- **Adapter:** GpsProvider | **Methods:** enrollDevice, ingestAuthenticatedPosition, getDeviceHealth, revokeDevice | **Default:** Traccar-compatible or verified provider, position simulator demo, stale indicator.
- **Adapter:** DocumentStorage | **Methods:** putQuarantined, scan, promote, signedDownload, deleteAfterApprovedRetention | **Default:** Private storage, verify content/hash, no public paths.
- **Adapter:** Printer | **Methods:** printTicket, printFiscalReceipt, printParcelLabel, printManifest | **Default:** Accessible HTML/PDF/A4 and 58/80mm thermal templates, scanner keyboard-wedge support, optional authenticated local bridge; reprint marked copy.
- **Adapter:** BankStatement | **Methods:** parseFile, validateAccount, deduplicate, normalizeLines, exportApprovedBatch | **Default:** CSV mapped by approved format; bank API only with contract; never fabricate settlement confirmation.
- **Adapter:** GovernmentReporting | **Methods:** generateReviewedExport, validateFormat, recordSubmissionEvidence | **Default:** Disabled real submission until authorized official API/schema. No fake acknowledgement.
- **Adapter:** TransitFeed | **Methods:** exportPublishedRoutesStopsTripsCalendars, validateFeed | **Default:** Optional GTFS schedule export after verified mapping; no private passenger data.

## Security privacy compliance

### Baseline

- OWASP ASVS 5.0 Level 2 target, risk-based elevated controls for financial and identity/critical safety actions; formal threat model (STRIDE or equivalent), abuse cases and independent review.
- Enforce object-level auth (IDOR/BOLA), least privilege, parameterized SQL, server validation, XSS output encoding/CSP, CSRF where needed, SSRF allowlist outbound adapters, rate limits, upload sandbox, dependency scanning, secrets scanning, SAST/DAST.
- TLS in transit, encryption at rest for storage/backups, envelope encryption for sensitive values; key rotation and recovery procedure. No secrets/OTP/PAN/full contacts in logs; use correlation IDs.
- Audit actor, role/scope, action, resource, branch, UTC time, outcome, correlation, reason, before/after digest (not raw sensitive values). Append-only permissions; tamper-evident digest/checkpoint in separate protected sink; not absolute immutability claim.
- Protect exports: request and download reauthorize; expire, classify, redact, watermark when appropriate; CSV formula-injection mitigation; signed URLs short-lived.
- Cameroon Law No. 2024/017 of 23 Dec 2024 personal data protection: design for documented lawful basis, minimization, purpose limitation, privacy notice, rights requests, retention/deletion, security, incident process, vendor/transfer review. Obtain actual legal assessment and current implementing rules before production.
- SYSCOHADA/AUDCIF accounting mapping, tax/receipt and payroll reviewed by qualified local accountant/HR. No claim of statutory compliance from schema alone.
- Transport licensing, vehicle inspection, insurance, passenger manifests, safety, duty/rest and cargo rules verified with competent operator/regulator; exact local thresholds not invented.
- Hosted card checkout and licensed PSP: no raw card data; PCI DSS 4.0.1 scope confirmed by acquirer/qualified assessor. No wallet or financial intermediary by default.
- WCAG 2.2 AA target; accessibility and bilingual content reviewed by humans.

- **Retention:** Implement classification-driven approved retention policies, legal hold, deletion/pseudonymization workflows, backups expiry, privacy access reports. Never choose invented statutory retention periods; production policy pack mandatory. Demo 30-day operational debug logs and short-lived guest/OTP tokens only if safe; actual retention approved.
### Threats

- Seat double-sale or fake inventory; exclusion and lease control
- Forged or duplicate payment webhook; signature/order validation/inbox
- Counter fraud, refund abuse, cash skimming; shift, receipt, independent approval and audit
- Parcel theft or double delivery; unique custody chain, proof and exception
- Fleet unsafe release; non-overridable gate conditions and evidence
- IDOR across branches/customers and payroll; scoped predicates and field authorization
- Offline replay/clock abuse; signed monotonic envelopes and quarantine
- Stolen staff device; revocation, MFA, short-lived tokens, minimal encrypted cache
- Privilege escalation via role admin; dual approval and deny default
- Data leak via logs/exports/QR/telemetry; minimization and redaction


## Nonfunctional requirements

### Targets not claims

- Initial sizing hypothesis: 30 branches, 200 vehicles, 500 staff accounts, 200 concurrent staff/customer sessions, 100k bookings/month, 1M telemetry positions/month; configurable and load-test against representative actual data. No claim of current customer scale.
- Availability target central API 99.9% monthly excluding defined maintenance only after measured operations; degrade safely; branch offline capability according to approved lease.
- Performance targets staging: p95 read <=500ms, ordinary command <=800ms, booking hold <=1s under 100 simultaneous contending attempts, trip search <=1.5s, excluding external PSP latency. Load-test with real database and contention.
- Critical inventory and payment correctness 100% tested invariant, no double allocation, no duplicate journal; queue outbox normally <60s lag; delayed notification not rollback business result.
- RPO <=15 min and RTO <=4h target for central production; continuous WAL/PITR, encrypted daily backup, offsite copy, monthly restore drill. Confirm actual infrastructure supports targets before contract.
- Responsive test at 320, 375, 390, 768, 1024, 1280, 1440, 1920 px and Android/iOS representative devices; no horizontal page overflow, all actions keyboard/touch accessible.
- FR/EN full UI including errors, receipts, notifications and reports; locale switching does not change stored financial data.
- Observability alert on API error/latency, DB saturation/replication, lock contention, payment backlog, cash reconciliation, unsafe dispatch attempts, outbox lag, offline conflicts, backup age, telemetry staleness; alert owners and runbook.

### Availability strategy

- Scale stateless API horizontally; PostgreSQL connection pool sized per deployment, partition telemetry/audit high volume, indexes from explain analyze, no N+1 lists.
- Use timeouts/circuit breakers on external adapters, durable pending state, exponential retry and manual queue. Return truthful status; cache only safe immutable/public projections.
- Health readiness includes required DB/migration/keys; liveness separate; graceful shutdown and safe job lease.
- Separate dev/staging/prod networks and credentials; no live personal data in lower environments.


## Test strategy

### Global tests

- **Id:** G-01 | **Assertion:** 100 concurrent overlapping seat claim requests at most one accepted; adjacent segments coexist; expired claim state explicit; database constraint verified on real PostgreSQL.
- **Id:** G-02 | **Assertion:** Multi-leg hold rollback all legs on one failure; valid payment and ticket atomic; duplicated/reordered/wrong-signature/late callbacks create no extra tickets or journals.
- **Id:** G-03 | **Assertion:** Refund cumulative cap, used ticket denial, failed refund payable, chargeback and late settlement reconciled.
- **Id:** G-04 | **Assertion:** Vehicle/crew/bay overlap rejected; critical safety block and expired docs cannot bypass; substitution freezes sales and preserves accommodation.
- **Id:** G-05 | **Assertion:** Concurrent cargo/stock/loyalty/pass/corporate credit/budget reservation never exceeds permitted capacity/balance.
- **Id:** G-06 | **Assertion:** Two simultaneous custody handovers or boarding scans yield one state transition; wrong recipient/void ticket rejected.
- **Id:** G-07 | **Assertion:** Branch A staff, assigned crew, customer and auditor cannot enumerate or mutate unauthorized objects via IDs, filters, export or alternate endpoints; field masking and role revocation tested.
- **Id:** G-08 | **Assertion:** Posted journal balanced/immutable, source unique, closed period blocked, reversal correct, trial balance/AR/AP/stock/cash match.
- **Id:** G-09 | **Assertion:** Offline lease replay, expired lease, lost edge, out-of-order/gapped envelopes, simultaneous online sale and offline sale; no central reuse until safe settlement.
- **Id:** G-10 | **Assertion:** Provider outage pending state, retry with same key, DLQ replay, no duplicate notification/business effect; restart outbox recovery.
- **Id:** G-11 | **Assertion:** All 45 module pages route and render with seeded data for intended role; every visible action invokes typed endpoint and handles all documented states; no mock data in production.
- **Id:** G-12 | **Assertion:** Responsive widths and keyboard navigation; axe checks, manual screen-reader seat list and checkout; token contrast; no glow/gradient/neon; all FR/EN strings present.
- **Id:** G-13 | **Assertion:** XSS/CSRF/SSRF/SQL injection, invalid files, rate limit and signature failures; no secret or PII in logs, QR, unauthorized reports.
- **Id:** G-14 | **Assertion:** Migrations from clean and previous version, constraints, production seed disabled; restore PITR and verify booking/payment/custody/ledger/edge consistency.
- **Id:** G-15 | **Assertion:** Cash close blind count, maker-checker, supplier bank change, payroll self-approval, expired policy and mandatory missing pack fail safely.
- **Id:** G-16 | **Assertion:** Synthetic E2E scenario from search to trip financial closure and parcel delivery, maintenance/stock purchase, HR payroll, cancellation, offline reconciliation and period close.
- **Id:** G-17 | **Assertion:** Verify all public/guest endpoints against enumeration, OTP brute force and data leak; customer can retrieve only verified own ticket/parcel.
- **Id:** G-18 | **Assertion:** Performance/load and failover targets measured and report evidence; no claimed results without actual tests.

- **Coverage:** Module tests Mxx-Txx plus workflow tests for every valid and invalid transition, page and command contract tests; minimum 85% line/branch on critical seat, payment, accounting, custody, authorization and offline domain code as target, but invariants and review required independent of coverage. Unit, integration real PostgreSQL, provider sandbox, UI E2E, security, load, backup/restore, pilot UAT.
- **Test data:** Use deterministic synthetic data in demo: 4 branches, 8 routes with intermediate stops, 12 vehicles (including blocked and maintenance), 30 employees across roles, 40 trips, 120 bookings (held/paid/cancelled), 60 parcels, cash shifts, journals and pending provider events. No actual operator/person data. Seed fixtures balanced and repeatable; seeded staff credentials random dev-only and forced reset; production demo disabled.

## Delivery plan

### Phases

- **Phase:** P0 | **Scope:** Repo, schema, CI, design tokens, auth, scope, approval, audit/outbox, basic M02/M45/M40/M43; typed contracts. | **Exit:** Backend starts, migrations succeed, security and UI shell tests pass.
- **Phase:** P1 | **Scope:** M03–M09, M10–M12, M22/M23 minimum eligibility, M32/M33 base cash/ledger, website booking and POS. | **Exit:** Real database seat contention, valid payment and gate scan, cash/ledger E2E; no unsafe dispatch.
- **Phase:** P2 | **Scope:** M16–M21 logistics, M24–M28 fleet/workshop/stock/procurement, M39/M38 safety/insurance, branch edge. | **Exit:** Capacity/custody, maintenance/stock, GPS and outage simulations pass.
- **Phase:** P3 | **Scope:** M13–M15 passes/loyalty/corporate, M29–M31 HR/attendance/payroll, M34–M37 treasury/expenses/budget/assets, M41/M42 support/marketing. | **Exit:** Approvals, source posting, payroll rules, bank reconciliation and refunds pass.
- **Phase:** P4 | **Scope:** M01/M44 full dashboards, all module features/reporting, native apps, security, accessibility, deployment/restore, traceability and pilot. | **Exit:** All M01–M45 implemented and evidence-linked, no critical/high release blocker, operator UAT and policy signoff.

### Definition of done

- Every module, page, field inventory, command, workflow, entity, report and acceptance ID traced to source path, contract and test. No requirement left silently omitted.
- All build commands actually pass in reproducible environment; OpenAPI and clients generated; no broken navigation/dead buttons; no demo/mock provider in production.
- All database constraints, security/branch authorization, critical invariant and negative cases proven by automated tests; independent security review and UAT.
- Approved operator-specific master data, policy packs, provider credentials/contracts, fiscal and payroll mappings, privacy assessment and deployment region review before production; blocked features clearly labeled.
- Operational runbooks, backup/restore evidence, support escalation, monitoring, migration/rollback, training, reconciliation and pilot signoffs.
- Release status is READY only after recorded evidence. Specification completeness is not implementation certification; no absolute gap-free guarantee without actual build and domain review.


## Roles

- **Code:** HQ_EXEC | **Scope:** Company-wide aggregate and executive approvals; no routine cashier operation.
- **Code:** HQ_ADMIN | **Scope:** Organization configuration and approved user provisioning; no financial override.
- **Code:** SECURITY_ADMIN | **Scope:** Identity/security and incident administration; no finance or customer unrestricted read.
- **Code:** INTEGRATION_ADMIN | **Scope:** Provider, notification and edge integration operations; no business record edits.
- **Code:** OPERATIONS_MANAGER | **Scope:** Company operations, schedules, dispatch policy and disruptions.
- **Code:** BRANCH_MANAGER | **Scope:** Own assigned branch operations, supervision and authorized threshold approvals.
- **Code:** DISPATCHER | **Scope:** Assigned terminal/trip readiness, gate and crew operations.
- **Code:** FLEET_MANAGER | **Scope:** Fleet, workshop, vehicle availability and fuel supervision.
- **Code:** CASHIER | **Scope:** Assigned counter/open drawer, booking/ticket/receipt commands.
- **Code:** PARCEL_OFFICER | **Scope:** Assigned agency parcel acceptance and custody.
- **Code:** WAREHOUSE_OFFICER | **Scope:** Assigned warehouse custody and scans.
- **Code:** CARGO_MANAGER | **Scope:** Freight and delivery planning/approval.
- **Code:** DELIVERY_AGENT | **Scope:** Own assigned delivery jobs.
- **Code:** DRIVER | **Scope:** Own assigned trip, inspection and duty reports; never passenger payment edits.
- **Code:** CONDUCTOR | **Scope:** Own assigned trip boarding and baggage.
- **Code:** MECHANIC | **Scope:** Assigned maintenance tasks; not independent safety release of own repair.
- **Code:** WORKSHOP_MANAGER | **Scope:** Workshop jobs and parts requests.
- **Code:** FUEL_OFFICER | **Scope:** Assigned fuel issuance and records.
- **Code:** STOCK_OFFICER | **Scope:** Assigned stock transactions and counts.
- **Code:** PROCUREMENT_OFFICER | **Scope:** Supplier/requisition/order preparation within assigned authority.
- **Code:** HR_MANAGER | **Scope:** Authorized employee administration; restricted dossiers.
- **Code:** PAYROLL_OFFICER | **Scope:** Payroll preparation and approved pay profile maintenance; no self-approval.
- **Code:** ACCOUNTANT | **Scope:** Journals and reconciliation preparation; finance-controlled posting.
- **Code:** FINANCE_MANAGER | **Scope:** Financial policy, review and approval within delegated limits.
- **Code:** SAFETY_OFFICER | **Scope:** Safety verification, incident handling and safety blocks.
- **Code:** COMPLIANCE_OFFICER | **Scope:** Legal obligations, reviewed policy packs and filing evidence.
- **Code:** PRIVACY_OFFICER | **Scope:** Verified rights requests, privacy controls and retention reviews.
- **Code:** CLAIMS_OFFICER | **Scope:** Insurance coverage and claim management.
- **Code:** CUSTOMER_SUPPORT | **Scope:** Verified customer case handling, requests but not direct financial overrides.
- **Code:** MARKETING_MANAGER | **Scope:** Consent-controlled campaigns and rewards policy preparation.
- **Code:** CORPORATE_MANAGER | **Scope:** Corporate contract/account administration.
- **Code:** CORPORATE_BOOKER | **Scope:** Own authorized corporate account and traveller policy.
- **Code:** REPORT_ANALYST | **Scope:** Authorized report definitions and scoped exports.
- **Code:** AUDITOR | **Scope:** Read-only authorized evidence, reports and audit trails; no mutation.
- **Code:** EMPLOYEE | **Scope:** Own records, attendance, requests and assigned actions.
- **Code:** CUSTOMER | **Scope:** Own account, booking, tickets, pass, shipment and case; guest access only via verified proof.
- **Code:** PUBLIC | **Scope:** Public timetables, anonymous search and redacted tracking; no unrestricted PII.

## Implementation starters

- **Note:** Executable-oriented starter patterns, not a complete compiled repository. Builder must supply migrations, matching entities, validation, service ports and verified tests. Use actual SQL constraint names for stable domain error mapping.
### Postgresql seat constraint

```sql
-- Flyway starter; create schemas and referenced trip/trip_seat tables first.
CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE SCHEMA IF NOT EXISTS seats;
-- trip_seat must have UNIQUE (trip_id, id) before this migration.
CREATE TABLE seats.seat_claim (
  id uuid PRIMARY KEY,
  trip_id uuid NOT NULL,
  trip_seat_id uuid NOT NULL,
  segment int4range NOT NULL,
  claim_type text NOT NULL CHECK (claim_type IN ('BOOKING','OFFLINE_LEASE','BLOCK')),
  state text NOT NULL CHECK (state IN ('HELD','PAYMENT_PENDING','CONFIRMED','CONSUMED','LEASED','BLOCKED','EXPIRED','RELEASED')),
  booking_leg_id uuid,
  lease_id uuid,
  expires_at timestamptz,
  version bigint NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT seat_claim_trip_seat_fk FOREIGN KEY (trip_id, trip_seat_id)
    REFERENCES seats.trip_seat(trip_id, id),
  CONSTRAINT seat_claim_valid_segment CHECK (NOT isempty(segment) AND NOT lower_inf(segment)
    AND NOT upper_inf(segment) AND lower(segment) >= 0 AND lower_inc(segment) AND NOT upper_inc(segment)),
  CONSTRAINT seat_claim_hold_expiry CHECK (state NOT IN ('HELD','PAYMENT_PENDING') OR expires_at IS NOT NULL),
  CONSTRAINT seat_claim_source CHECK (
    (claim_type = 'BOOKING' AND booking_leg_id IS NOT NULL AND lease_id IS NULL)
    OR (claim_type = 'OFFLINE_LEASE' AND lease_id IS NOT NULL AND booking_leg_id IS NULL)
    OR (claim_type = 'BLOCK' AND booking_leg_id IS NULL AND lease_id IS NULL)),
  CONSTRAINT seat_claim_nonoverlap EXCLUDE USING gist
    (trip_id WITH =, trip_seat_id WITH =, segment WITH &&)
    WHERE (state IN ('HELD','PAYMENT_PENDING','CONFIRMED','CONSUMED','LEASED','BLOCKED'))
);
CREATE UNIQUE INDEX seat_claim_active_leg_uq ON seats.seat_claim(booking_leg_id)
  WHERE booking_leg_id IS NOT NULL AND state IN ('HELD','PAYMENT_PENDING','CONFIRMED','CONSUMED');
CREATE INDEX seat_claim_expiry_idx ON seats.seat_claim(expires_at)
  WHERE state IN ('HELD','PAYMENT_PENDING');
-- Add actual FK to booking_leg and offline_lease after their tables exist.
-- Validate claim_type/state combinations, trip-stop bounds and allowed transitions
-- in the owning service and DB guard. CONSUMED stays exclusion-protected for its
-- historical segment; adjacency permits reuse on subsequent segments.
-- Expiry must be an explicit locked state transition; DO NOT use now() in a
-- partial exclusion predicate or release LEASED claims on time expiry alone.
```


### Spring booking command

```java
// Architectural starter: implement typed ports and records in the actual project.
// Map PostgreSQL exclusion violation SQLSTATE 23P01 to 409 SEAT_UNAVAILABLE
// after transaction rollback; never catch it and continue an aborted transaction.
@Service
public class HoldBookingHandler {
    private final BookingPort bookings;
    private final TripPort trips;
    private final SeatPort seats;
    private final PricingPort pricing;
    private final IdempotencyPort idempotency;
    private final AuditPort audit;
    private final OutboxPort outbox;
    private final ActorScope scope;
    // Generate explicit constructor for the final fields.
    @Transactional
    public HoldResult execute(HoldBookingCommand cmd, Actor actor, String key) {
        scope.requireBookingAccess(actor, cmd);
        return idempotency.execute(actor.scopeKey(), "booking.hold", key, cmd, () -> {
            // Lock trip snapshots in stable ID order and check published sale window.
            var locked = trips.lockForSale(cmd.tripIdsSorted());
            var quote = pricing.requireValidServerQuote(cmd.quoteId(), cmd, locked);
            var booking = bookings.createHeld(cmd, quote); // server-owned IDs and amounts
            // Lock relevant seats/expire stale HELD claims; insert all ranges.
            // The PostgreSQL exclusion constraint is the final concurrency arbiter.
            seats.holdAll(booking.legsSorted(), booking.expiresAt());
            audit.record(actor, "booking.held", booking.id());
            outbox.append(booking.heldEvent());
            return HoldResult.from(booking);
        });
    }
}
// The verified-payment handler must lock trip/claims/order/intent using the documented
// consistent lock order, validate provider evidence, persist unique transaction,
// allocate funds, confirm all legs and issue tickets atomically. If expired or
// invalid, persist an exception and suspense/refund obligation; never oversell.
```


### Ledger posting algorithm

```text
BEGIN;
  Lock source event uniqueness and the fiscal period row.
  Check approved posting rule version, period OPEN, valid account/dimensions.
  Build exact integer-minor-unit lines; each line is debit XOR credit > 0.
  Require >= 2 lines, sum(debit) = sum(credit), one base currency (approved FX otherwise).
  Insert journal in DRAFT; insert all lines and subledger allocations.
  Validate again at transition to POSTED using DB-backed posting procedure/guard.
  Set POSTED; append audit and outbox. Unique source event + posting purpose.
COMMIT;
Prevent UPDATE/DELETE of POSTED headers/lines with database privileges and triggers.
Prevent insertion of additional lines into POSTED entry. Prevent direct POSTED insertion
without balanced lines. Use transactionally locked period and journal to avoid races.
Reversal = NEW balanced journal, original reference, authorized open period.
Cash, tax, provider suspense, deferred revenue and AR/AP never use arbitrary balance edits.
```


### Core api examples

#### /api/v1/public/trips?originStopId={uuid}&destinationStopId={uuid}&serviceDate=2026-12-04&passengers=1

- **Method:** GET
- **Path:** /api/v1/public/trips?originStopId={uuid}&destinationStopId={uuid}&serviceDate=2026-12-04&passengers=1
- **Access:** PUBLIC
##### Response

###### Data

- **Tripid:** uuid | **Originsequence:** 0 | **Destinationsequence:** 2 | **Serviceclass:** STANDARD | **Scheduleddeparture:** 2026-12-04T08:00:00+01:00 | **Availableseats:** 12 | **Indicativefareminor:** 5000 | **Currency:** XAF


- **Notes:** Availability indicative only. Require authoritative quote and hold.

#### /api/v1/pricing/quotes/commands/calculate

- **Method:** POST
- **Path:** /api/v1/pricing/quotes/commands/calculate
- **Access:** PUBLIC with rate limit or authorized staff
##### Request

- **Tripid:** uuid
- **Boardsequence:** 0
- **Alightsequence:** 2
- **Passengercategory:** ADULT
- **Serviceclass:** STANDARD
- **Vouchercode:** null

##### Response

- **Quoteid:** uuid
- **Version:** fare-v1
- **Baseminor:** 5000
- **Discountminor:** 0
- **Taxminor:** 0
- **Feeminor:** 0
- **Totalminor:** 5000
- **Currency:** XAF
- **Expiresat:** ISO-8601

- **Notes:** Amounts illustrative only; production tariff/ tax approved.

#### /api/v1/bookings/hold

- **Method:** POST
- **Path:** /api/v1/bookings/hold
- **Access:** verified guest session, customer, authorized cashier
##### Headers

- **Idempotency key:** client-generated unique key

##### Request

- **Quoteid:** uuid
###### Travellers

- **Clientref:** p1 | **Displayname:** Demo Traveller | **Category:** ADULT

###### Legs

- **Travellerref:** p1 | **Tripid:** uuid | **Tripseatid:** uuid | **Boardsequence:** 0 | **Alightsequence:** 2


##### Response

- **Bookingid:** uuid
- **Bookingreference:** BK-DEMO-001
- **Status:** HELD
- **Expiresat:** ISO-8601
- **Totalminor:** 5000
- **Currency:** XAF
- **Version:** 1

- **Notes:** Server creates booking leg IDs; quote and seat server validated.

#### /api/v1/payments/intents

- **Method:** POST
- **Path:** /api/v1/payments/intents
- **Access:** authorized booking owner or cashier
##### Request

- **Ordertype:** BOOKING
- **Orderid:** uuid
- **Method:** MOBILE_MONEY
- **Provider:** CONFIGURED_PROVIDER

##### Response

- **Intentid:** uuid
- **Status:** PENDING
- **Amountminor:** 5000
- **Currency:** XAF
- **Providercheckouturl:** provider-issued approved URL or null

- **Notes:** Server derives amount; no raw payment credentials. Provider call after durable intent.

- **Method:** POST | **Path:** /api/v1/integrations/payments/{provider}/webhook | **Access:** verified provider signature, replay validation, rate-limited | **Request:** Raw provider-defined body; never invent signature algorithm. Adapter normalizes verified event. | **Response:** 200/202 only after durable inbox receipt; invalid signature rejected. | **Notes:** No ticket issuance from frontend status. Match intent, amount and currency; duplicate and late events reconciled.
#### /api/v1/boarding/scan

- **Method:** POST
- **Path:** /api/v1/boarding/scan
- **Access:** assigned conductor/dispatcher and gate authority
##### Request

- **Tripid:** uuid
- **Tripstopid:** uuid
- **Gatesessionid:** uuid
- **Token:** signed opaque QR
- **Deviceid:** uuid

##### Response

- **Result:** ACCEPTED
- **Boardingrecordid:** uuid
- **Seatlabel:** 12
- **Ticketreference:** T-DEMO-001
- **Occurredat:** ISO-8601

- **Notes:** Minimal permitted display; duplicate returns existing result or explicit duplicate; no second board event.

#### /api/v1/parcels/custody/transfer

- **Method:** POST
- **Path:** /api/v1/parcels/custody/transfer
- **Access:** assigned parcel/warehouse/conductor with receiver authorization
##### Request

- **Pieceid:** uuid
- **Expectedversion:** 2
- **Fromcustodianid:** uuid
- **Tocustodianid:** uuid
- **Locationid:** uuid
- **Proofreference:** uuid

##### Response

- **Pieceid:** uuid
- **Status:** TRANSFERRED
- **Version:** 3
- **Custodyeventid:** uuid

- **Notes:** Verify actual current custody under lock and sender/receiver proof.

#### /api/v1/dispatch/trips/{tripId}/release

- **Method:** POST
- **Path:** /api/v1/dispatch/trips/{tripId}/release
- **Access:** authorized independent dispatcher/safety reviewer
##### Request

- **Checklistid:** uuid
- **Manifestversionid:** uuid
- **Loadplanid:** uuid
- **Expectedtripversion:** 5
- **Approvalrequestid:** uuid

##### Response

- **Status:** RELEASED
- **Releaseid:** uuid
- **Evidencedigest:** sha256

- **Notes:** Hard safety gates cannot be overridden. Recheck at departure.

#### /api/v1/finance/journals/{journalId}/post

- **Method:** POST
- **Path:** /api/v1/finance/journals/{journalId}/post
- **Access:** FINANCE_MANAGER and approved independent review
##### Request

- **Expectedversion:** 2
- **Approvalrequestid:** uuid

##### Response

- **Journalid:** uuid
- **Status:** POSTED
- **Journalnumber:** JV-DEMO-001
- **Version:** 3

- **Notes:** Balanced lines, open period, source idempotency and approved posting mapping.

#### /api/v1/edge/sync/envelopes

- **Method:** POST
- **Path:** /api/v1/edge/sync/envelopes
- **Access:** enrolled edge mTLS + signed envelope
##### Request

- **Deviceid:** uuid
- **Localsequence:** 42
- **Eventid:** uuid
- **Leaseid:** uuid
- **Payloaddigest:** sha256
- **Previousdigest:** sha256
- **Signature:** base64url
###### Payload

- **Type:** OFFLINE_CASH_TICKET_SOLD
- **Reference:** reserved reference
###### Segment

- 0
- 2



##### Response

- **Eventid:** uuid
- **Status:** ACCEPTED
- **Acknowledgedsequence:** 42

- **Notes:** Validate lease, device, sequence and evidence; quarantine conflicts without freeing seats.


### Problem details example

- **Type:** urn:transport:problem:seat-unavailable
- **Title:** Seat unavailable
- **Status:** 409
- **Detail:** The requested seat is no longer available for this segment. Select another seat.
- **Code:** SEAT_UNAVAILABLE
- **Correlationid:** uuid
#### Fielderrors

- **Field:** legs[0].tripSeatId | **Code:** OVERLAPPING_CLAIM


### Css tokens example

```css
:root {
  --bg: #F6F8FA; --surface: #FFFFFF; --surface-muted: #EDF2F6;
  --text: #172B3A; --text-muted: #465A69; --border: #D6DFE7;
  --primary: #17446B; --primary-hover: #123653; --focus: #245E9B;
  --success: #176448; --success-bg: #E9F5EF;
  --warning: #7A4600; --warning-bg: #FFF4DB;
  --danger: #A12222; --danger-bg: #FCECEC;
  --info: #215C91; --info-bg: #EAF2FA;
  --radius: 8px; --space: 4px;
  font-family: Inter, system-ui, sans-serif;
  color: var(--text); background: var(--bg);
}
:focus-visible { outline: 2px solid var(--focus); outline-offset: 3px; }
.card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: none; }
.button-primary { background: var(--primary); color: #fff; min-height: 44px; }
.button-primary:hover { background: var(--primary-hover); }
.form-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
@media (min-width: 768px) { .form-grid { grid-template-columns: repeat(2,minmax(0,1fr)); } }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }
/* No glow, neon, gradients, glass effects, random palette or colored shadows. */
```



## Api contract aliases

The concrete core API examples are mandatory stable domain endpoints. Page-specific command endpoints are adapters to the same handlers (or generated client aliases mapped to the canonical endpoint); do not duplicate logic. Generate explicit DTOs, nullability, allowed enum transitions, field constraints and contract tests. Page field inventories include display, filter and input fields; only allowed command fields writable.

## Assumptions and blockers

- Operator name, logo, real branch/route/vehicle/employee inventory, fares, policy thresholds and provider contracts were not supplied. Use synthetic demo and approved configuration wizard; no need to block code generation.
- Single operator with multiple branches is the chosen scope; no marketplace/tenancy. Deployment isolated per future customer only if commercialized separately.
- React/Vite chosen for AI Studio compatibility rather than prior Next.js suggestion; Java/PostgreSQL mandatory, native companion/edge builds exported when environment cannot run them.
- Actual Cameroon transport, tax, payroll, data transfer, insurance and fiscal receipt obligations must be verified by qualified local reviewers. This document provides configurable controls, not a legal opinion or statutory rate schedule.
- Google AI Studio Build web preview currently defaults to Node runtime. Java source can be specified/generated, but full backend execution, PostgreSQL and native builds require a suitable external runtime if preview lacks them.
- No actual software was generated/executed by this specification task. Code snippets are illustrative implementation starters; full compile, migration, security, load and acceptance evidence must be produced by builder.

## References

- **Title:** Google AI Studio Build mode (runtime, GitHub/export) | **Url:** https://ai.google.dev/gemini-api/docs/aistudio-build-mode | **Use:** Preview/runtime limitation and repository export.
- **Title:** Spring Boot system requirements | **Url:** https://docs.spring.io/spring-boot/system-requirements.html | **Use:** Java compatibility and verified 4.2.0 release at review date.
- **Title:** PostgreSQL supported versions | **Url:** https://www.postgresql.org/support/versioning/ | **Use:** 18.x supported version choice.
- **Title:** PostgreSQL range types / exclusion constraints | **Url:** https://www.postgresql.org/docs/18/rangetypes.html | **Use:** Non-overlapping seat and assignment ranges.
- **Title:** Spring Modulith fundamentals | **Url:** https://docs.spring.io/spring-modulith/reference/fundamentals.html | **Use:** Module boundary verification pattern.
- **Title:** Cameroon Law No. 2024/017 of 23 December 2024 | **Url:** https://www.prc.cm/en/news/the-acts/laws/7602 | **Use:** Personal data protection legal review anchor.
- **Title:** OHADA AUDCIF and revised SYSCOHADA | **Url:** https://www.ohada.org/en/publication-of-a-new-uniform-act-on-accounting-law-and-financial-reporting-uaafr/ | **Use:** Accounting regime anchor; actual mapping reviewed.
- **Title:** OWASP ASVS 5.0 | **Url:** https://asvs.owasp.org/ | **Use:** Security verification target.
- **Title:** WCAG 2.2 | **Url:** https://www.w3.org/TR/WCAG22/ | **Use:** Accessibility target.
- **Title:** PCI SSC document library | **Url:** https://www.pcisecuritystandards.org/document_library/?class=pcidss&doc=pci_dss | **Use:** Hosted payment residual PCI scope review.
- **Title:** OpenAPI specifications | **Url:** https://spec.openapis.org/oas/ | **Use:** Contract standard; 3.1.x chosen for tooling.
- **Title:** OpenID Connect Core 1.0 | **Url:** https://openid.net/specs/openid-connect-core-1_0.html | **Use:** Authentication profile.
- **Title:** GTFS Schedule reference | **Url:** https://gtfs.org/documentation/schedule/reference/ | **Use:** Optional public schedule interoperability.

## Specification validation

- **Module count:** 45
- **Erp page count:** 176
- **Public and account page count:** 25
- **Page action count:** 793
- **Logical entity count:** 255
- **Module workflow count:** 51
- **End to end flow count:** 9
- **Acceptance assertion count:** 203
- **Role count:** 37
- **Report count:** 262
### Verified checks

- 45 sequential unique modules
- unique ERP routes, page action permission IDs, logical schema/table pairs, acceptance IDs
- all module business dependency references resolve
- all page and action roles resolve
- bounded contexts cover each of 45 modules once
- all modules have pages, data entities, workflows, reports, tests
- specified seven primary text/background pairs pass computed 4.5:1 ratio
- JSON parses and Markdown generated from same in-memory canonical object

### Not verified

- Actual Java code compilation, complete physical schema DDL, live provider contracts, regulator approval, production deployment, implementation test execution, native builds, UAT; specification inventory is not implementation evidence.
- Page field inventories are logical input/display/filter contracts; builder must generate exact typed DTOs and physical constraints from domain rules. Candidate role mappings require reviewed least-privilege grants.


## Complete module catalogue (M01–M45)

| Module | Name | Pages | Entities | Workflows | Tests |
|---|---|---:|---:|---:|---:|
| M01 | Executive management | 3 | 2 | 1 | 3 |
| M02 | Branch and terminal management | 4 | 8 | 1 | 3 |
| M03 | Route and stop management | 4 | 7 | 1 | 3 |
| M04 | Trip scheduling and operations | 4 | 7 | 2 | 4 |
| M05 | Fleet and vehicle registry | 3 | 4 | 1 | 3 |
| M06 | Seat layouts and inventory | 4 | 6 | 2 | 4 |
| M07 | Reservations and passenger orders | 5 | 7 | 2 | 4 |
| M08 | Ticketing, payments and POS | 5 | 11 | 2 | 5 |
| M09 | Fares, tariffs and promotions | 4 | 4 | 1 | 4 |
| M10 | Boarding and ticket validation | 3 | 4 | 1 | 4 |
| M11 | Passenger manifests and stop reconciliation | 3 | 3 | 1 | 4 |
| M12 | Customer and passenger profiles | 4 | 7 | 1 | 4 |
| M13 | Company travel cards and passes | 4 | 4 | 1 | 4 |
| M14 | Loyalty and rewards | 4 | 4 | 1 | 4 |
| M15 | Corporate and group travel | 4 | 5 | 1 | 4 |
| M16 | Parcel and courier management | 5 | 6 | 2 | 5 |
| M17 | Cargo and freight operations | 4 | 6 | 1 | 4 |
| M18 | Passenger luggage and lost property | 3 | 3 | 1 | 4 |
| M19 | Warehousing and agency stock custody | 4 | 6 | 1 | 4 |
| M20 | Pickup and last-mile delivery | 4 | 4 | 1 | 4 |
| M21 | GPS, telematics and journey monitoring | 4 | 4 | 1 | 4 |
| M22 | Dispatch, departure control and terminal operations | 3 | 3 | 1 | 4 |
| M23 | Drivers and crew management | 4 | 4 | 1 | 4 |
| M24 | Fuel, consumption and fuel cards | 4 | 6 | 1 | 5 |
| M25 | Fleet maintenance and preventive service | 4 | 4 | 1 | 4 |
| M26 | Workshop and repair work orders | 3 | 5 | 1 | 4 |
| M27 | Spare parts, tyres and consumables inventory | 4 | 9 | 1 | 4 |
| M28 | Procurement and supplier management | 4 | 9 | 1 | 4 |
| M29 | Human resources and employee lifecycle | 5 | 8 | 1 | 4 |
| M30 | Attendance, shifts and timesheets | 3 | 5 | 1 | 4 |
| M31 | Payroll and employee compensation | 4 | 5 | 1 | 5 |
| M32 | General ledger and financial reporting | 5 | 10 | 1 | 5 |
| M33 | Cashier shifts, cash and collections | 4 | 5 | 1 | 4 |
| M34 | Treasury, banking and settlements | 5 | 6 | 1 | 5 |
| M35 | Expenses, advances and reimbursement | 3 | 4 | 1 | 4 |
| M36 | Budgeting and expenditure control | 3 | 4 | 1 | 4 |
| M37 | Fixed assets and depreciation | 3 | 5 | 1 | 4 |
| M38 | Insurance policies and claims | 3 | 3 | 1 | 4 |
| M39 | Safety, incidents and emergency management | 3 | 4 | 1 | 4 |
| M40 | Regulatory compliance and policy register | 4 | 6 | 1 | 4 |
| M41 | Customer support, refunds and disputes | 4 | 4 | 1 | 4 |
| M42 | Marketing, promotions and communications | 4 | 5 | 1 | 4 |
| M43 | Document management and records | 3 | 5 | 1 | 4 |
| M44 | Business intelligence, reports and exports | 4 | 4 | 1 | 5 |
| M45 | Administration, security and integrations | 8 | 20 | 2 | 6 |

### M01 — Executive management

**Module key:** `executive` | **Lucide icon:** `layout-dashboard`

Company oversight with branch, route, trip, fleet and financial drilldown; management action tracking; role-filtered KPIs; dated snapshots and freshness

**Eligible roles:** AUDITOR, FINANCE_MANAGER, HQ_EXEC, OPERATIONS_MANAGER

**Business dependencies:** M02, M04, M08, M16, M21, M32, M44

#### Pages, features, forms and actions

##### M01-P01 — Executive overview

- **Route:** `/erp/executive/overview` | **Type:** dashboard | **Icon:** `layout-dashboard`
- **Query:** `GET /api/v1/executive/overview` | **Read permission:** `executive.m01-p01.read`
- **Roles:** HQ_EXEC, FINANCE_MANAGER, OPERATIONS_MANAGER, AUDITOR
- **Shell:** Shared dashboard contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** date range (`date_range`, date_or_time_or_range_by_context), branch (`branch`, authorized_reference_or_display), route (`route`, authorized_reference_or_display), service class (`service_class`, domain_enum_or_reference), comparison period (`comparison_period`, date_or_time_or_range_by_context)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| View revenue and earned revenue,occupancy,contribution,cash exceptions,safety alerts | `GET /api/v1/executive/overview/queries/view-revenue-and-earned-revenue-occupancy-contribution-cash-exceptions-safety-alerts` | AUDITOR, FINANCE_MANAGER, HQ_EXEC, OPERATIONS_MANAGER | `executive.m01-p01.view-revenue-and-earned-revenue-occupancy-contribution-cash-exceptions-safety-alerts` | Per applicable risk/threshold |
| drill down to source | `GET /api/v1/executive/overview/queries/drill-down-to-source` | AUDITOR, FINANCE_MANAGER, HQ_EXEC, OPERATIONS_MANAGER | `executive.m01-p01.drill-down-to-source` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M01-P02 — Performance explorer

- **Route:** `/erp/executive/performance` | **Type:** report | **Icon:** `layout-dashboard`
- **Query:** `GET /api/v1/executive/performance` | **Read permission:** `executive.m01-p02.read`
- **Roles:** HQ_EXEC, FINANCE_MANAGER, OPERATIONS_MANAGER, AUDITOR
- **Shell:** Shared report contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** period (`period`, date_or_time_or_range_by_context), branch (`branch`, authorized_reference_or_display), route (`route`, authorized_reference_or_display), vehicle (`vehicle`, authorized_reference_or_display), metric (`metric`, bounded_text_or_domain_specific_value), grouping (`grouping`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Compare branches and routes | `GET /api/v1/executive/performance/queries/compare-branches-and-routes` | AUDITOR, FINANCE_MANAGER, HQ_EXEC, OPERATIONS_MANAGER | `executive.m01-p02.compare-branches-and-routes` | Per applicable risk/threshold |
| drill down | `GET /api/v1/executive/performance/queries/drill-down` | AUDITOR, FINANCE_MANAGER, HQ_EXEC, OPERATIONS_MANAGER | `executive.m01-p02.drill-down` | Per applicable risk/threshold |
| export scoped data | `GET /api/v1/executive/performance/queries/export-scoped-data` | AUDITOR, FINANCE_MANAGER, HQ_EXEC, OPERATIONS_MANAGER | `executive.m01-p02.export-scoped-data` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M01-P03 — Management action register

- **Route:** `/erp/executive/actions` | **Type:** workbench | **Icon:** `layout-dashboard`
- **Query:** `GET /api/v1/executive/actions` | **Read permission:** `executive.m01-p03.read`
- **Roles:** HQ_EXEC, OPERATIONS_MANAGER, FINANCE_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** owner (`owner`, authorized_reference_or_display), due date (`due_date`, date_or_time_or_range_by_context), priority (`priority`, domain_enum_or_reference), source alert (`source_alert`, bounded_text_or_domain_specific_value), description (`description`, bounded_text_or_domain_specific_value), resolution evidence (`resolution_evidence`, authorized_document_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Assign action | `POST /api/v1/executive/actions/commands/assign-action` | FINANCE_MANAGER, OPERATIONS_MANAGER | `executive.m01-p03.assign-action` | Per applicable risk/threshold |
| acknowledge | `POST /api/v1/executive/actions/commands/acknowledge` | FINANCE_MANAGER, OPERATIONS_MANAGER | `executive.m01-p03.acknowledge` | Per applicable risk/threshold |
| resolve | `POST /api/v1/executive/actions/commands/resolve` | FINANCE_MANAGER, OPERATIONS_MANAGER | `executive.m01-p03.resolve` | Per applicable risk/threshold |
| reopen | `POST /api/v1/executive/actions/commands/reopen` | FINANCE_MANAGER, OPERATIONS_MANAGER | `executive.m01-p03.reopen` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `executive.management_action` | `source_type:text`, `source_id:uuid`, `owner_id:uuid`, `due_at:timestamptz`, `priority:enum`, `description:text`, `status:enum`, `resolution:text` |
| `executive.metric_snapshot` | `metric_code:text`, `dimension_key:text`, `period_start:timestamptz`, `period_end:timestamptz`, `value:numeric`, `as_of:timestamptz`, `definition_version:text` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M01-W01 — Executive exception resolution

1. Find anomaly in scoped dashboard
2. inspect source transaction and freshness
3. assign accountable owner and deadline
4. owner records evidence
5. supervisor closes or reopens

**State model:** `OPEN>ASSIGNED>IN_PROGRESS>RESOLVED>REOPENED`

**Hard rules:** Never edit source financial record from a dashboard; refresh lag is visible.

**Events:** `management.action.assigned`, `management.action.resolved`

#### Required reports

- Daily management pack
- branch ranking
- route contribution
- cash variance
- service reliability
- overdue actions

#### Acceptance tests

- **M01-T01:** Reconcile revenue drilldown against posted journals
- **M01-T02:** filtering HQ and branch scopes returns correct totals
- **M01-T03:** dashboard never exposes unauthorized payroll or customer PII

---

### M02 — Branch and terminal management

**Module key:** `branches` | **Lucide icon:** `building-2`

Single legal operator with headquarters, branches, terminals, counters, warehouses, bays, opening calendars and reporting lines; no tenant marketplace

**Eligible roles:** AUDITOR, BRANCH_MANAGER, HQ_ADMIN, OPERATIONS_MANAGER

**Business dependencies:** M45

#### Pages, features, forms and actions

##### M02-P01 — Company profile

- **Route:** `/erp/branches/company` | **Type:** form | **Icon:** `building-2`
- **Query:** `GET /api/v1/branches/company` | **Read permission:** `branches.m02-p01.read`
- **Roles:** HQ_ADMIN
- **Shell:** Shared form contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** legal name (`legal_name`, bounded_text_or_domain_specific_value), trade name (`trade_name`, bounded_text_or_domain_specific_value), registration (`registration`, bounded_text_or_domain_specific_value), tax ID (`tax_id`, bounded_text_or_domain_specific_value), contact (`contact`, bounded_text_or_domain_specific_value), address (`address`, bounded_text_or_domain_specific_value), base currency (`base_currency`, bounded_text_or_domain_specific_value), time zone (`time_zone`, date_or_time_or_range_by_context), logo (`logo`, authorized_document_reference_or_display), legal documents (`legal_documents`, authorized_document_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Update versioned profile | `POST /api/v1/branches/company/commands/update-versioned-profile` | HQ_ADMIN | `branches.m02-p01.update-versioned-profile` | Per applicable risk/threshold |
| configure receipt identity | `POST /api/v1/branches/company/commands/configure-receipt-identity` | HQ_ADMIN | `branches.m02-p01.configure-receipt-identity` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M02-P02 — Branches and terminals

- **Route:** `/erp/branches/locations` | **Type:** registry | **Icon:** `building-2`
- **Query:** `GET /api/v1/branches/locations` | **Read permission:** `branches.m02-p02.read`
- **Roles:** HQ_ADMIN, OPERATIONS_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** code (`code`, bounded_text_or_domain_specific_value), name (`name`, bounded_text_or_domain_specific_value), type (`type`, domain_enum_or_reference), parent branch (`parent_branch`, authorized_reference_or_display), city (`city`, bounded_text_or_domain_specific_value), address (`address`, bounded_text_or_domain_specific_value), coordinates (`coordinates`, geospatial_or_location), manager (`manager`, authorized_reference_or_display), opening hours (`opening_hours`, decimal_or_integer_with_unit), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create | `POST /api/v1/branches/locations/commands/create` | HQ_ADMIN, OPERATIONS_MANAGER | `branches.m02-p02.create` | Per applicable risk/threshold |
| edit | `POST /api/v1/branches/locations/commands/edit` | HQ_ADMIN, OPERATIONS_MANAGER | `branches.m02-p02.edit` | Per applicable risk/threshold |
| activate | `POST /api/v1/branches/locations/commands/activate` | HQ_ADMIN, OPERATIONS_MANAGER | `branches.m02-p02.activate` | Per applicable risk/threshold |
| suspend | `POST /api/v1/branches/locations/commands/suspend` | HQ_ADMIN, OPERATIONS_MANAGER | `branches.m02-p02.suspend` | Per applicable risk/threshold |
| archive | `POST /api/v1/branches/locations/commands/archive` | HQ_ADMIN, OPERATIONS_MANAGER | `branches.m02-p02.archive` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M02-P03 — Counters and facilities

- **Route:** `/erp/branches/counters` | **Type:** registry | **Icon:** `building-2`
- **Query:** `GET /api/v1/branches/counters` | **Read permission:** `branches.m02-p03.read`
- **Roles:** HQ_ADMIN, BRANCH_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** branch (`branch`, authorized_reference_or_display), terminal (`terminal`, bounded_text_or_domain_specific_value), counter code (`counter_code`, decimal_or_integer_with_unit), device assignment (`device_assignment`, authorized_reference_or_display), boarding gate (`boarding_gate`, authorized_reference_or_display), warehouse (`warehouse`, authorized_reference_or_display), operating shift (`operating_shift`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Register | `POST /api/v1/branches/counters/commands/register` | BRANCH_MANAGER, HQ_ADMIN | `branches.m02-p03.register` | Per applicable risk/threshold |
| assign | `POST /api/v1/branches/counters/commands/assign` | BRANCH_MANAGER, HQ_ADMIN | `branches.m02-p03.assign` | Per applicable risk/threshold |
| deactivate | `POST /api/v1/branches/counters/commands/deactivate` | BRANCH_MANAGER, HQ_ADMIN | `branches.m02-p03.deactivate` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M02-P04 — Branch assignments

- **Route:** `/erp/branches/scope` | **Type:** workbench | **Icon:** `building-2`
- **Query:** `GET /api/v1/branches/scope` | **Read permission:** `branches.m02-p04.read`
- **Roles:** HQ_ADMIN, BRANCH_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** employee (`employee`, authorized_reference_or_display), branch (`branch`, authorized_reference_or_display), role (`role`, authorized_reference_or_display), valid from (`valid_from`, date_or_time_or_range_by_context), valid until (`valid_until`, date_or_time_or_range_by_context), delegation reason (`delegation_reason`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Request assignment | `POST /api/v1/branches/scope/commands/request-assignment` | BRANCH_MANAGER, HQ_ADMIN | `branches.m02-p04.request-assignment` | Per applicable risk/threshold |
| approve | `POST /api/v1/branches/scope/commands/approve` | HQ_ADMIN | `branches.m02-p04.approve` | Required |
| revoke | `POST /api/v1/branches/scope/commands/revoke` | BRANCH_MANAGER, HQ_ADMIN | `branches.m02-p04.revoke` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `branches.company_profile` | `legal_name:text`, `trade_name:text`, `registration_no:text`, `tax_id:text`, `base_currency:char3`, `timezone:text`, `logo_object_id:uuid`, `config_version:int` |
| `branches.branch` | `code:text`, `name:text`, `kind:enum`, `parent_id:uuid`, `city:text`, `address:text`, `location:geography`, `manager_id:uuid`, `status:enum` |
| `branches.terminal` | `branch_id:uuid`, `code:text`, `name:text`, `address:text`, `status:enum` |
| `branches.counter` | `terminal_id:uuid`, `code:text`, `kind:enum`, `device_id:uuid`, `status:enum` |
| `branches.gate` | `terminal_id:uuid`, `code:text`, `accessible:bool`, `status:enum` |
| `branches.branch_calendar` | `branch_id:uuid`, `weekday:int`, `opens_at:time`, `closes_at:time`, `exception_date:date` |
| `branches.branch_assignment` | `user_id:uuid`, `branch_id:uuid`, `role_id:uuid`, `valid_from:timestamptz`, `valid_to:timestamptz`, `status:enum` |
| `branches.counter_shift_assignment` | `counter_id:uuid`, `employee_id:uuid`, `valid_range:tstzrange`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M02-W01 — Open a branch

1. Draft branch with unique code and manager
2. configure terminals,counters,calendar,bank/cash account and permissions
3. HQ validates readiness
4. activate
5. suspend new transactions during closure
6. reconcile open transactions and archive

**State model:** `DRAFT>ACTIVE>SUSPENDED>ARCHIVED`

**Hard rules:** No hard delete when referenced; retain historical branch attribution; no suspension while an unsafe active trip would be orphaned.

**Events:** `branch.activated`, `branch.suspended`

#### Required reports

- Branch directory
- operating hours
- counter and device register
- staff assignment history

#### Acceptance tests

- **M02-T01:** Branch A staff cannot read Branch B financial data
- **M02-T02:** archive blocks new transactions but historical records remain
- **M02-T03:** duplicate branch code rejected

---

### M03 — Route and stop management

**Module key:** `routes` | **Lucide icon:** `route`

Cities, stop sequence, terminals, pickup/dropoff permissions, distance, durations, route geometry, route versioning, detours and service calendars

**Eligible roles:** AUDITOR, BRANCH_MANAGER, DISPATCHER, OPERATIONS_MANAGER

**Business dependencies:** M02

#### Pages, features, forms and actions

##### M03-P01 — Route registry

- **Route:** `/erp/routes/routes` | **Type:** registry | **Icon:** `route`
- **Query:** `GET /api/v1/routes/routes` | **Read permission:** `routes.m03-p01.read`
- **Roles:** OPERATIONS_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** route code (`route_code`, authorized_reference_or_display), origin (`origin`, bounded_text_or_domain_specific_value), destination (`destination`, bounded_text_or_domain_specific_value), service type (`service_type`, domain_enum_or_reference), active version (`active_version`, bounded_text_or_domain_specific_value), distance (`distance`, decimal_or_integer_with_unit), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create draft | `POST /api/v1/routes/routes/commands/create-draft` | OPERATIONS_MANAGER | `routes.m03-p01.create-draft` | Per applicable risk/threshold |
| duplicate | `POST /api/v1/routes/routes/commands/duplicate` | OPERATIONS_MANAGER | `routes.m03-p01.duplicate` | Per applicable risk/threshold |
| retire | `POST /api/v1/routes/routes/commands/retire` | OPERATIONS_MANAGER | `routes.m03-p01.retire` | Per applicable risk/threshold |
| view map | `GET /api/v1/routes/routes/queries/view-map` | OPERATIONS_MANAGER | `routes.m03-p01.view-map` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M03-P02 — Route editor

- **Route:** `/erp/routes/routes/:id/stops` | **Type:** editor | **Icon:** `route`
- **Query:** `GET /api/v1/routes/routes/{id}/stops` | **Read permission:** `routes.m03-p02.read`
- **Roles:** OPERATIONS_MANAGER
- **Shell:** Shared editor contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** stop sequence (`stop_sequence`, decimal_or_integer_with_unit), terminal (`terminal`, bounded_text_or_domain_specific_value), coordinates (`coordinates`, geospatial_or_location), distance from origin (`distance_from_origin`, decimal_or_integer_with_unit), arrival offset (`arrival_offset`, date_or_time_or_range_by_context), departure offset (`departure_offset`, date_or_time_or_range_by_context), pickup allowed (`pickup_allowed`, bounded_text_or_domain_specific_value), dropoff allowed (`dropoff_allowed`, bounded_text_or_domain_specific_value), accessible (`accessible`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Add/reorder stops | `POST /api/v1/routes/routes/{id}/stops/commands/add-reorder-stops` | OPERATIONS_MANAGER | `routes.m03-p02.add-reorder-stops` | Per applicable risk/threshold |
| validate | `POST /api/v1/routes/routes/{id}/stops/commands/validate` | OPERATIONS_MANAGER | `routes.m03-p02.validate` | Per applicable risk/threshold |
| save draft | `POST /api/v1/routes/routes/{id}/stops/commands/save-draft` | OPERATIONS_MANAGER | `routes.m03-p02.save-draft` | Per applicable risk/threshold |
| publish version | `POST /api/v1/routes/routes/{id}/stops/commands/publish-version` | OPERATIONS_MANAGER | `routes.m03-p02.publish-version` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M03-P03 — Service calendars

- **Route:** `/erp/routes/calendars` | **Type:** registry | **Icon:** `route`
- **Query:** `GET /api/v1/routes/calendars` | **Read permission:** `routes.m03-p03.read`
- **Roles:** OPERATIONS_MANAGER, DISPATCHER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** route (`route`, authorized_reference_or_display), weekday (`weekday`, bounded_text_or_domain_specific_value), start date (`start_date`, date_or_time_or_range_by_context), end date (`end_date`, date_or_time_or_range_by_context), exception date (`exception_date`, date_or_time_or_range_by_context), service availability (`service_availability`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Configure | `POST /api/v1/routes/calendars/commands/configure` | DISPATCHER, OPERATIONS_MANAGER | `routes.m03-p03.configure` | Per applicable risk/threshold |
| approve | `POST /api/v1/routes/calendars/commands/approve` | OPERATIONS_MANAGER | `routes.m03-p03.approve` | Required |
| suspend | `POST /api/v1/routes/calendars/commands/suspend` | DISPATCHER, OPERATIONS_MANAGER | `routes.m03-p03.suspend` | Per applicable risk/threshold |
| preview dates | `GET /api/v1/routes/calendars/queries/preview-dates` | DISPATCHER, OPERATIONS_MANAGER | `routes.m03-p03.preview-dates` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M03-P04 — Detours and closures

- **Route:** `/erp/routes/detours` | **Type:** workbench | **Icon:** `route`
- **Query:** `GET /api/v1/routes/detours` | **Read permission:** `routes.m03-p04.read`
- **Roles:** OPERATIONS_MANAGER, DISPATCHER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** route version (`route_version`, authorized_reference_or_display), affected stops (`affected_stops`, authorized_reference_or_display), start (`start`, bounded_text_or_domain_specific_value), end (`end`, bounded_text_or_domain_specific_value), reason (`reason`, bounded_text_or_domain_specific_value), alternative geometry (`alternative_geometry`, geospatial_or_location), impact (`impact`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Request | `POST /api/v1/routes/detours/commands/request` | DISPATCHER, OPERATIONS_MANAGER | `routes.m03-p04.request` | Per applicable risk/threshold |
| approve | `POST /api/v1/routes/detours/commands/approve` | OPERATIONS_MANAGER | `routes.m03-p04.approve` | Required |
| notify affected trips | `POST /api/v1/routes/detours/commands/notify-affected-trips` | DISPATCHER, OPERATIONS_MANAGER | `routes.m03-p04.notify-affected-trips` | Per applicable risk/threshold |
| expire | `POST /api/v1/routes/detours/commands/expire` | DISPATCHER, OPERATIONS_MANAGER | `routes.m03-p04.expire` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `routes.stop` | `code:text`, `name:text`, `terminal_id:uuid`, `location:geography`, `pickup_allowed:bool`, `dropoff_allowed:bool`, `status:enum` |
| `routes.route` | `code:text`, `name:text`, `origin_stop_id:uuid`, `destination_stop_id:uuid`, `status:enum` |
| `routes.route_version` | `route_id:uuid`, `version:int`, `valid_from:timestamptz`, `shape:geometry`, `distance_m:int`, `status:enum` |
| `routes.route_stop` | `route_version_id:uuid`, `stop_id:uuid`, `sequence:int`, `distance_m:int`, `arrival_offset_min:int`, `departure_offset_min:int`, `pickup_allowed:bool`, `dropoff_allowed:bool` |
| `routes.service_calendar` | `route_id:uuid`, `weekdays:jsonb`, `start_date:date`, `end_date:date`, `status:enum` |
| `routes.calendar_exception` | `calendar_id:uuid`, `service_date:date`, `operation:enum` |
| `routes.route_detour` | `route_version_id:uuid`, `starts_at:timestamptz`, `ends_at:timestamptz`, `reason:text`, `alternative_shape:geometry`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M03-W01 — Publish route

1. Define stops and service calendar
2. validate strictly increasing sequence and offsets
3. approve route version
4. effective date publishes
5. new trips snapshot version
6. future detour impact reviewed and passengers notified

**State model:** `DRAFT>VALIDATED>PUBLISHED>RETIRED`

**Hard rules:** Never mutate stops of published trip; routes with existing reservations require controlled rescheduling; support same stop visited twice by sequence.

**Events:** `route.version.published`, `route.detour.approved`

#### Required reports

- Route catalogue
- distance and duration
- stop usage
- service calendar
- route changes

#### Acceptance tests

- **M03-T01:** Reject invalid stop order and decreasing distance
- **M03-T02:** published trip keeps original stop sequence
- **M03-T03:** calendar exceptions override weekly calendar

---

### M04 — Trip scheduling and operations

**Module key:** `trips` | **Lucide icon:** `calendar-days`

Recurring and ad hoc departures, timetable generation, trip snapshots, class, assignments, delay, disruption, cancellation, substitution, actual stop times and closure

**Eligible roles:** AUDITOR, BRANCH_MANAGER, CONDUCTOR, DISPATCHER, DRIVER, OPERATIONS_MANAGER

**Business dependencies:** M02, M03, M05, M06, M23

#### Pages, features, forms and actions

##### M04-P01 — Departure calendar

- **Route:** `/erp/trips/calendar` | **Type:** calendar | **Icon:** `calendar-days`
- **Query:** `GET /api/v1/trips/calendar` | **Read permission:** `trips.m04-p01.read`
- **Roles:** OPERATIONS_MANAGER, DISPATCHER
- **Shell:** Shared calendar contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** date range (`date_range`, date_or_time_or_range_by_context), route (`route`, authorized_reference_or_display), branch (`branch`, authorized_reference_or_display), vehicle (`vehicle`, authorized_reference_or_display), crew (`crew`, bounded_text_or_domain_specific_value), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Generate recurring trips | `POST /api/v1/trips/calendar/commands/generate-recurring-trips` | DISPATCHER, OPERATIONS_MANAGER | `trips.m04-p01.generate-recurring-trips` | Per applicable risk/threshold |
| create ad hoc | `POST /api/v1/trips/calendar/commands/create-ad-hoc` | DISPATCHER, OPERATIONS_MANAGER | `trips.m04-p01.create-ad-hoc` | Per applicable risk/threshold |
| view availability | `GET /api/v1/trips/calendar/queries/view-availability` | DISPATCHER, OPERATIONS_MANAGER | `trips.m04-p01.view-availability` | Per applicable risk/threshold |
| reschedule | `POST /api/v1/trips/calendar/commands/reschedule` | DISPATCHER, OPERATIONS_MANAGER | `trips.m04-p01.reschedule` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M04-P02 — Trip list

- **Route:** `/erp/trips/trips` | **Type:** registry | **Icon:** `calendar-days`
- **Query:** `GET /api/v1/trips/trips` | **Read permission:** `trips.m04-p02.read`
- **Roles:** OPERATIONS_MANAGER, DISPATCHER, BRANCH_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** service date (`service_date`, date_or_time_or_range_by_context), trip code (`trip_code`, authorized_reference_or_display), route (`route`, authorized_reference_or_display), vehicle (`vehicle`, authorized_reference_or_display), driver (`driver`, authorized_reference_or_display), planned departure (`planned_departure`, bounded_text_or_domain_specific_value), actual departure (`actual_departure`, bounded_text_or_domain_specific_value), occupancy (`occupancy`, bounded_text_or_domain_specific_value), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Filter | `GET /api/v1/trips/trips/queries/filter` | BRANCH_MANAGER, DISPATCHER, OPERATIONS_MANAGER | `trips.m04-p02.filter` | Per applicable risk/threshold |
| publish | `POST /api/v1/trips/trips/commands/publish` | OPERATIONS_MANAGER | `trips.m04-p02.publish` | Per applicable risk/threshold |
| inspect | `GET /api/v1/trips/trips/queries/inspect` | BRANCH_MANAGER, DISPATCHER, OPERATIONS_MANAGER | `trips.m04-p02.inspect` | Per applicable risk/threshold |
| cancel request | `POST /api/v1/trips/trips/commands/cancel-request` | BRANCH_MANAGER, DISPATCHER, OPERATIONS_MANAGER | `trips.m04-p02.cancel-request` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M04-P03 — Trip control centre

- **Route:** `/erp/trips/trips/:id` | **Type:** detail | **Icon:** `calendar-days`
- **Query:** `GET /api/v1/trips/trips/{id}` | **Read permission:** `trips.m04-p03.read`
- **Roles:** OPERATIONS_MANAGER, DISPATCHER, CONDUCTOR, DRIVER
- **Shell:** Shared detail contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** route snapshot (`route_snapshot`, authorized_reference_or_display), stop times (`stop_times`, date_or_time_or_range_by_context), vehicle layout (`vehicle_layout`, authorized_reference_or_display), crew (`crew`, bounded_text_or_domain_specific_value), capacity (`capacity`, decimal_or_integer_with_unit), passenger count (`passenger_count`, decimal_or_integer_with_unit), parcels (`parcels`, bounded_text_or_domain_specific_value), alerts (`alerts`, bounded_text_or_domain_specific_value), disruption reason (`disruption_reason`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Assign | `POST /api/v1/trips/trips/{id}/commands/assign` | DISPATCHER, OPERATIONS_MANAGER | `trips.m04-p03.assign` | Per applicable risk/threshold |
| publish | `POST /api/v1/trips/trips/{id}/commands/publish` | OPERATIONS_MANAGER | `trips.m04-p03.publish` | Per applicable risk/threshold |
| open boarding | `POST /api/v1/trips/trips/{id}/commands/open-boarding` | DISPATCHER | `trips.m04-p03.open-boarding` | Per applicable risk/threshold |
| delay | `POST /api/v1/trips/trips/{id}/commands/delay` | DISPATCHER, OPERATIONS_MANAGER | `trips.m04-p03.delay` | Per applicable risk/threshold |
| substitute | `POST /api/v1/trips/trips/{id}/commands/substitute` | DISPATCHER, OPERATIONS_MANAGER | `trips.m04-p03.substitute` | Per applicable risk/threshold |
| record stop arrival/departure | `POST /api/v1/trips/trips/{id}/commands/record-stop-arrival-departure` | CONDUCTOR, DISPATCHER, DRIVER | `trips.m04-p03.record-stop-arrival-departure` | Per applicable risk/threshold |
| arrive | `POST /api/v1/trips/trips/{id}/commands/arrive` | DISPATCHER, DRIVER | `trips.m04-p03.arrive` | Per applicable risk/threshold |
| request close | `POST /api/v1/trips/trips/{id}/commands/request-close` | DISPATCHER, OPERATIONS_MANAGER | `trips.m04-p03.request-close` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M04-P04 — Disruption workbench

- **Route:** `/erp/trips/disruptions` | **Type:** workbench | **Icon:** `calendar-days`
- **Query:** `GET /api/v1/trips/disruptions` | **Read permission:** `trips.m04-p04.read`
- **Roles:** OPERATIONS_MANAGER, DISPATCHER, BRANCH_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** affected trip (`affected_trip`, authorized_reference_or_display), reason (`reason`, bounded_text_or_domain_specific_value), proposed departure (`proposed_departure`, bounded_text_or_domain_specific_value), substitute vehicle (`substitute_vehicle`, authorized_reference_or_display), affected bookings (`affected_bookings`, authorized_reference_or_display), notification channel (`notification_channel`, domain_enum_or_reference), refund choice (`refund_choice`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Assess impact | `POST /api/v1/trips/disruptions/commands/assess-impact` | BRANCH_MANAGER, DISPATCHER, OPERATIONS_MANAGER | `trips.m04-p04.assess-impact` | Per applicable risk/threshold |
| approve | `POST /api/v1/trips/disruptions/commands/approve` | OPERATIONS_MANAGER | `trips.m04-p04.approve` | Required |
| re-accommodate | `POST /api/v1/trips/disruptions/commands/re-accommodate` | BRANCH_MANAGER, OPERATIONS_MANAGER | `trips.m04-p04.re-accommodate` | Per applicable risk/threshold |
| cancel | `POST /api/v1/trips/disruptions/commands/cancel` | OPERATIONS_MANAGER | `trips.m04-p04.cancel` | Per applicable risk/threshold |
| notify | `POST /api/v1/trips/disruptions/commands/notify` | BRANCH_MANAGER, DISPATCHER, OPERATIONS_MANAGER | `trips.m04-p04.notify` | Per applicable risk/threshold |
| reconcile | `POST /api/v1/trips/disruptions/commands/reconcile` | BRANCH_MANAGER, DISPATCHER, OPERATIONS_MANAGER | `trips.m04-p04.reconcile` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `trips.trip_template` | `route_version_id:uuid`, `calendar_id:uuid`, `departure_local:time`, `service_class:enum`, `default_layout_id:uuid`, `status:enum` |
| `trips.trip` | `code:text`, `route_version_id:uuid`, `origin_branch_id:uuid`, `service_date:date`, `planned_departure:timestamptz`, `planned_arrival:timestamptz`, `vehicle_id:uuid`, `layout_version_id:uuid`, `service_class:enum`, `status:enum`, `disruption_status:enum` |
| `trips.trip_stop` | `trip_id:uuid`, `sequence:int`, `stop_id:uuid`, `planned_arrival:timestamptz`, `planned_departure:timestamptz`, `actual_arrival:timestamptz`, `actual_departure:timestamptz`, `pickup_allowed:bool`, `dropoff_allowed:bool` |
| `trips.trip_assignment` | `trip_id:uuid`, `vehicle_id:uuid`, `employee_id:uuid`, `assignment_role:enum`, `planned_range:tstzrange`, `status:enum` |
| `trips.trip_disruption` | `trip_id:uuid`, `reason_code:text`, `description:text`, `proposed_departure:timestamptz`, `new_vehicle_id:uuid`, `status:enum`, `approved_by:uuid` |
| `trips.trip_state_transition` | `trip_id:uuid`, `from_state:enum`, `to_state:enum`, `reason:text`, `actor_id:uuid`, `occurred_at:timestamptz` |
| `trips.trip_cost_allocation` | `trip_id:uuid`, `source_type:enum`, `source_id:uuid`, `cost_center_id:uuid`, `amount_minor:bigint`, `currency:char3`, `allocation_version:text` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M04-W01 — Schedule and operate trip

1. Generate unique service-date departure
2. snapshot route/layout/pricing applicability
3. assign eligible vehicle/crew without overlap
4. publish for sale
5. dispatch gate clears
6. operate stops
7. arrive
8. reconcile passengers/parcels/cash
9. close

**State model:** `DRAFT>SCHEDULED>PUBLISHED>BOARDING>DEPARTED>ARRIVED>RECONCILED>CLOSED; predeparture CANCELLED`

**Hard rules:** No departure without M22 release; no deleting sold trips; in-transit disruption is orthogonal, never pretend journey did not occur.

**Events:** `trip.published`, `trip.delayed`, `trip.cancelled`, `trip.arrived`, `trip.closed`

##### M04-W02 — Vehicle substitution or cancellation

1. Freeze sales
2. calculate seat/weight and accessibility impacts
3. choose compatible substitute or re-accommodate/refund with approval
4. atomically migrate claims or cancel eligible unused segments
5. regenerate manifest and invalidate replaced QR
6. notify and reconcile

**State model:** `REQUESTED>ASSESSED>APPROVED>APPLIED>RECONCILED`

**Hard rules:** Do not reduce sold capacity silently; prevent departure until unresolved passenger/cargo cases handled.

**Events:** `trip.vehicle.substituted`, `trip.disruption.applied`

#### Required reports

- Departures and arrivals
- on-time performance
- vehicle utilization
- trip exceptions
- cancelled trips
- occupancy by segment

#### Acceptance tests

- **M04-T01:** Reject overlapping assignments
- **M04-T02:** substitution with lower capacity cannot silently lose bookings
- **M04-T03:** trip closed only after operational and finance reconciliation
- **M04-T04:** generation rerun does not duplicate departures

---

### M05 — Fleet and vehicle registry

**Module key:** `fleet` | **Lucide icon:** `bus-front`

Buses,minibuses,cars,trucks,trailers,ownership/lease,vehicle class,capacity,documents,inspection and lifecycle; fleet asset link

**Eligible roles:** AUDITOR, DISPATCHER, FLEET_MANAGER, MECHANIC, OPERATIONS_MANAGER

**Business dependencies:** M02

#### Pages, features, forms and actions

##### M05-P01 — Vehicle register

- **Route:** `/erp/fleet/vehicles` | **Type:** registry | **Icon:** `bus-front`
- **Query:** `GET /api/v1/fleet/vehicles` | **Read permission:** `fleet.m05-p01.read`
- **Roles:** FLEET_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** fleet code (`fleet_code`, bounded_text_or_domain_specific_value), plate (`plate`, bounded_text_or_domain_specific_value), VIN (`vin`, bounded_text_or_domain_specific_value), make (`make`, bounded_text_or_domain_specific_value), model (`model`, bounded_text_or_domain_specific_value), year (`year`, bounded_text_or_domain_specific_value), type (`type`, domain_enum_or_reference), home branch (`home_branch`, authorized_reference_or_display), ownership (`ownership`, authorized_reference_or_display), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Register | `POST /api/v1/fleet/vehicles/commands/register` | FLEET_MANAGER | `fleet.m05-p01.register` | Per applicable risk/threshold |
| update | `POST /api/v1/fleet/vehicles/commands/update` | FLEET_MANAGER | `fleet.m05-p01.update` | Per applicable risk/threshold |
| assign layout | `POST /api/v1/fleet/vehicles/commands/assign-layout` | FLEET_MANAGER | `fleet.m05-p01.assign-layout` | Per applicable risk/threshold |
| transfer | `POST /api/v1/fleet/vehicles/commands/transfer` | FLEET_MANAGER | `fleet.m05-p01.transfer` | Per applicable risk/threshold |
| retire | `POST /api/v1/fleet/vehicles/commands/retire` | FLEET_MANAGER | `fleet.m05-p01.retire` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M05-P02 — Vehicle dossier

- **Route:** `/erp/fleet/vehicles/:id` | **Type:** detail | **Icon:** `bus-front`
- **Query:** `GET /api/v1/fleet/vehicles/{id}` | **Read permission:** `fleet.m05-p02.read`
- **Roles:** FLEET_MANAGER, MECHANIC, DISPATCHER
- **Shell:** Shared detail contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** capacity (`capacity`, decimal_or_integer_with_unit), seats (`seats`, bounded_text_or_domain_specific_value), axles (`axles`, bounded_text_or_domain_specific_value), payload kg (`payload_kg`, bounded_text_or_domain_specific_value), volume m3 (`volume_m3`, decimal_or_integer_with_unit), odometer (`odometer`, decimal_or_integer_with_unit), engine (`engine`, bounded_text_or_domain_specific_value), insurance (`insurance`, bounded_text_or_domain_specific_value), permit (`permit`, bounded_text_or_domain_specific_value), inspection expiry (`inspection_expiry`, date_or_time_or_range_by_context), device (`device`, authorized_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| View service history | `GET /api/v1/fleet/vehicles/{id}/queries/view-service-history` | DISPATCHER, FLEET_MANAGER, MECHANIC | `fleet.m05-p02.view-service-history` | Per applicable risk/threshold |
| upload documents | `POST /api/v1/fleet/vehicles/{id}/commands/upload-documents` | DISPATCHER, FLEET_MANAGER, MECHANIC | `fleet.m05-p02.upload-documents` | Per applicable risk/threshold |
| record odometer | `POST /api/v1/fleet/vehicles/{id}/commands/record-odometer` | FLEET_MANAGER, MECHANIC | `fleet.m05-p02.record-odometer` | Per applicable risk/threshold |
| restrict availability | `POST /api/v1/fleet/vehicles/{id}/commands/restrict-availability` | FLEET_MANAGER | `fleet.m05-p02.restrict-availability` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M05-P03 — Availability board

- **Route:** `/erp/fleet/availability` | **Type:** workbench | **Icon:** `bus-front`
- **Query:** `GET /api/v1/fleet/availability` | **Read permission:** `fleet.m05-p03.read`
- **Roles:** FLEET_MANAGER, DISPATCHER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** branch (`branch`, authorized_reference_or_display), vehicle class (`vehicle_class`, domain_enum_or_reference), date/time (`date_time`, date_or_time_or_range_by_context), assignment (`assignment`, bounded_text_or_domain_specific_value), maintenance block (`maintenance_block`, bounded_text_or_domain_specific_value), document status (`document_status`, authorized_document_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Search eligible vehicles | `GET /api/v1/fleet/availability/queries/search-eligible-vehicles` | DISPATCHER, FLEET_MANAGER | `fleet.m05-p03.search-eligible-vehicles` | Per applicable risk/threshold |
| reserve operational availability | `POST /api/v1/fleet/availability/commands/reserve-operational-availability` | DISPATCHER, FLEET_MANAGER | `fleet.m05-p03.reserve-operational-availability` | Per applicable risk/threshold |
| mark out of service | `POST /api/v1/fleet/availability/commands/mark-out-of-service` | DISPATCHER, FLEET_MANAGER | `fleet.m05-p03.mark-out-of-service` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `fleet.vehicle` | `fleet_code:text`, `plate:text`, `vin:text`, `make:text`, `model:text`, `year:int`, `vehicle_type:enum`, `home_branch_id:uuid`, `ownership:enum`, `seat_capacity:int`, `payload_kg:numeric`, `cargo_volume_m3:numeric`, `odometer_km:bigint`, `status:enum`, `asset_id:uuid` |
| `fleet.vehicle_document` | `vehicle_id:uuid`, `document_type:enum`, `document_no:text`, `issuer:text`, `issued_on:date`, `expires_on:date`, `object_id:uuid`, `verification_status:enum` |
| `fleet.odometer_reading` | `vehicle_id:uuid`, `reading_km:bigint`, `recorded_at:timestamptz`, `source:enum`, `verified_by:uuid` |
| `fleet.vehicle_block` | `vehicle_id:uuid`, `reason_code:text`, `source_id:uuid`, `blocked_from:timestamptz`, `blocked_until:timestamptz`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M05-W01 — Vehicle commissioning and retirement

1. Capture identity/capacity and ownership
2. link asset and verified documents
3. approve operational layout and inspection
4. activate
5. enforce maintenance/document blocks
6. retire only after assignments and asset transfer complete

**State model:** `DRAFT>ACTIVE>RESTRICTED>OUT_OF_SERVICE>RETIRED`

**Hard rules:** Plate and VIN unique where applicable; odometer cannot decrease without authorized correction; capacity not change on active trips.

**Events:** `vehicle.activated`, `vehicle.blocked`, `vehicle.retired`

#### Required reports

- Fleet register
- availability
- document expiry
- odometer anomalies
- ownership/lease register
- vehicle costs

#### Acceptance tests

- **M05-T01:** Expired required document blocks dispatch
- **M05-T02:** vehicle with open critical work order unavailable
- **M05-T03:** vehicle records retained after retirement

---

### M06 — Seat layouts and inventory

**Module key:** `seats` | **Lucide icon:** `armchair`

Versioned coach seat maps, decks, accessibility, class, seat blocks, segment-based occupancy, quotas and offline leases

**Eligible roles:** CASHIER, DISPATCHER, FLEET_MANAGER, OPERATIONS_MANAGER

**Business dependencies:** M04, M05

#### Pages, features, forms and actions

##### M06-P01 — Seat layout library

- **Route:** `/erp/seats/layouts` | **Type:** registry | **Icon:** `armchair`
- **Query:** `GET /api/v1/seats/layouts` | **Read permission:** `seats.m06-p01.read`
- **Roles:** FLEET_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** layout code (`layout_code`, bounded_text_or_domain_specific_value), vehicle type (`vehicle_type`, domain_enum_or_reference), deck count (`deck_count`, decimal_or_integer_with_unit), seat capacity (`seat_capacity`, decimal_or_integer_with_unit), status (`status`, domain_enum_or_reference), version (`version`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create | `POST /api/v1/seats/layouts/commands/create` | FLEET_MANAGER | `seats.m06-p01.create` | Per applicable risk/threshold |
| clone | `POST /api/v1/seats/layouts/commands/clone` | FLEET_MANAGER | `seats.m06-p01.clone` | Per applicable risk/threshold |
| validate | `POST /api/v1/seats/layouts/commands/validate` | FLEET_MANAGER | `seats.m06-p01.validate` | Per applicable risk/threshold |
| publish | `POST /api/v1/seats/layouts/commands/publish` | FLEET_MANAGER | `seats.m06-p01.publish` | Per applicable risk/threshold |
| retire | `POST /api/v1/seats/layouts/commands/retire` | FLEET_MANAGER | `seats.m06-p01.retire` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M06-P02 — Seat layout editor

- **Route:** `/erp/seats/layouts/:id/editor` | **Type:** editor | **Icon:** `armchair`
- **Query:** `GET /api/v1/seats/layouts/{id}/editor` | **Read permission:** `seats.m06-p02.read`
- **Roles:** FLEET_MANAGER
- **Shell:** Shared editor contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** seat label (`seat_label`, bounded_text_or_domain_specific_value), row (`row`, bounded_text_or_domain_specific_value), column (`column`, bounded_text_or_domain_specific_value), deck (`deck`, bounded_text_or_domain_specific_value), class (`class`, domain_enum_or_reference), accessible (`accessible`, bounded_text_or_domain_specific_value), aisle (`aisle`, bounded_text_or_domain_specific_value), door (`door`, bounded_text_or_domain_specific_value), driver position (`driver_position`, authorized_reference_or_display), blocked seat (`blocked_seat`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Add/move seats | `POST /api/v1/seats/layouts/{id}/editor/commands/add-move-seats` | FLEET_MANAGER | `seats.m06-p02.add-move-seats` | Per applicable risk/threshold |
| keyboard edit | `POST /api/v1/seats/layouts/{id}/editor/commands/keyboard-edit` | FLEET_MANAGER | `seats.m06-p02.keyboard-edit` | Per applicable risk/threshold |
| validate capacity | `POST /api/v1/seats/layouts/{id}/editor/commands/validate-capacity` | FLEET_MANAGER | `seats.m06-p02.validate-capacity` | Per applicable risk/threshold |
| publish | `POST /api/v1/seats/layouts/{id}/editor/commands/publish` | FLEET_MANAGER | `seats.m06-p02.publish` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M06-P03 — Trip seat inventory

- **Route:** `/erp/seats/trips/:id/inventory` | **Type:** workbench | **Icon:** `armchair`
- **Query:** `GET /api/v1/seats/trips/{id}/inventory` | **Read permission:** `seats.m06-p03.read`
- **Roles:** DISPATCHER, CASHIER, OPERATIONS_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** trip (`trip`, authorized_reference_or_display), boarding stop (`boarding_stop`, authorized_reference_or_display), alighting stop (`alighting_stop`, authorized_reference_or_display), class (`class`, domain_enum_or_reference), seat number (`seat_number`, bounded_text_or_domain_specific_value), claim state (`claim_state`, bounded_text_or_domain_specific_value), channel (`channel`, domain_enum_or_reference), hold expiry (`hold_expiry`, date_or_time_or_range_by_context)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Inspect segment occupancy | `GET /api/v1/seats/trips/{id}/inventory/queries/inspect-segment-occupancy` | CASHIER, DISPATCHER, OPERATIONS_MANAGER | `seats.m06-p03.inspect-segment-occupancy` | Per applicable risk/threshold |
| block/release permitted seats | `POST /api/v1/seats/trips/{id}/inventory/commands/block-release-permitted-seats` | DISPATCHER, OPERATIONS_MANAGER | `seats.m06-p03.block-release-permitted-seats` | Per applicable risk/threshold |
| view holds | `GET /api/v1/seats/trips/{id}/inventory/queries/view-holds` | CASHIER, DISPATCHER, OPERATIONS_MANAGER | `seats.m06-p03.view-holds` | Per applicable risk/threshold |
| request offline lease | `POST /api/v1/seats/trips/{id}/inventory/commands/request-offline-lease` | DISPATCHER, OPERATIONS_MANAGER | `seats.m06-p03.request-offline-lease` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M06-P04 — Offline allocation desk

- **Route:** `/erp/seats/leases` | **Type:** workbench | **Icon:** `armchair`
- **Query:** `GET /api/v1/seats/leases` | **Read permission:** `seats.m06-p04.read`
- **Roles:** OPERATIONS_MANAGER, DISPATCHER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** trip (`trip`, authorized_reference_or_display), seat set (`seat_set`, bounded_text_or_domain_specific_value), segment range (`segment_range`, bounded_text_or_domain_specific_value), branch (`branch`, authorized_reference_or_display), edge device (`edge_device`, authorized_reference_or_display), issued at (`issued_at`, bounded_text_or_domain_specific_value), expires at (`expires_at`, bounded_text_or_domain_specific_value), signature version (`signature_version`, bounded_text_or_domain_specific_value), settlement status (`settlement_status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Request | `POST /api/v1/seats/leases/commands/request` | DISPATCHER, OPERATIONS_MANAGER | `seats.m06-p04.request` | Per applicable risk/threshold |
| approve | `POST /api/v1/seats/leases/commands/approve` | OPERATIONS_MANAGER | `seats.m06-p04.approve` | Required |
| issue | `POST /api/v1/seats/leases/commands/issue` | OPERATIONS_MANAGER | `seats.m06-p04.issue` | Per applicable risk/threshold |
| reconcile | `POST /api/v1/seats/leases/commands/reconcile` | DISPATCHER, OPERATIONS_MANAGER | `seats.m06-p04.reconcile` | Per applicable risk/threshold |
| quarantine | `POST /api/v1/seats/leases/commands/quarantine` | DISPATCHER, OPERATIONS_MANAGER | `seats.m06-p04.quarantine` | Per applicable risk/threshold |
| release only after closure proof | `POST /api/v1/seats/leases/commands/release-only-after-closure-proof` | OPERATIONS_MANAGER | `seats.m06-p04.release-only-after-closure-proof` | Required |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `seats.seat_layout` | `code:text`, `vehicle_type:enum`, `version:int`, `deck_count:int`, `status:enum` |
| `seats.layout_seat` | `layout_id:uuid`, `label:text`, `deck:int`, `row_no:int`, `column_no:int`, `service_class:enum`, `accessible:bool`, `sellable:bool` |
| `seats.trip_seat` | `trip_id:uuid`, `layout_seat_id:uuid`, `label:text`, `service_class:enum`, `accessible:bool`, `sellable:bool` |
| `seats.seat_claim` | `trip_id:uuid`, `trip_seat_id:uuid`, `segment:int4range`, `claim_type:enum`, `state:enum`, `booking_leg_id:uuid`, `lease_id:uuid`, `expires_at:timestamptz` |
| `seats.offline_lease` | `trip_id:uuid`, `branch_id:uuid`, `edge_device_id:uuid`, `issued_at:timestamptz`, `expires_at:timestamptz`, `policy_version:text`, `signature:text`, `status:enum` |
| `seats.edge_lease_sale` | `lease_id:uuid`, `edge_sequence:bigint`, `local_ticket_no:text`, `trip_seat_id:uuid`, `segment:int4range`, `booking_leg_id:uuid`, `receipt_ref:text`, `payload_digest:text`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M06-W01 — Seat allocation

1. Select valid pickup/dropoff segment and eligible seat
2. in transaction validate trip and insert exclusion-protected claim
3. expire hold via explicit state change
4. confirm when payment valid
5. release only eligible unused segment or verified offline lease settlement

**State model:** `HELD>PAYMENT_PENDING>CONFIRMED>CONSUMED; HELD/PAYMENT_PENDING>EXPIRED/RELEASED`

**Hard rules:** Half-open range [boarding_seq,alighting_seq); active claims exclude overlap; consumed legs retained but no conflicting sales before alighting; no browser authority.

**Events:** `seat.held`, `seat.confirmed`, `seat.released`

##### M06-W02 — Offline seat lease

1. Approve limited seat/segment quota
2. central locks range with LEASED claim
3. sign device-bound lease
4. local edge serializes sales
5. upload signed sales and closure proof
6. atomically replace lease with confirmed sold segments and release unsold only after audit

**State model:** `REQUESTED>ISSUED>ACTIVE>SETTLING>SETTLED; QUARANTINED`

**Hard rules:** Expiry disables edge sales, never automatically releases central lease; lost device or conflicting counter stays quarantined.

**Events:** `seat.lease.issued`, `seat.lease.settled`

#### Required reports

- Seat occupancy by segment
- blocked seats
- hold expiry
- channel allocation
- unsettled leases

#### Acceptance tests

- **M06-T01:** 100 concurrent claims on one overlapping seat yield at most one success
- **M06-T02:** adjacent non-overlap can coexist
- **M06-T03:** expired hold cannot confirm
- **M06-T04:** lost lease never frees central inventory automatically

---

### M07 — Reservations and passenger orders

**Module key:** `reservations` | **Lucide icon:** `calendar-check`

Guest and authenticated reservations, one-way/return/multi-leg, group bookings, waitlists, payment expiry, contact validation, accessibility and special requests

**Eligible roles:** BRANCH_MANAGER, CASHIER, CUSTOMER, CUSTOMER_SUPPORT, OPERATIONS_MANAGER

**Business dependencies:** M03, M04, M06, M09, M12

#### Pages, features, forms and actions

##### M07-P01 — Trip search and quote

- **Route:** `/erp/reservations/search` | **Type:** search | **Icon:** `calendar-check`
- **Query:** `GET /api/v1/reservations/search` | **Read permission:** `reservations.m07-p01.read`
- **Roles:** CASHIER, CUSTOMER, CUSTOMER_SUPPORT
- **Shell:** Shared search contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** origin (`origin`, bounded_text_or_domain_specific_value), destination (`destination`, bounded_text_or_domain_specific_value), service date (`service_date`, date_or_time_or_range_by_context), return date (`return_date`, date_or_time_or_range_by_context), passengers (`passengers`, bounded_text_or_domain_specific_value), class (`class`, domain_enum_or_reference), accessibility (`accessibility`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Search published trips | `GET /api/v1/reservations/search/queries/search-published-trips` | CASHIER, CUSTOMER, CUSTOMER_SUPPORT | `reservations.m07-p01.search-published-trips` | Per applicable risk/threshold |
| compare company departures | `GET /api/v1/reservations/search/queries/compare-company-departures` | CASHIER, CUSTOMER, CUSTOMER_SUPPORT | `reservations.m07-p01.compare-company-departures` | Per applicable risk/threshold |
| request server price quote | `POST /api/v1/reservations/search/commands/request-server-price-quote` | CASHIER, CUSTOMER, CUSTOMER_SUPPORT | `reservations.m07-p01.request-server-price-quote` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M07-P02 — Reservation checkout

- **Route:** `/erp/reservations/bookings/new` | **Type:** wizard | **Icon:** `calendar-check`
- **Query:** `GET /api/v1/reservations/bookings/new` | **Read permission:** `reservations.m07-p02.read`
- **Roles:** CASHIER, CUSTOMER
- **Shell:** Shared wizard contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** quote ID (`quote_id`, authorized_reference_or_display), trip legs (`trip_legs`, authorized_reference_or_display), seat choices (`seat_choices`, bounded_text_or_domain_specific_value), passenger names (`passenger_names`, bounded_text_or_domain_specific_value), contact (`contact`, bounded_text_or_domain_specific_value), accessibility (`accessibility`, bounded_text_or_domain_specific_value), consent (`consent`, bounded_text_or_domain_specific_value), invoice details (`invoice_details`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Hold seats | `POST /api/v1/reservations/bookings/new/commands/hold-seats` | CASHIER, CUSTOMER | `reservations.m07-p02.hold-seats` | Per applicable risk/threshold |
| validate passengers | `POST /api/v1/reservations/bookings/new/commands/validate-passengers` | CASHIER, CUSTOMER | `reservations.m07-p02.validate-passengers` | Per applicable risk/threshold |
| confirm terms | `POST /api/v1/reservations/bookings/new/commands/confirm-terms` | CASHIER, CUSTOMER | `reservations.m07-p02.confirm-terms` | Per applicable risk/threshold |
| start payment | `POST /api/v1/reservations/bookings/new/commands/start-payment` | CASHIER, CUSTOMER | `reservations.m07-p02.start-payment` | Per applicable risk/threshold |
| cancel hold | `POST /api/v1/reservations/bookings/new/commands/cancel-hold` | CASHIER, CUSTOMER | `reservations.m07-p02.cancel-hold` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M07-P03 — Booking register

- **Route:** `/erp/reservations/bookings` | **Type:** registry | **Icon:** `calendar-check`
- **Query:** `GET /api/v1/reservations/bookings` | **Read permission:** `reservations.m07-p03.read`
- **Roles:** CASHIER, BRANCH_MANAGER, CUSTOMER_SUPPORT
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** booking reference (`booking_reference`, authorized_reference_or_display), contact masked (`contact_masked`, bounded_text_or_domain_specific_value), trip (`trip`, authorized_reference_or_display), date (`date`, date_or_time_or_range_by_context), channel (`channel`, domain_enum_or_reference), amount (`amount`, money_or_quantity_by_context), booking status (`booking_status`, domain_enum_or_reference), payment status (`payment_status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Find | `GET /api/v1/reservations/bookings/queries/find` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT | `reservations.m07-p03.find` | Per applicable risk/threshold |
| resend | `POST /api/v1/reservations/bookings/commands/resend` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT | `reservations.m07-p03.resend` | Per applicable risk/threshold |
| view history | `GET /api/v1/reservations/bookings/queries/view-history` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT | `reservations.m07-p03.view-history` | Per applicable risk/threshold |
| request change or cancel | `POST /api/v1/reservations/bookings/commands/request-change-or-cancel` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT | `reservations.m07-p03.request-change-or-cancel` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M07-P04 — Booking details and changes

- **Route:** `/erp/reservations/bookings/:id` | **Type:** detail | **Icon:** `calendar-check`
- **Query:** `GET /api/v1/reservations/bookings/{id}` | **Read permission:** `reservations.m07-p04.read`
- **Roles:** CASHIER, CUSTOMER, CUSTOMER_SUPPORT
- **Shell:** Shared detail contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** passengers (`passengers`, bounded_text_or_domain_specific_value), legs (`legs`, bounded_text_or_domain_specific_value), tickets (`tickets`, bounded_text_or_domain_specific_value), charges (`charges`, bounded_text_or_domain_specific_value), policy version (`policy_version`, authorized_reference_or_display), payment status (`payment_status`, domain_enum_or_reference), reason (`reason`, bounded_text_or_domain_specific_value), requested new trip (`requested_new_trip`, authorized_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Request rebooking | `POST /api/v1/reservations/bookings/{id}/commands/request-rebooking` | CASHIER, CUSTOMER, CUSTOMER_SUPPORT | `reservations.m07-p04.request-rebooking` | Per applicable risk/threshold |
| accept fare difference | `POST /api/v1/reservations/bookings/{id}/commands/accept-fare-difference` | CASHIER, CUSTOMER, CUSTOMER_SUPPORT | `reservations.m07-p04.accept-fare-difference` | Per applicable risk/threshold |
| cancel unused legs | `POST /api/v1/reservations/bookings/{id}/commands/cancel-unused-legs` | CASHIER, CUSTOMER, CUSTOMER_SUPPORT | `reservations.m07-p04.cancel-unused-legs` | Per applicable risk/threshold |
| issue refund request | `POST /api/v1/reservations/bookings/{id}/commands/issue-refund-request` | CASHIER, CUSTOMER, CUSTOMER_SUPPORT | `reservations.m07-p04.issue-refund-request` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M07-P05 — Waitlist

- **Route:** `/erp/reservations/waitlist` | **Type:** workbench | **Icon:** `calendar-check`
- **Query:** `GET /api/v1/reservations/waitlist` | **Read permission:** `reservations.m07-p05.read`
- **Roles:** CASHIER, CUSTOMER, OPERATIONS_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** trip (`trip`, authorized_reference_or_display), segment (`segment`, bounded_text_or_domain_specific_value), class (`class`, domain_enum_or_reference), party size (`party_size`, decimal_or_integer_with_unit), contact (`contact`, bounded_text_or_domain_specific_value), created time (`created_time`, date_or_time_or_range_by_context), priority (`priority`, domain_enum_or_reference), offer expiry (`offer_expiry`, date_or_time_or_range_by_context)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Join | `POST /api/v1/reservations/waitlist/commands/join` | CASHIER, CUSTOMER, OPERATIONS_MANAGER | `reservations.m07-p05.join` | Per applicable risk/threshold |
| offer next eligible | `POST /api/v1/reservations/waitlist/commands/offer-next-eligible` | CASHIER, CUSTOMER, OPERATIONS_MANAGER | `reservations.m07-p05.offer-next-eligible` | Per applicable risk/threshold |
| accept | `POST /api/v1/reservations/waitlist/commands/accept` | CASHIER, CUSTOMER, OPERATIONS_MANAGER | `reservations.m07-p05.accept` | Per applicable risk/threshold |
| expire | `POST /api/v1/reservations/waitlist/commands/expire` | CASHIER, CUSTOMER, OPERATIONS_MANAGER | `reservations.m07-p05.expire` | Per applicable risk/threshold |
| remove | `POST /api/v1/reservations/waitlist/commands/remove` | CASHIER, CUSTOMER, OPERATIONS_MANAGER | `reservations.m07-p05.remove` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `reservations.booking` | `reference:text`, `customer_id:uuid`, `contact_id:uuid`, `channel:enum`, `branch_id:uuid`, `quote_id:uuid`, `currency:char3`, `total_minor:bigint`, `status:enum`, `expires_at:timestamptz` |
| `reservations.booking_passenger` | `booking_id:uuid`, `customer_id:uuid`, `display_name:text`, `passenger_type:enum`, `accessibility_request:text`, `contact_ref:uuid` |
| `reservations.booking_leg` | `booking_id:uuid`, `passenger_id:uuid`, `trip_id:uuid`, `board_seq:int`, `alight_seq:int`, `trip_seat_id:uuid`, `fare_minor:bigint`, `tax_minor:bigint`, `status:enum` |
| `reservations.waitlist_entry` | `trip_id:uuid`, `board_seq:int`, `alight_seq:int`, `party_size:int`, `customer_id:uuid`, `priority:int`, `offer_expires_at:timestamptz`, `status:enum` |
| `reservations.booking_change` | `booking_id:uuid`, `old_leg_id:uuid`, `new_leg_id:uuid`, `reason:text`, `price_delta_minor:bigint`, `status:enum`, `policy_version:text` |
| `reservations.booking_status_history` | `booking_id:uuid`, `previous_status:enum`, `next_status:enum`, `reason:text`, `source_event_id:uuid`, `occurred_at:timestamptz` |
| `reservations.guest_access_grant` | `booking_id:uuid`, `contact_id:uuid`, `token_digest:text`, `expires_at:timestamptz`, `revoked_at:timestamptz` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M07-W01 — Reserve multi-leg journey

1. Search valid stops
2. server creates versioned quote
3. hold all legs atomically in deterministic order
4. record minimal passenger details
5. start payment
6. confirm all required legs together or release and reconcile funds
7. issue tickets

**State model:** `DRAFT>HELD>PAYMENT_PENDING>CONFIRMED>PARTIALLY_FULFILLED>FULFILLED; EXPIRED/CANCELLED`

**Hard rules:** No overbooking; group all-or-nothing default; never trust browser quote; waitlist offer is temporary claim.

**Events:** `booking.held`, `booking.confirmed`, `booking.expired`

##### M07-W02 — Rebooking

1. Quote change against original policy
2. hold replacement before releasing old entitlement
3. collect difference or approve refund
4. finalize atomic exchange
5. void replaced ticket and issue new ticket
6. notify

**State model:** `REQUESTED>QUOTED>HELD>PAYMENT_PENDING>APPLIED; EXPIRED/REJECTED`

**Hard rules:** Used legs cannot be changed; old entitlement survives failed exchange; no double refund.

**Events:** `booking.changed`, `booking.change.failed`

#### Required reports

- Reservations by channel
- conversion
- hold expiry
- waitlist age
- group bookings
- rebooking and cancellation trends

#### Acceptance tests

- **M07-T01:** Failed second leg rolls back first hold
- **M07-T02:** late payment after hold expiry triggers exception not ticket
- **M07-T03:** unauthorized guest cannot enumerate booking
- **M07-T04:** party size matches seats

---

### M08 — Ticketing, payments and POS

**Module key:** `ticketing` | **Lucide icon:** `ticket`

Counter, web and mobile sales; provider payment intents, mobile money, hosted card checkout, cash and corporate credit; tickets, receipts, refunds, exchanges, chargebacks and reconciliation

**Eligible roles:** BRANCH_MANAGER, CASHIER, CUSTOMER, CUSTOMER_SUPPORT, FINANCE_MANAGER

**Business dependencies:** M06, M07, M09, M32, M33

#### Pages, features, forms and actions

##### M08-P01 — Ticket sales POS

- **Route:** `/erp/ticketing/pos` | **Type:** workbench | **Icon:** `ticket`
- **Query:** `GET /api/v1/ticketing/pos` | **Read permission:** `ticketing.m08-p01.read`
- **Roles:** CASHIER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** counter (`counter`, decimal_or_integer_with_unit), trip (`trip`, authorized_reference_or_display), segment (`segment`, bounded_text_or_domain_specific_value), seat (`seat`, bounded_text_or_domain_specific_value), passenger (`passenger`, bounded_text_or_domain_specific_value), quote (`quote`, authorized_reference_or_display), payment method (`payment_method`, domain_enum_or_reference), cash tendered (`cash_tendered`, money_or_quantity_by_context), change (`change`, money_or_quantity_by_context)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create booking | `POST /api/v1/ticketing/pos/commands/create-booking` | CASHIER | `ticketing.m08-p01.create-booking` | Per applicable risk/threshold |
| collect cash | `POST /api/v1/ticketing/pos/commands/collect-cash` | CASHIER | `ticketing.m08-p01.collect-cash` | Per applicable risk/threshold |
| initiate provider payment | `POST /api/v1/ticketing/pos/commands/initiate-provider-payment` | CASHIER | `ticketing.m08-p01.initiate-provider-payment` | Per applicable risk/threshold |
| issue QR | `POST /api/v1/ticketing/pos/commands/issue-qr` | CASHIER | `ticketing.m08-p01.issue-qr` | Per applicable risk/threshold |
| print receipt | `GET /api/v1/ticketing/pos/queries/print-receipt` | CASHIER | `ticketing.m08-p01.print-receipt` | Per applicable risk/threshold |
| reprint marked copy | `GET /api/v1/ticketing/pos/queries/reprint-marked-copy` | CASHIER | `ticketing.m08-p01.reprint-marked-copy` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M08-P02 — Ticket register

- **Route:** `/erp/ticketing/tickets` | **Type:** registry | **Icon:** `ticket`
- **Query:** `GET /api/v1/ticketing/tickets` | **Read permission:** `ticketing.m08-p02.read`
- **Roles:** CASHIER, BRANCH_MANAGER, CUSTOMER_SUPPORT
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** ticket number (`ticket_number`, bounded_text_or_domain_specific_value), booking (`booking`, authorized_reference_or_display), trip (`trip`, authorized_reference_or_display), seat (`seat`, bounded_text_or_domain_specific_value), board/alight stops (`board_alight_stops`, authorized_reference_or_display), issue time (`issue_time`, date_or_time_or_range_by_context), state (`state`, bounded_text_or_domain_specific_value), channel (`channel`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Search | `GET /api/v1/ticketing/tickets/queries/search` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT | `ticketing.m08-p02.search` | Per applicable risk/threshold |
| inspect | `GET /api/v1/ticketing/tickets/queries/inspect` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT | `ticketing.m08-p02.inspect` | Per applicable risk/threshold |
| print copy | `GET /api/v1/ticketing/tickets/queries/print-copy` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT | `ticketing.m08-p02.print-copy` | Per applicable risk/threshold |
| resend | `POST /api/v1/ticketing/tickets/commands/resend` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT | `ticketing.m08-p02.resend` | Per applicable risk/threshold |
| request void or exchange | `POST /api/v1/ticketing/tickets/commands/request-void-or-exchange` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT | `ticketing.m08-p02.request-void-or-exchange` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M08-P03 — Payment monitor

- **Route:** `/erp/ticketing/payments` | **Type:** workbench | **Icon:** `ticket`
- **Query:** `GET /api/v1/ticketing/payments` | **Read permission:** `ticketing.m08-p03.read`
- **Roles:** FINANCE_MANAGER, CASHIER, BRANCH_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** payment reference (`payment_reference`, authorized_reference_or_display), provider (`provider`, bounded_text_or_domain_specific_value), order amount (`order_amount`, money_or_quantity_by_context), currency (`currency`, bounded_text_or_domain_specific_value), method (`method`, domain_enum_or_reference), status (`status`, domain_enum_or_reference), provider transaction ID (`provider_transaction_id`, bounded_text_or_domain_specific_value), reconciliation state (`reconciliation_state`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Check status | `POST /api/v1/ticketing/payments/commands/check-status` | BRANCH_MANAGER, CASHIER, FINANCE_MANAGER | `ticketing.m08-p03.check-status` | Per applicable risk/threshold |
| reconcile | `POST /api/v1/ticketing/payments/commands/reconcile` | FINANCE_MANAGER | `ticketing.m08-p03.reconcile` | Per applicable risk/threshold |
| retry inquiry | `POST /api/v1/ticketing/payments/commands/retry-inquiry` | BRANCH_MANAGER, CASHIER, FINANCE_MANAGER | `ticketing.m08-p03.retry-inquiry` | Per applicable risk/threshold |
| investigate late/duplicate | `POST /api/v1/ticketing/payments/commands/investigate-late-duplicate` | BRANCH_MANAGER, CASHIER, FINANCE_MANAGER | `ticketing.m08-p03.investigate-late-duplicate` | Per applicable risk/threshold |
| create exception | `POST /api/v1/ticketing/payments/commands/create-exception` | BRANCH_MANAGER, CASHIER, FINANCE_MANAGER | `ticketing.m08-p03.create-exception` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M08-P04 — Refunds and disputes

- **Route:** `/erp/ticketing/refunds` | **Type:** workbench | **Icon:** `ticket`
- **Query:** `GET /api/v1/ticketing/refunds` | **Read permission:** `ticketing.m08-p04.read`
- **Roles:** CASHIER, BRANCH_MANAGER, FINANCE_MANAGER, CUSTOMER_SUPPORT
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** ticket/payment ID (`ticket_payment_id`, bounded_text_or_domain_specific_value), reason (`reason`, bounded_text_or_domain_specific_value), eligible amount (`eligible_amount`, money_or_quantity_by_context), policy (`policy`, authorized_reference_or_display), original tender (`original_tender`, bounded_text_or_domain_specific_value), approval (`approval`, bounded_text_or_domain_specific_value), provider evidence (`provider_evidence`, authorized_document_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Request | `POST /api/v1/ticketing/refunds/commands/request` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT, FINANCE_MANAGER | `ticketing.m08-p04.request` | Per applicable risk/threshold |
| approve/reject | `POST /api/v1/ticketing/refunds/commands/approve-reject` | BRANCH_MANAGER, FINANCE_MANAGER | `ticketing.m08-p04.approve-reject` | Required |
| send refund | `POST /api/v1/ticketing/refunds/commands/send-refund` | FINANCE_MANAGER | `ticketing.m08-p04.send-refund` | Per applicable risk/threshold |
| poll | `POST /api/v1/ticketing/refunds/commands/poll` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT, FINANCE_MANAGER | `ticketing.m08-p04.poll` | Per applicable risk/threshold |
| reconcile chargeback | `POST /api/v1/ticketing/refunds/commands/reconcile-chargeback` | FINANCE_MANAGER | `ticketing.m08-p04.reconcile-chargeback` | Per applicable risk/threshold |
| escalate | `POST /api/v1/ticketing/refunds/commands/escalate` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT, FINANCE_MANAGER | `ticketing.m08-p04.escalate` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M08-P05 — Receipt and invoice register

- **Route:** `/erp/ticketing/receipts` | **Type:** registry | **Icon:** `ticket`
- **Query:** `GET /api/v1/ticketing/receipts` | **Read permission:** `ticketing.m08-p05.read`
- **Roles:** CASHIER, FINANCE_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** document number (`document_number`, authorized_document_reference_or_display), type (`type`, domain_enum_or_reference), branch (`branch`, authorized_reference_or_display), tax profile (`tax_profile`, authorized_document_reference_or_display), source (`source`, bounded_text_or_domain_specific_value), amount (`amount`, money_or_quantity_by_context), issue date (`issue_date`, date_or_time_or_range_by_context), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| View | `GET /api/v1/ticketing/receipts/queries/view` | CASHIER, FINANCE_MANAGER | `ticketing.m08-p05.view` | Per applicable risk/threshold |
| print | `GET /api/v1/ticketing/receipts/queries/print` | CASHIER, FINANCE_MANAGER | `ticketing.m08-p05.print` | Per applicable risk/threshold |
| send | `POST /api/v1/ticketing/receipts/commands/send` | CASHIER, FINANCE_MANAGER | `ticketing.m08-p05.send` | Per applicable risk/threshold |
| credit note | `POST /api/v1/ticketing/receipts/commands/credit-note` | FINANCE_MANAGER | `ticketing.m08-p05.credit-note` | Required |
| export fiscal register | `GET /api/v1/ticketing/receipts/queries/export-fiscal-register` | CASHIER, FINANCE_MANAGER | `ticketing.m08-p05.export-fiscal-register` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `ticketing.ticket` | `ticket_no:text`, `booking_leg_id:uuid`, `issued_at:timestamptz`, `token_version:int`, `key_id:text`, `status:enum`, `replaces_ticket_id:uuid` |
| `ticketing.payment_intent` | `order_type:enum`, `order_id:uuid`, `amount_minor:bigint`, `currency:char3`, `method:enum`, `provider:text`, `provider_reference:text`, `status:enum`, `idempotency_key:text` |
| `ticketing.payment_transaction` | `intent_id:uuid`, `provider:text`, `provider_txn_id:text`, `kind:enum`, `amount_minor:bigint`, `currency:char3`, `occurred_at:timestamptz`, `status:enum` |
| `ticketing.payment_allocation` | `transaction_id:uuid`, `order_type:enum`, `order_id:uuid`, `amount_minor:bigint` |
| `ticketing.provider_webhook` | `provider:text`, `event_id:text`, `payload_digest:text`, `signature_verified:bool`, `received_at:timestamptz`, `status:enum` |
| `ticketing.refund` | `payment_transaction_id:uuid`, `booking_leg_id:uuid`, `amount_minor:bigint`, `reason:text`, `requested_by:uuid`, `approved_by:uuid`, `provider_reference:text`, `status:enum` |
| `ticketing.fiscal_document` | `document_no:text`, `document_type:enum`, `source_type:enum`, `source_id:uuid`, `branch_id:uuid`, `currency:char3`, `total_minor:bigint`, `tax_minor:bigint`, `issued_at:timestamptz`, `status:enum` |
| `ticketing.payment_exception` | `intent_id:uuid`, `exception_type:enum`, `amount_minor:bigint`, `currency:char3`, `reason:text`, `assigned_to:uuid`, `status:enum` |
| `ticketing.payment_settlement` | `provider:text`, `settlement_ref:text`, `gross_minor:bigint`, `fee_minor:bigint`, `net_minor:bigint`, `currency:char3`, `settled_on:date`, `status:enum` |
| `ticketing.fiscal_document_line` | `document_id:uuid`, `description:text`, `quantity:numeric`, `unit_minor:bigint`, `discount_minor:bigint`, `tax_minor:bigint`, `total_minor:bigint` |
| `ticketing.refund_attempt` | `refund_id:uuid`, `attempt_no:int`, `provider_request_key:text`, `provider_result_ref:text`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M08-W01 — Ticket sale and payment

1. Create order and server quote
2. cash via open shift or provider intent
3. authenticate provider result and validate amount/currency/order
4. record payment and allocate
5. transactionally confirm booking and issue unique ticket if claim valid
6. generate receipt and accounting source event
7. notify

**State model:** `CREATED>PENDING>SUCCEEDED>ALLOCATED; FAILED/EXPIRED/REVIEW; ticket ISSUED>BOARDED>USED or VOID/EXCHANGED`

**Hard rules:** No ticket from browser success redirect or unverified screenshot; settled funds with expired hold go to suspense/refund or approved new booking.

**Events:** `payment.succeeded`, `ticket.issued`, `receipt.issued`

##### M08-W02 — Refund and chargeback

1. Calculate unused entitlement and refundable balance
2. request approval
3. void eligible entitlement atomically
4. create refund obligation
5. submit idempotent provider refund/original cash workflow
6. confirm provider outcome
7. post credit note and reconcile

**State model:** `REQUESTED>APPROVED>PROCESSING>SUCCEEDED>RECONCILED; REJECTED/FAILED/REVIEW`

**Hard rules:** Total refunds cannot exceed captured less prior refunds; original tender unless exception approved; never delete original journal or ticket.

**Events:** `refund.approved`, `refund.succeeded`, `payment.disputed`

#### Required reports

- Sales by counter/channel/route
- payments by tender
- outstanding intents
- refunds
- chargebacks
- receipt sequence
- provider settlement discrepancies

#### Acceptance tests

- **M08-T01:** Duplicate or reordered callbacks do not issue duplicate tickets or journals
- **M08-T02:** wrong amount/currency rejected to review
- **M08-T03:** cash sale requires open shift
- **M08-T04:** provider failure not marked success
- **M08-T05:** refund cap enforced

---

### M09 — Fares, tariffs and promotions

**Module key:** `pricing` | **Lucide icon:** `tags`

Effective-dated segment fares, classes, taxes, fee rules, baggage/parcel tariffs, group/child/student eligibility, rounding, quote versions, priority and promotion conflict policy

**Eligible roles:** CASHIER, CUSTOMER, FINANCE_MANAGER, HQ_EXEC, OPERATIONS_MANAGER

**Business dependencies:** M03, M04

#### Pages, features, forms and actions

##### M09-P01 — Fare catalogue

- **Route:** `/erp/pricing/fare-tables` | **Type:** registry | **Icon:** `tags`
- **Query:** `GET /api/v1/pricing/fare-tables` | **Read permission:** `pricing.m09-p01.read`
- **Roles:** OPERATIONS_MANAGER, FINANCE_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** route version (`route_version`, authorized_reference_or_display), board/alight sequence (`board_alight_sequence`, decimal_or_integer_with_unit), class (`class`, domain_enum_or_reference), passenger category (`passenger_category`, domain_enum_or_reference), currency (`currency`, bounded_text_or_domain_specific_value), base fare (`base_fare`, money_or_quantity_by_context), effective dates (`effective_dates`, date_or_time_or_range_by_context)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Draft | `POST /api/v1/pricing/fare-tables/commands/draft` | FINANCE_MANAGER, OPERATIONS_MANAGER | `pricing.m09-p01.draft` | Per applicable risk/threshold |
| clone | `POST /api/v1/pricing/fare-tables/commands/clone` | FINANCE_MANAGER, OPERATIONS_MANAGER | `pricing.m09-p01.clone` | Per applicable risk/threshold |
| submit | `POST /api/v1/pricing/fare-tables/commands/submit` | FINANCE_MANAGER, OPERATIONS_MANAGER | `pricing.m09-p01.submit` | Per applicable risk/threshold |
| publish | `POST /api/v1/pricing/fare-tables/commands/publish` | FINANCE_MANAGER, OPERATIONS_MANAGER | `pricing.m09-p01.publish` | Per applicable risk/threshold |
| retire | `POST /api/v1/pricing/fare-tables/commands/retire` | FINANCE_MANAGER, OPERATIONS_MANAGER | `pricing.m09-p01.retire` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M09-P02 — Pricing rules

- **Route:** `/erp/pricing/rules` | **Type:** editor | **Icon:** `tags`
- **Query:** `GET /api/v1/pricing/rules` | **Read permission:** `pricing.m09-p02.read`
- **Roles:** OPERATIONS_MANAGER, FINANCE_MANAGER
- **Shell:** Shared editor contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** rule type (`rule_type`, domain_enum_or_reference), priority (`priority`, domain_enum_or_reference), conditions (`conditions`, domain_enum_or_reference), amount/percent (`amount_percent`, money_or_quantity_by_context), cap (`cap`, bounded_text_or_domain_specific_value), stackable (`stackable`, bounded_text_or_domain_specific_value), eligibility (`eligibility`, bounded_text_or_domain_specific_value), effective dates (`effective_dates`, date_or_time_or_range_by_context)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create | `POST /api/v1/pricing/rules/commands/create` | FINANCE_MANAGER, OPERATIONS_MANAGER | `pricing.m09-p02.create` | Per applicable risk/threshold |
| simulate | `POST /api/v1/pricing/rules/commands/simulate` | FINANCE_MANAGER, OPERATIONS_MANAGER | `pricing.m09-p02.simulate` | Per applicable risk/threshold |
| validate conflicts | `POST /api/v1/pricing/rules/commands/validate-conflicts` | FINANCE_MANAGER, OPERATIONS_MANAGER | `pricing.m09-p02.validate-conflicts` | Per applicable risk/threshold |
| approve | `POST /api/v1/pricing/rules/commands/approve` | FINANCE_MANAGER | `pricing.m09-p02.approve` | Required |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M09-P03 — Tax and fee profiles

- **Route:** `/erp/pricing/tax-fees` | **Type:** registry | **Icon:** `tags`
- **Query:** `GET /api/v1/pricing/tax-fees` | **Read permission:** `pricing.m09-p03.read`
- **Roles:** FINANCE_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** jurisdiction (`jurisdiction`, bounded_text_or_domain_specific_value), tax code (`tax_code`, bounded_text_or_domain_specific_value), rate (`rate`, bounded_text_or_domain_specific_value), tax inclusive (`tax_inclusive`, bounded_text_or_domain_specific_value), fee code (`fee_code`, bounded_text_or_domain_specific_value), effective dates (`effective_dates`, date_or_time_or_range_by_context), GL mapping (`gl_mapping`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Draft | `POST /api/v1/pricing/tax-fees/commands/draft` | FINANCE_MANAGER | `pricing.m09-p03.draft` | Per applicable risk/threshold |
| validate | `POST /api/v1/pricing/tax-fees/commands/validate` | FINANCE_MANAGER | `pricing.m09-p03.validate` | Per applicable risk/threshold |
| approve | `POST /api/v1/pricing/tax-fees/commands/approve` | FINANCE_MANAGER | `pricing.m09-p03.approve` | Required |
| activate | `POST /api/v1/pricing/tax-fees/commands/activate` | FINANCE_MANAGER | `pricing.m09-p03.activate` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M09-P04 — Quote simulator and audit

- **Route:** `/erp/pricing/quotes` | **Type:** workbench | **Icon:** `tags`
- **Query:** `GET /api/v1/pricing/quotes` | **Read permission:** `pricing.m09-p04.read`
- **Roles:** OPERATIONS_MANAGER, FINANCE_MANAGER, CASHIER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** trip (`trip`, authorized_reference_or_display), segment (`segment`, bounded_text_or_domain_specific_value), class (`class`, domain_enum_or_reference), passenger type (`passenger_type`, domain_enum_or_reference), promotion (`promotion`, bounded_text_or_domain_specific_value), tariff version (`tariff_version`, bounded_text_or_domain_specific_value), quote expiry (`quote_expiry`, date_or_time_or_range_by_context), breakdown (`breakdown`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Calculate | `POST /api/v1/pricing/quotes/commands/calculate` | CASHIER, FINANCE_MANAGER, OPERATIONS_MANAGER | `pricing.m09-p04.calculate` | Per applicable risk/threshold |
| inspect applied/rejected rules | `GET /api/v1/pricing/quotes/queries/inspect-applied-rejected-rules` | CASHIER, FINANCE_MANAGER, OPERATIONS_MANAGER | `pricing.m09-p04.inspect-applied-rejected-rules` | Per applicable risk/threshold |
| reproduce historical quote | `POST /api/v1/pricing/quotes/commands/reproduce-historical-quote` | CASHIER, FINANCE_MANAGER, OPERATIONS_MANAGER | `pricing.m09-p04.reproduce-historical-quote` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `pricing.fare_table` | `route_version_id:uuid`, `board_seq:int`, `alight_seq:int`, `service_class:enum`, `passenger_category:enum`, `currency:char3`, `base_minor:bigint`, `valid_from:timestamptz`, `valid_to:timestamptz`, `status:enum` |
| `pricing.pricing_rule` | `code:text`, `rule_type:enum`, `priority:int`, `conditions:jsonb`, `calculation:jsonb`, `stackable:bool`, `valid_from:timestamptz`, `valid_to:timestamptz`, `status:enum` |
| `pricing.tax_profile` | `code:text`, `jurisdiction:text`, `rate:numeric`, `inclusive:bool`, `gl_account_id:uuid`, `valid_from:timestamptz`, `valid_to:timestamptz`, `status:enum` |
| `pricing.price_quote` | `quote_no:text`, `scope_type:enum`, `scope_id:uuid`, `inputs:jsonb`, `breakdown:jsonb`, `rule_version:text`, `currency:char3`, `total_minor:bigint`, `expires_at:timestamptz` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M09-W01 — Publish fare and quote

1. Draft effective dates and segment/class fare
2. simulate with precedence/rounding
3. independent approval
4. publish immutable version
5. quote server-side with frozen breakdown and expiration
6. persist quote snapshot on sale

**State model:** `DRAFT>APPROVED>ACTIVE>RETIRED`

**Hard rules:** Reject overlapping equal-priority incompatible rules; no negative total; explicit discount stacking; historic price not recalculated on refund.

**Events:** `fare.published`, `pricing.quote.created`

#### Required reports

- Fare changes
- price audit
- discount usage
- tax/fee summary
- quote conversion

#### Acceptance tests

- **M09-T01:** Reject conflicting active fares
- **M09-T02:** expired quote requires new quote
- **M09-T03:** decimal tax rounding exact in XAF
- **M09-T04:** historical receipt unchanged after new rate

---

### M10 — Boarding and ticket validation

**Module key:** `boarding` | **Lucide icon:** `scan-line`

QR or reference verification, identity checks where required, duplicate scan protection, boarding gate, late passenger, no-show, accessibility assistance and alighting

**Eligible roles:** BRANCH_MANAGER, CASHIER, CONDUCTOR, DISPATCHER

**Business dependencies:** M04, M08, M11, M18

#### Pages, features, forms and actions

##### M10-P01 — Gate workbench

- **Route:** `/erp/boarding/boarding` | **Type:** workbench | **Icon:** `scan-line`
- **Query:** `GET /api/v1/boarding/boarding` | **Read permission:** `boarding.m10-p01.read`
- **Roles:** CONDUCTOR, DISPATCHER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** trip (`trip`, authorized_reference_or_display), stop (`stop`, authorized_reference_or_display), gate (`gate`, authorized_reference_or_display), ticket QR/reference (`ticket_qr_reference`, authorized_reference_or_display), passenger (`passenger`, bounded_text_or_domain_specific_value), seat (`seat`, bounded_text_or_domain_specific_value), validation result (`validation_result`, bounded_text_or_domain_specific_value), assistance (`assistance`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Open gate | `POST /api/v1/boarding/boarding/commands/open-gate` | DISPATCHER | `boarding.m10-p01.open-gate` | Per applicable risk/threshold |
| scan | `POST /api/v1/boarding/boarding/commands/scan` | CONDUCTOR, DISPATCHER | `boarding.m10-p01.scan` | Per applicable risk/threshold |
| verify | `POST /api/v1/boarding/boarding/commands/verify` | CONDUCTOR, DISPATCHER | `boarding.m10-p01.verify` | Per applicable risk/threshold |
| board | `POST /api/v1/boarding/boarding/commands/board` | CONDUCTOR, DISPATCHER | `boarding.m10-p01.board` | Per applicable risk/threshold |
| reject | `POST /api/v1/boarding/boarding/commands/reject` | CONDUCTOR, DISPATCHER | `boarding.m10-p01.reject` | Per applicable risk/threshold |
| mark alighted | `POST /api/v1/boarding/boarding/commands/mark-alighted` | CONDUCTOR, DISPATCHER | `boarding.m10-p01.mark-alighted` | Per applicable risk/threshold |
| request manual exception | `POST /api/v1/boarding/boarding/commands/request-manual-exception` | CONDUCTOR, DISPATCHER | `boarding.m10-p01.request-manual-exception` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M10-P02 — Boarding exceptions

- **Route:** `/erp/boarding/exceptions` | **Type:** workbench | **Icon:** `scan-line`
- **Query:** `GET /api/v1/boarding/exceptions` | **Read permission:** `boarding.m10-p02.read`
- **Roles:** DISPATCHER, BRANCH_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** trip (`trip`, authorized_reference_or_display), ticket (`ticket`, bounded_text_or_domain_specific_value), reason (`reason`, bounded_text_or_domain_specific_value), identity mismatch (`identity_mismatch`, bounded_text_or_domain_specific_value), duplicate (`duplicate`, bounded_text_or_domain_specific_value), offline status (`offline_status`, domain_enum_or_reference), evidence (`evidence`, authorized_document_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Investigate | `POST /api/v1/boarding/exceptions/commands/investigate` | BRANCH_MANAGER, DISPATCHER | `boarding.m10-p02.investigate` | Per applicable risk/threshold |
| approve authorized correction | `POST /api/v1/boarding/exceptions/commands/approve-authorized-correction` | BRANCH_MANAGER, DISPATCHER | `boarding.m10-p02.approve-authorized-correction` | Required |
| deny | `POST /api/v1/boarding/exceptions/commands/deny` | BRANCH_MANAGER, DISPATCHER | `boarding.m10-p02.deny` | Per applicable risk/threshold |
| flag incident | `POST /api/v1/boarding/exceptions/commands/flag-incident` | BRANCH_MANAGER, DISPATCHER | `boarding.m10-p02.flag-incident` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M10-P03 — Scan history

- **Route:** `/erp/boarding/scans` | **Type:** registry | **Icon:** `scan-line`
- **Query:** `GET /api/v1/boarding/scans` | **Read permission:** `boarding.m10-p03.read`
- **Roles:** DISPATCHER, BRANCH_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** trip (`trip`, authorized_reference_or_display), stop (`stop`, authorized_reference_or_display), ticket (`ticket`, bounded_text_or_domain_specific_value), device (`device`, authorized_reference_or_display), operator (`operator`, bounded_text_or_domain_specific_value), scan time (`scan_time`, date_or_time_or_range_by_context), result (`result`, bounded_text_or_domain_specific_value), reason (`reason`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Search | `GET /api/v1/boarding/scans/queries/search` | BRANCH_MANAGER, DISPATCHER | `boarding.m10-p03.search` | Per applicable risk/threshold |
| review duplicate/invalid | `POST /api/v1/boarding/scans/commands/review-duplicate-invalid` | BRANCH_MANAGER, DISPATCHER | `boarding.m10-p03.review-duplicate-invalid` | Per applicable risk/threshold |
| export limited manifest data | `GET /api/v1/boarding/scans/queries/export-limited-manifest-data` | BRANCH_MANAGER, DISPATCHER | `boarding.m10-p03.export-limited-manifest-data` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `boarding.boarding_gate_session` | `trip_id:uuid`, `trip_stop_id:uuid`, `gate_id:uuid`, `authority_device_id:uuid`, `opened_at:timestamptz`, `closed_at:timestamptz`, `status:enum` |
| `boarding.ticket_scan` | `ticket_id:uuid`, `trip_id:uuid`, `trip_stop_id:uuid`, `device_id:uuid`, `scanner_id:uuid`, `scanned_at:timestamptz`, `result:enum`, `reason:text`, `idempotency_key:text` |
| `boarding.boarding_record` | `ticket_id:uuid`, `trip_id:uuid`, `board_seq:int`, `alight_seq:int`, `boarded_at:timestamptz`, `alighted_at:timestamptz`, `status:enum` |
| `boarding.boarding_exception` | `ticket_id:uuid`, `trip_id:uuid`, `reason_code:text`, `evidence_object_id:uuid`, `requested_by:uuid`, `approved_by:uuid`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M10-W01 — Board and alight

1. Open gate for authorized trip/stop
2. scan signed token or search reference
3. validate ticket version, entitlement, payment, time, stop and non-reuse
4. atomically record boarded
5. reconcile count at stop
6. record alighting or exception

**State model:** `EXPECTED>BOARDED>ALIGHTED; EXPECTED>NO_SHOW/DENIED`

**Hard rules:** Duplicate scan returns original decision or reject; no overriding invalid payment/capacity; offline uses one gate authority and fresh signed manifest.

**Events:** `passenger.boarded`, `passenger.alighted`, `boarding.exception.raised`

#### Required reports

- Boarded versus sold
- no-shows
- duplicate scans
- gate productivity
- assistance requirements
- denied boarding

#### Acceptance tests

- **M10-T01:** Same QR concurrent scans produce one board event
- **M10-T02:** wrong trip/stop/voided QR denied
- **M10-T03:** offline gate authority prevents split-brain
- **M10-T04:** unpaid ticket cannot board

---

### M11 — Passenger manifests and stop reconciliation

**Module key:** `manifests` | **Lucide icon:** `clipboard-list`

Trip manifests, emergency passenger count, stop reconciliation, amendments, controlled exports, offline signed snapshots, lost passenger investigation

**Eligible roles:** AUDITOR, BRANCH_MANAGER, CONDUCTOR, DISPATCHER, DRIVER, SAFETY_OFFICER

**Business dependencies:** M04, M07, M10

#### Pages, features, forms and actions

##### M11-P01 — Manifest register

- **Route:** `/erp/manifests/manifests` | **Type:** registry | **Icon:** `clipboard-list`
- **Query:** `GET /api/v1/manifests/manifests` | **Read permission:** `manifests.m11-p01.read`
- **Roles:** DISPATCHER, CONDUCTOR, DRIVER, SAFETY_OFFICER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** trip (`trip`, authorized_reference_or_display), service date (`service_date`, date_or_time_or_range_by_context), branch (`branch`, authorized_reference_or_display), version (`version`, bounded_text_or_domain_specific_value), expected (`expected`, bounded_text_or_domain_specific_value), boarded (`boarded`, bounded_text_or_domain_specific_value), alighted (`alighted`, bounded_text_or_domain_specific_value), remaining (`remaining`, bounded_text_or_domain_specific_value), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Generate | `POST /api/v1/manifests/manifests/commands/generate` | DISPATCHER | `manifests.m11-p01.generate` | Per applicable risk/threshold |
| view | `GET /api/v1/manifests/manifests/queries/view` | CONDUCTOR, DISPATCHER, DRIVER, SAFETY_OFFICER | `manifests.m11-p01.view` | Per applicable risk/threshold |
| print controlled copy | `GET /api/v1/manifests/manifests/queries/print-controlled-copy` | CONDUCTOR, DISPATCHER, DRIVER, SAFETY_OFFICER | `manifests.m11-p01.print-controlled-copy` | Per applicable risk/threshold |
| download signed snapshot | `GET /api/v1/manifests/manifests/queries/download-signed-snapshot` | CONDUCTOR, DISPATCHER, DRIVER, SAFETY_OFFICER | `manifests.m11-p01.download-signed-snapshot` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M11-P02 — Manifest detail

- **Route:** `/erp/manifests/manifests/:id` | **Type:** detail | **Icon:** `clipboard-list`
- **Query:** `GET /api/v1/manifests/manifests/{id}` | **Read permission:** `manifests.m11-p02.read`
- **Roles:** DISPATCHER, CONDUCTOR, DRIVER
- **Shell:** Shared detail contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** seat (`seat`, bounded_text_or_domain_specific_value), passenger name (`passenger_name`, bounded_text_or_domain_specific_value), board stop (`board_stop`, authorized_reference_or_display), alight stop (`alight_stop`, authorized_reference_or_display), board status (`board_status`, domain_enum_or_reference), assistance (`assistance`, bounded_text_or_domain_specific_value), restricted contact (`restricted_contact`, bounded_text_or_domain_specific_value), version (`version`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Compare actual count | `GET /api/v1/manifests/manifests/{id}/queries/compare-actual-count` | CONDUCTOR, DISPATCHER, DRIVER | `manifests.m11-p02.compare-actual-count` | Per applicable risk/threshold |
| request amendment | `POST /api/v1/manifests/manifests/{id}/commands/request-amendment` | CONDUCTOR, DISPATCHER, DRIVER | `manifests.m11-p02.request-amendment` | Per applicable risk/threshold |
| freeze | `POST /api/v1/manifests/manifests/{id}/commands/freeze` | DISPATCHER | `manifests.m11-p02.freeze` | Per applicable risk/threshold |
| acknowledge | `POST /api/v1/manifests/manifests/{id}/commands/acknowledge` | CONDUCTOR, DISPATCHER, DRIVER | `manifests.m11-p02.acknowledge` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M11-P03 — Stop and arrival reconciliation

- **Route:** `/erp/manifests/reconciliation` | **Type:** workbench | **Icon:** `clipboard-list`
- **Query:** `GET /api/v1/manifests/reconciliation` | **Read permission:** `manifests.m11-p03.read`
- **Roles:** DISPATCHER, CONDUCTOR, BRANCH_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** trip (`trip`, authorized_reference_or_display), stop (`stop`, authorized_reference_or_display), expected count (`expected_count`, decimal_or_integer_with_unit), actual count (`actual_count`, decimal_or_integer_with_unit), no-show count (`no_show_count`, decimal_or_integer_with_unit), remaining on board (`remaining_on_board`, bounded_text_or_domain_specific_value), variance reason (`variance_reason`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Record count | `POST /api/v1/manifests/reconciliation/commands/record-count` | BRANCH_MANAGER, CONDUCTOR, DISPATCHER | `manifests.m11-p03.record-count` | Per applicable risk/threshold |
| investigate mismatch | `POST /api/v1/manifests/reconciliation/commands/investigate-mismatch` | BRANCH_MANAGER, CONDUCTOR, DISPATCHER | `manifests.m11-p03.investigate-mismatch` | Per applicable risk/threshold |
| sign | `POST /api/v1/manifests/reconciliation/commands/sign` | BRANCH_MANAGER, DISPATCHER | `manifests.m11-p03.sign` | Per applicable risk/threshold |
| close stop | `POST /api/v1/manifests/reconciliation/commands/close-stop` | BRANCH_MANAGER, DISPATCHER | `manifests.m11-p03.close-stop` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `manifests.manifest_version` | `trip_id:uuid`, `version:int`, `generated_at:timestamptz`, `snapshot_hash:text`, `signature:text`, `object_id:uuid`, `status:enum` |
| `manifests.manifest_entry` | `manifest_id:uuid`, `ticket_id:uuid`, `seat_label:text`, `passenger_id:uuid`, `board_seq:int`, `alight_seq:int`, `status:enum` |
| `manifests.manifest_reconciliation` | `trip_id:uuid`, `trip_stop_id:uuid`, `expected_count:int`, `actual_count:int`, `variance_reason:text`, `signed_by:uuid`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M11-W01 — Freeze manifest

1. Generate from confirmed entitlements
2. reconcile gate scans and physical count
3. freeze signed version at departure
4. amend by new version with reason
5. reconcile each stop and final arrival

**State model:** `DRAFT>FROZEN>SUPERSEDED; reconciliation OPEN>RECONCILED`

**Hard rules:** No public passenger lists; minimal emergency access logged; no unexplained occupancy above legal capacity.

**Events:** `manifest.frozen`, `manifest.amended`, `manifest.reconciled`

#### Required reports

- Departure manifest
- arrival manifest
- stop count reconciliation
- no-show report
- controlled manifest export log

#### Acceptance tests

- **M11-T01:** Manifest count equals boarded minus alighted
- **M11-T02:** amendment retains prior signed version
- **M11-T03:** driver only sees assigned trip
- **M11-T04:** no public PII

---

### M12 — Customer and passenger profiles

**Module key:** `customers` | **Lucide icon:** `contact-round`

Guest travel, verified account, contacts, passenger profiles, travel history, accessibility preferences, consent, deduplication and data rights

**Eligible roles:** BRANCH_MANAGER, CASHIER, CUSTOMER, CUSTOMER_SUPPORT, PRIVACY_OFFICER

**Business dependencies:** M45

#### Pages, features, forms and actions

##### M12-P01 — Customer directory

- **Route:** `/erp/customers/directory` | **Type:** registry | **Icon:** `contact-round`
- **Query:** `GET /api/v1/customers/directory` | **Read permission:** `customers.m12-p01.read`
- **Roles:** CASHIER, CUSTOMER_SUPPORT, BRANCH_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** customer reference (`customer_reference`, authorized_reference_or_display), name (`name`, bounded_text_or_domain_specific_value), phone masked (`phone_masked`, bounded_text_or_domain_specific_value), email masked (`email_masked`, bounded_text_or_domain_specific_value), verification status (`verification_status`, domain_enum_or_reference), created date (`created_date`, date_or_time_or_range_by_context), account status (`account_status`, decimal_or_integer_with_unit)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Search exact reference/contact | `GET /api/v1/customers/directory/queries/search-exact-reference-contact` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT | `customers.m12-p01.search-exact-reference-contact` | Per applicable risk/threshold |
| create | `POST /api/v1/customers/directory/commands/create` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT | `customers.m12-p01.create` | Per applicable risk/threshold |
| flag duplicate | `POST /api/v1/customers/directory/commands/flag-duplicate` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT | `customers.m12-p01.flag-duplicate` | Per applicable risk/threshold |
| view authorized history | `GET /api/v1/customers/directory/queries/view-authorized-history` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT | `customers.m12-p01.view-authorized-history` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M12-P02 — Customer dossier

- **Route:** `/erp/customers/customers/:id` | **Type:** detail | **Icon:** `contact-round`
- **Query:** `GET /api/v1/customers/customers/{id}` | **Read permission:** `customers.m12-p02.read`
- **Roles:** CUSTOMER_SUPPORT, PRIVACY_OFFICER
- **Shell:** Shared detail contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** display name (`display_name`, bounded_text_or_domain_specific_value), verified phone/email (`verified_phone_email`, bounded_text_or_domain_specific_value), locale (`locale`, domain_enum_or_reference), accessibility preference (`accessibility_preference`, authorized_reference_or_display), consent records (`consent_records`, bounded_text_or_domain_specific_value), booking/parcel references (`booking_parcel_references`, authorized_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Edit verified contact via challenge | `POST /api/v1/customers/customers/{id}/commands/edit-verified-contact-via-challenge` | CUSTOMER_SUPPORT, PRIVACY_OFFICER | `customers.m12-p02.edit-verified-contact-via-challenge` | Per applicable risk/threshold |
| record consent | `POST /api/v1/customers/customers/{id}/commands/record-consent` | CUSTOMER_SUPPORT, PRIVACY_OFFICER | `customers.m12-p02.record-consent` | Per applicable risk/threshold |
| request merge | `POST /api/v1/customers/customers/{id}/commands/request-merge` | CUSTOMER_SUPPORT, PRIVACY_OFFICER | `customers.m12-p02.request-merge` | Per applicable risk/threshold |
| restrict account | `POST /api/v1/customers/customers/{id}/commands/restrict-account` | CUSTOMER_SUPPORT, PRIVACY_OFFICER | `customers.m12-p02.restrict-account` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M12-P03 — My account

- **Route:** `/erp/customers/my-profile` | **Type:** form | **Icon:** `contact-round`
- **Query:** `GET /api/v1/customers/my-profile` | **Read permission:** `customers.m12-p03.read`
- **Roles:** CUSTOMER
- **Shell:** Shared form contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** name (`name`, bounded_text_or_domain_specific_value), phone (`phone`, bounded_text_or_domain_specific_value), email (`email`, bounded_text_or_domain_specific_value), language (`language`, domain_enum_or_reference), notification preferences (`notification_preferences`, authorized_reference_or_display), dependants (`dependants`, bounded_text_or_domain_specific_value), consent (`consent`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Update | `POST /api/v1/customers/my-profile/commands/update` | CUSTOMER | `customers.m12-p03.update` | Per applicable risk/threshold |
| verify | `POST /api/v1/customers/my-profile/commands/verify` | CUSTOMER | `customers.m12-p03.verify` | Per applicable risk/threshold |
| manage preferences | `POST /api/v1/customers/my-profile/commands/manage-preferences` | CUSTOMER | `customers.m12-p03.manage-preferences` | Per applicable risk/threshold |
| export/request erasure | `POST /api/v1/customers/my-profile/commands/export-request-erasure` | CUSTOMER | `customers.m12-p03.export-request-erasure` | Per applicable risk/threshold |
| sign out sessions | `POST /api/v1/customers/my-profile/commands/sign-out-sessions` | CUSTOMER | `customers.m12-p03.sign-out-sessions` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M12-P04 — Data rights and deduplication

- **Route:** `/erp/customers/privacy-requests` | **Type:** workbench | **Icon:** `contact-round`
- **Query:** `GET /api/v1/customers/privacy-requests` | **Read permission:** `customers.m12-p04.read`
- **Roles:** PRIVACY_OFFICER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** request type (`request_type`, domain_enum_or_reference), identity verification (`identity_verification`, bounded_text_or_domain_specific_value), scope (`scope`, bounded_text_or_domain_specific_value), legal hold (`legal_hold`, bounded_text_or_domain_specific_value), due date (`due_date`, date_or_time_or_range_by_context), decision (`decision`, domain_enum_or_reference), reason (`reason`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Verify | `POST /api/v1/customers/privacy-requests/commands/verify` | PRIVACY_OFFICER | `customers.m12-p04.verify` | Per applicable risk/threshold |
| review | `POST /api/v1/customers/privacy-requests/commands/review` | PRIVACY_OFFICER | `customers.m12-p04.review` | Per applicable risk/threshold |
| merge with audit | `POST /api/v1/customers/privacy-requests/commands/merge-with-audit` | PRIVACY_OFFICER | `customers.m12-p04.merge-with-audit` | Per applicable risk/threshold |
| export | `GET /api/v1/customers/privacy-requests/queries/export` | PRIVACY_OFFICER | `customers.m12-p04.export` | Per applicable risk/threshold |
| restrict/delete permissible data | `POST /api/v1/customers/privacy-requests/commands/restrict-delete-permissible-data` | PRIVACY_OFFICER | `customers.m12-p04.restrict-delete-permissible-data` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `customers.customer` | `reference:text`, `display_name:text`, `locale:text`, `status:enum`, `account_user_id:uuid` |
| `customers.customer_contact` | `customer_id:uuid`, `kind:enum`, `encrypted_value:bytea`, `lookup_hmac:bytea`, `verified_at:timestamptz`, `is_primary:bool` |
| `customers.consent_record` | `customer_id:uuid`, `purpose:text`, `notice_version:text`, `decision:enum`, `recorded_at:timestamptz`, `source:text` |
| `customers.privacy_request` | `customer_id:uuid`, `request_type:enum`, `verified_at:timestamptz`, `due_at:timestamptz`, `decision:text`, `status:enum` |
| `customers.customer_merge` | `source_customer_id:uuid`, `target_customer_id:uuid`, `reason:text`, `approved_by:uuid`, `status:enum` |
| `customers.contact_record` | `customer_id:uuid`, `display_name:text`, `encrypted_phone:bytea`, `encrypted_email:bytea`, `lookup_hmac:bytea`, `verified_at:timestamptz`, `status:enum` |
| `customers.verification_challenge` | `contact_id:uuid`, `purpose:text`, `secret_hash:text`, `expires_at:timestamptz`, `attempt_count:int`, `consumed_at:timestamptz` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M12-W01 — Account and privacy lifecycle

1. Guest or register with contact verification
2. minimize collected data and distinguish service notices from marketing
3. permit self-service changes with re-verification
4. verify rights request
5. apply retention/legal hold and pseudonymize permissible records
6. log outcome

**State model:** `ACTIVE>RESTRICTED>ANONYMIZED; privacy OPEN>VERIFIED>REVIEWED>COMPLETED`

**Hard rules:** Never expose passenger PII to other customers; financial retention overrides deletion only where legally justified; no biometric data by default.

**Events:** `customer.verified`, `privacy.request.completed`

#### Required reports

- Verified accounts
- repeat travellers
- consent audit
- privacy request SLA
- duplicate merge log

#### Acceptance tests

- **M12-T01:** Changing phone requires re-verification
- **M12-T02:** guest contact access uses proof not booking ID alone
- **M12-T03:** erasure does not destroy required ledger
- **M12-T04:** no raw phone in logs

---

### M13 — Company travel cards and passes

**Module key:** `travel-cards` | **Lucide icon:** `credit-card`

Physical QR/NFC identifier, digital pass, card issuance/replacement, fare packages, subscriptions and entitlement redemption; no stored cash wallet by default

**Eligible roles:** BRANCH_MANAGER, CASHIER, CUSTOMER, CUSTOMER_SUPPORT, FINANCE_MANAGER

**Business dependencies:** M08, M12, M14, M15

#### Pages, features, forms and actions

##### M13-P01 — Card register

- **Route:** `/erp/travel-cards/cards` | **Type:** registry | **Icon:** `credit-card`
- **Query:** `GET /api/v1/travel-cards/cards` | **Read permission:** `travel-cards.m13-p01.read`
- **Roles:** CASHIER, CUSTOMER_SUPPORT, BRANCH_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** card serial (`card_serial`, authorized_reference_or_display), customer (`customer`, authorized_reference_or_display), card type (`card_type`, domain_enum_or_reference), issue branch (`issue_branch`, authorized_reference_or_display), expiry (`expiry`, date_or_time_or_range_by_context), status (`status`, domain_enum_or_reference), masked identifier (`masked_identifier`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Issue | `POST /api/v1/travel-cards/cards/commands/issue` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT | `travel-cards.m13-p01.issue` | Per applicable risk/threshold |
| activate | `POST /api/v1/travel-cards/cards/commands/activate` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT | `travel-cards.m13-p01.activate` | Per applicable risk/threshold |
| suspend | `POST /api/v1/travel-cards/cards/commands/suspend` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT | `travel-cards.m13-p01.suspend` | Per applicable risk/threshold |
| report lost | `POST /api/v1/travel-cards/cards/commands/report-lost` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT | `travel-cards.m13-p01.report-lost` | Per applicable risk/threshold |
| replace | `POST /api/v1/travel-cards/cards/commands/replace` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT | `travel-cards.m13-p01.replace` | Per applicable risk/threshold |
| revoke | `POST /api/v1/travel-cards/cards/commands/revoke` | BRANCH_MANAGER, CASHIER, CUSTOMER_SUPPORT | `travel-cards.m13-p01.revoke` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M13-P02 — Travel pass catalogue

- **Route:** `/erp/travel-cards/pass-products` | **Type:** registry | **Icon:** `credit-card`
- **Query:** `GET /api/v1/travel-cards/pass-products` | **Read permission:** `travel-cards.m13-p02.read`
- **Roles:** FINANCE_MANAGER, BRANCH_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** product code (`product_code`, bounded_text_or_domain_specific_value), trip count (`trip_count`, decimal_or_integer_with_unit), route scope (`route_scope`, authorized_reference_or_display), validity (`validity`, bounded_text_or_domain_specific_value), price (`price`, money_or_quantity_by_context), eligibility (`eligibility`, bounded_text_or_domain_specific_value), transferable (`transferable`, bounded_text_or_domain_specific_value), refund policy (`refund_policy`, authorized_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Draft | `POST /api/v1/travel-cards/pass-products/commands/draft` | BRANCH_MANAGER, FINANCE_MANAGER | `travel-cards.m13-p02.draft` | Per applicable risk/threshold |
| approve | `POST /api/v1/travel-cards/pass-products/commands/approve` | BRANCH_MANAGER, FINANCE_MANAGER | `travel-cards.m13-p02.approve` | Required |
| publish | `POST /api/v1/travel-cards/pass-products/commands/publish` | BRANCH_MANAGER, FINANCE_MANAGER | `travel-cards.m13-p02.publish` | Per applicable risk/threshold |
| retire | `POST /api/v1/travel-cards/pass-products/commands/retire` | BRANCH_MANAGER, FINANCE_MANAGER | `travel-cards.m13-p02.retire` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M13-P03 — Customer travel card

- **Route:** `/erp/travel-cards/my-pass` | **Type:** detail | **Icon:** `credit-card`
- **Query:** `GET /api/v1/travel-cards/my-pass` | **Read permission:** `travel-cards.m13-p03.read`
- **Roles:** CUSTOMER
- **Shell:** Shared detail contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** card display ID (`card_display_id`, authorized_reference_or_display), QR token (`qr_token`, bounded_text_or_domain_specific_value), pass validity (`pass_validity`, bounded_text_or_domain_specific_value), remaining trips (`remaining_trips`, authorized_reference_or_display), redemption history (`redemption_history`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Show digital card | `GET /api/v1/travel-cards/my-pass/queries/show-digital-card` | CUSTOMER | `travel-cards.m13-p03.show-digital-card` | Per applicable risk/threshold |
| buy pass | `POST /api/v1/travel-cards/my-pass/commands/buy-pass` | CUSTOMER | `travel-cards.m13-p03.buy-pass` | Per applicable risk/threshold |
| report loss | `POST /api/v1/travel-cards/my-pass/commands/report-loss` | CUSTOMER | `travel-cards.m13-p03.report-loss` | Per applicable risk/threshold |
| view history | `GET /api/v1/travel-cards/my-pass/queries/view-history` | CUSTOMER | `travel-cards.m13-p03.view-history` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M13-P04 — Pass redemption desk

- **Route:** `/erp/travel-cards/redemptions` | **Type:** workbench | **Icon:** `credit-card`
- **Query:** `GET /api/v1/travel-cards/redemptions` | **Read permission:** `travel-cards.m13-p04.read`
- **Roles:** CASHIER, BRANCH_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** card (`card`, authorized_reference_or_display), pass (`pass`, bounded_text_or_domain_specific_value), trip (`trip`, authorized_reference_or_display), segment (`segment`, bounded_text_or_domain_specific_value), remaining entitlement (`remaining_entitlement`, bounded_text_or_domain_specific_value), booking reference (`booking_reference`, authorized_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Validate card | `POST /api/v1/travel-cards/redemptions/commands/validate-card` | BRANCH_MANAGER, CASHIER | `travel-cards.m13-p04.validate-card` | Per applicable risk/threshold |
| reserve entitlement | `POST /api/v1/travel-cards/redemptions/commands/reserve-entitlement` | BRANCH_MANAGER, CASHIER | `travel-cards.m13-p04.reserve-entitlement` | Per applicable risk/threshold |
| commit at ticket issue | `POST /api/v1/travel-cards/redemptions/commands/commit-at-ticket-issue` | BRANCH_MANAGER, CASHIER | `travel-cards.m13-p04.commit-at-ticket-issue` | Per applicable risk/threshold |
| reverse eligible entitlement | `POST /api/v1/travel-cards/redemptions/commands/reverse-eligible-entitlement` | BRANCH_MANAGER, CASHIER | `travel-cards.m13-p04.reverse-eligible-entitlement` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `travel_cards.travel_card` | `serial:text`, `customer_id:uuid`, `token_hash:text`, `card_type:enum`, `issued_at:timestamptz`, `expires_at:timestamptz`, `status:enum` |
| `travel_cards.pass_product` | `code:text`, `name:text`, `route_scope:jsonb`, `trip_limit:int`, `validity_days:int`, `price_minor:bigint`, `policy_version:text`, `status:enum` |
| `travel_cards.pass_entitlement` | `product_id:uuid`, `customer_id:uuid`, `card_id:uuid`, `valid_from:timestamptz`, `valid_to:timestamptz`, `issued_units:int`, `status:enum` |
| `travel_cards.pass_redemption` | `entitlement_id:uuid`, `booking_leg_id:uuid`, `units:int`, `operation:enum`, `source_event_id:uuid`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M13-W01 — Issue and redeem pass

1. Verify account
2. sell product via payments
3. issue card and bounded entitlement
4. reserve eligible unit with seat hold
5. commit once when ticket confirmed
6. release failed hold or approved cancellation
7. replace lost card without duplicating balance

**State model:** `ISSUED>ACTIVE>SUSPENDED/LOST>REPLACED/REVOKED; entitlement ACTIVE>EXHAUSTED/EXPIRED`

**Hard rules:** Card is not payment card; no cash-out or transferable money balance; QR rotates or is revocable; offline pass spending disabled unless separately reserved.

**Events:** `travelcard.issued`, `pass.redeemed`, `travelcard.revoked`

#### Required reports

- Cards issued
- lost/replaced cards
- pass liabilities
- redemption by route
- expired entitlements

#### Acceptance tests

- **M13-T01:** Concurrent last-unit redemption succeeds once
- **M13-T02:** lost card denied
- **M13-T03:** replacement retains entitlement
- **M13-T04:** pass cannot cash out

---

### M14 — Loyalty and rewards

**Module key:** `loyalty` | **Lucide icon:** `award`

Company points, tiers, accrual on completed trips, expiration, redemption, adjustments and fraud controls; immutable points ledger

**Eligible roles:** CASHIER, CUSTOMER, CUSTOMER_SUPPORT, FINANCE_MANAGER, MARKETING_MANAGER

**Business dependencies:** M08, M12

#### Pages, features, forms and actions

##### M14-P01 — Loyalty programme

- **Route:** `/erp/loyalty/programs` | **Type:** editor | **Icon:** `award`
- **Query:** `GET /api/v1/loyalty/programs` | **Read permission:** `loyalty.m14-p01.read`
- **Roles:** MARKETING_MANAGER, FINANCE_MANAGER
- **Shell:** Shared editor contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** programme (`programme`, bounded_text_or_domain_specific_value), earn rate (`earn_rate`, bounded_text_or_domain_specific_value), eligible service (`eligible_service`, bounded_text_or_domain_specific_value), tier threshold (`tier_threshold`, bounded_text_or_domain_specific_value), expiry period (`expiry_period`, date_or_time_or_range_by_context), redemption ratio (`redemption_ratio`, bounded_text_or_domain_specific_value), cap (`cap`, bounded_text_or_domain_specific_value), effective dates (`effective_dates`, date_or_time_or_range_by_context)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Draft | `POST /api/v1/loyalty/programs/commands/draft` | FINANCE_MANAGER, MARKETING_MANAGER | `loyalty.m14-p01.draft` | Per applicable risk/threshold |
| simulate | `POST /api/v1/loyalty/programs/commands/simulate` | FINANCE_MANAGER, MARKETING_MANAGER | `loyalty.m14-p01.simulate` | Per applicable risk/threshold |
| approve | `POST /api/v1/loyalty/programs/commands/approve` | FINANCE_MANAGER | `loyalty.m14-p01.approve` | Required |
| publish | `POST /api/v1/loyalty/programs/commands/publish` | FINANCE_MANAGER, MARKETING_MANAGER | `loyalty.m14-p01.publish` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M14-P02 — Members and tiers

- **Route:** `/erp/loyalty/members` | **Type:** registry | **Icon:** `award`
- **Query:** `GET /api/v1/loyalty/members` | **Read permission:** `loyalty.m14-p02.read`
- **Roles:** CUSTOMER_SUPPORT, MARKETING_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** customer (`customer`, authorized_reference_or_display), member since (`member_since`, bounded_text_or_domain_specific_value), tier (`tier`, bounded_text_or_domain_specific_value), available/reserved points (`available_reserved_points`, bounded_text_or_domain_specific_value), expiry (`expiry`, date_or_time_or_range_by_context), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| View | `GET /api/v1/loyalty/members/queries/view` | CUSTOMER_SUPPORT, MARKETING_MANAGER | `loyalty.m14-p02.view` | Per applicable risk/threshold |
| adjust with request | `POST /api/v1/loyalty/members/commands/adjust-with-request` | CUSTOMER_SUPPORT, MARKETING_MANAGER | `loyalty.m14-p02.adjust-with-request` | Per applicable risk/threshold |
| suspend suspected abuse | `POST /api/v1/loyalty/members/commands/suspend-suspected-abuse` | CUSTOMER_SUPPORT, MARKETING_MANAGER | `loyalty.m14-p02.suspend-suspected-abuse` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M14-P03 — My rewards

- **Route:** `/erp/loyalty/my-rewards` | **Type:** detail | **Icon:** `award`
- **Query:** `GET /api/v1/loyalty/my-rewards` | **Read permission:** `loyalty.m14-p03.read`
- **Roles:** CUSTOMER
- **Shell:** Shared detail contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** points balance (`points_balance`, money_or_quantity_by_context), expiring points (`expiring_points`, bounded_text_or_domain_specific_value), tier (`tier`, bounded_text_or_domain_specific_value), eligible rewards (`eligible_rewards`, bounded_text_or_domain_specific_value), history (`history`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Browse | `GET /api/v1/loyalty/my-rewards/queries/browse` | CUSTOMER | `loyalty.m14-p03.browse` | Per applicable risk/threshold |
| reserve/redeem at checkout | `POST /api/v1/loyalty/my-rewards/commands/reserve-redeem-at-checkout` | CUSTOMER | `loyalty.m14-p03.reserve-redeem-at-checkout` | Per applicable risk/threshold |
| view expiration | `GET /api/v1/loyalty/my-rewards/queries/view-expiration` | CUSTOMER | `loyalty.m14-p03.view-expiration` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M14-P04 — Points adjustment queue

- **Route:** `/erp/loyalty/adjustments` | **Type:** workbench | **Icon:** `award`
- **Query:** `GET /api/v1/loyalty/adjustments` | **Read permission:** `loyalty.m14-p04.read`
- **Roles:** FINANCE_MANAGER, MARKETING_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** member (`member`, bounded_text_or_domain_specific_value), points (`points`, bounded_text_or_domain_specific_value), reason (`reason`, bounded_text_or_domain_specific_value), source trip (`source_trip`, authorized_reference_or_display), approval (`approval`, bounded_text_or_domain_specific_value), evidence (`evidence`, authorized_document_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Request | `POST /api/v1/loyalty/adjustments/commands/request` | FINANCE_MANAGER, MARKETING_MANAGER | `loyalty.m14-p04.request` | Per applicable risk/threshold |
| approve/reject | `POST /api/v1/loyalty/adjustments/commands/approve-reject` | FINANCE_MANAGER | `loyalty.m14-p04.approve-reject` | Required |
| reverse duplicate accrual | `POST /api/v1/loyalty/adjustments/commands/reverse-duplicate-accrual` | FINANCE_MANAGER, MARKETING_MANAGER | `loyalty.m14-p04.reverse-duplicate-accrual` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `loyalty.loyalty_program_version` | `code:text`, `version:int`, `rules:jsonb`, `valid_from:timestamptz`, `status:enum` |
| `loyalty.loyalty_account` | `customer_id:uuid`, `program_id:uuid`, `tier:text`, `status:enum` |
| `loyalty.points_entry` | `account_id:uuid`, `operation:enum`, `points:bigint`, `source_type:enum`, `source_id:uuid`, `expires_at:timestamptz`, `status:enum` |
| `loyalty.reward_hold` | `account_id:uuid`, `booking_id:uuid`, `points:bigint`, `expires_at:timestamptz`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M14-W01 — Earn and redeem

1. Activate versioned programme
2. earn once on completed service
3. reserve available points in checkout
4. consume on ticket confirmation
5. reverse qualifying cancellation or fraud
6. expire according to lot rules

**State model:** `EARNED>AVAILABLE>RESERVED>REDEEMED/EXPIRED/REVERSED`

**Hard rules:** Noncash points; prohibit negative available points; refunds do not allow duplicate rewards; no offline spending by default.

**Events:** `loyalty.points.earned`, `loyalty.points.redeemed`

#### Required reports

- Members by tier
- earned/redeemed/expired points
- reward cost
- manual adjustments
- fraud exceptions

#### Acceptance tests

- **M14-T01:** Replayed trip completion earns once
- **M14-T02:** last point lot cannot be double spent
- **M14-T03:** expired points unavailable
- **M14-T04:** self-approval of adjustment denied

---

### M15 — Corporate and group travel

**Module key:** `corporate` | **Lucide icon:** `briefcase-business`

Contracted customers, authorized travellers, travel policies, credit limits, purchase orders, group allotments, invoicing, statements and collections

**Eligible roles:** CASHIER, CORPORATE_BOOKER, CORPORATE_MANAGER, CUSTOMER_SUPPORT, FINANCE_MANAGER

**Business dependencies:** M07, M08, M09, M12, M32

#### Pages, features, forms and actions

##### M15-P01 — Corporate accounts

- **Route:** `/erp/corporate/accounts` | **Type:** registry | **Icon:** `briefcase-business`
- **Query:** `GET /api/v1/corporate/accounts` | **Read permission:** `corporate.m15-p01.read`
- **Roles:** CORPORATE_MANAGER, FINANCE_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** legal entity (`legal_entity`, bounded_text_or_domain_specific_value), tax ID (`tax_id`, bounded_text_or_domain_specific_value), billing contact (`billing_contact`, bounded_text_or_domain_specific_value), contract (`contract`, bounded_text_or_domain_specific_value), credit limit (`credit_limit`, money_or_quantity_by_context), terms (`terms`, bounded_text_or_domain_specific_value), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create | `POST /api/v1/corporate/accounts/commands/create` | CORPORATE_MANAGER, FINANCE_MANAGER | `corporate.m15-p01.create` | Per applicable risk/threshold |
| verify | `POST /api/v1/corporate/accounts/commands/verify` | CORPORATE_MANAGER, FINANCE_MANAGER | `corporate.m15-p01.verify` | Per applicable risk/threshold |
| approve credit | `POST /api/v1/corporate/accounts/commands/approve-credit` | FINANCE_MANAGER | `corporate.m15-p01.approve-credit` | Required |
| suspend | `POST /api/v1/corporate/accounts/commands/suspend` | CORPORATE_MANAGER, FINANCE_MANAGER | `corporate.m15-p01.suspend` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M15-P02 — Contracts and travellers

- **Route:** `/erp/corporate/contracts` | **Type:** editor | **Icon:** `briefcase-business`
- **Query:** `GET /api/v1/corporate/contracts` | **Read permission:** `corporate.m15-p02.read`
- **Roles:** CORPORATE_MANAGER, FINANCE_MANAGER
- **Shell:** Shared editor contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** account (`account`, decimal_or_integer_with_unit), authorized booker (`authorized_booker`, bounded_text_or_domain_specific_value), traveller (`traveller`, bounded_text_or_domain_specific_value), route/class entitlement (`route_class_entitlement`, domain_enum_or_reference), discount (`discount`, decimal_or_integer_with_unit), validity (`validity`, bounded_text_or_domain_specific_value), PO required (`po_required`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Set policies | `POST /api/v1/corporate/contracts/commands/set-policies` | CORPORATE_MANAGER, FINANCE_MANAGER | `corporate.m15-p02.set-policies` | Per applicable risk/threshold |
| add/revoke traveller | `POST /api/v1/corporate/contracts/commands/add-revoke-traveller` | CORPORATE_MANAGER, FINANCE_MANAGER | `corporate.m15-p02.add-revoke-traveller` | Per applicable risk/threshold |
| approve contract | `POST /api/v1/corporate/contracts/commands/approve-contract` | FINANCE_MANAGER | `corporate.m15-p02.approve-contract` | Required |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M15-P03 — Group bookings

- **Route:** `/erp/corporate/group-bookings` | **Type:** workbench | **Icon:** `briefcase-business`
- **Query:** `GET /api/v1/corporate/group-bookings` | **Read permission:** `corporate.m15-p03.read`
- **Roles:** CORPORATE_BOOKER, CASHIER, CORPORATE_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** account (`account`, decimal_or_integer_with_unit), trip (`trip`, authorized_reference_or_display), party size (`party_size`, decimal_or_integer_with_unit), allotment expiry (`allotment_expiry`, date_or_time_or_range_by_context), PO (`po`, bounded_text_or_domain_specific_value), travellers (`travellers`, bounded_text_or_domain_specific_value), quote (`quote`, authorized_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Request allotment | `POST /api/v1/corporate/group-bookings/commands/request-allotment` | CASHIER, CORPORATE_BOOKER, CORPORATE_MANAGER | `corporate.m15-p03.request-allotment` | Per applicable risk/threshold |
| confirm names | `POST /api/v1/corporate/group-bookings/commands/confirm-names` | CASHIER, CORPORATE_BOOKER, CORPORATE_MANAGER | `corporate.m15-p03.confirm-names` | Per applicable risk/threshold |
| release unused seats | `POST /api/v1/corporate/group-bookings/commands/release-unused-seats` | CASHIER, CORPORATE_BOOKER, CORPORATE_MANAGER | `corporate.m15-p03.release-unused-seats` | Per applicable risk/threshold |
| bill | `POST /api/v1/corporate/group-bookings/commands/bill` | CORPORATE_MANAGER, FINANCE_MANAGER | `corporate.m15-p03.bill` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M15-P04 — Corporate billing and statements

- **Route:** `/erp/corporate/billing` | **Type:** report | **Icon:** `briefcase-business`
- **Query:** `GET /api/v1/corporate/billing` | **Read permission:** `corporate.m15-p04.read`
- **Roles:** FINANCE_MANAGER, CORPORATE_MANAGER
- **Shell:** Shared report contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** account (`account`, decimal_or_integer_with_unit), period (`period`, date_or_time_or_range_by_context), invoice (`invoice`, bounded_text_or_domain_specific_value), credit balance (`credit_balance`, money_or_quantity_by_context), due date (`due_date`, date_or_time_or_range_by_context), aging (`aging`, bounded_text_or_domain_specific_value), dispute (`dispute`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Generate invoice | `POST /api/v1/corporate/billing/commands/generate-invoice` | FINANCE_MANAGER | `corporate.m15-p04.generate-invoice` | Per applicable risk/threshold |
| send statement | `POST /api/v1/corporate/billing/commands/send-statement` | CORPORATE_MANAGER, FINANCE_MANAGER | `corporate.m15-p04.send-statement` | Per applicable risk/threshold |
| apply payment | `POST /api/v1/corporate/billing/commands/apply-payment` | FINANCE_MANAGER | `corporate.m15-p04.apply-payment` | Per applicable risk/threshold |
| resolve dispute | `POST /api/v1/corporate/billing/commands/resolve-dispute` | CORPORATE_MANAGER, FINANCE_MANAGER | `corporate.m15-p04.resolve-dispute` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `corporate.corporate_account` | `legal_name:text`, `tax_id:text`, `credit_limit_minor:bigint`, `terms_days:int`, `billing_contact_id:uuid`, `status:enum` |
| `corporate.corporate_contract` | `account_id:uuid`, `version:int`, `policy:jsonb`, `valid_from:date`, `valid_to:date`, `status:enum` |
| `corporate.corporate_traveller` | `account_id:uuid`, `customer_id:uuid`, `authorization:enum`, `valid_until:date`, `status:enum` |
| `corporate.corporate_credit_hold` | `account_id:uuid`, `booking_id:uuid`, `amount_minor:bigint`, `status:enum` |
| `corporate.corporate_invoice` | `account_id:uuid`, `document_id:uuid`, `period_start:date`, `period_end:date`, `due_date:date`, `total_minor:bigint`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M15-W01 — Corporate credit sale

1. Approve credit and contract
2. authorized booker requests travel with PO where required
3. atomically reserve seat and credit exposure
4. confirm approved allocation
5. invoice by agreed terms
6. apply payment and reconcile aging

**State model:** `DRAFT>APPROVED>ACTIVE>SUSPENDED; invoice OPEN>PART_PAID>PAID/DISPUTED`

**Hard rules:** Credit is operator receivable, not payment service; block exceeded credit and inactive contract; enforce segregation of booker/approver.

**Events:** `corporate.booking.authorized`, `corporate.invoice.issued`

#### Required reports

- Corporate exposure
- aging
- contract usage
- group allotments
- unbilled travel
- collections

#### Acceptance tests

- **M15-T01:** Concurrent orders cannot exceed credit limit
- **M15-T02:** revoked booker denied
- **M15-T03:** group release frees unsold seats
- **M15-T04:** invoice lines deduplicate

---

### M16 — Parcel and courier management

**Module key:** `parcels` | **Lucide icon:** `package`

Counter and online parcel requests, sender/recipient, quotes, weighing, labels, prohibited goods, declared value, insurance, tracking, chain of custody, delivery and claims

**Eligible roles:** BRANCH_MANAGER, CONDUCTOR, CUSTOMER, CUSTOMER_SUPPORT, FINANCE_MANAGER, PARCEL_OFFICER, WAREHOUSE_OFFICER

**Business dependencies:** M02, M04, M08, M09, M12, M19, M20

#### Pages, features, forms and actions

##### M16-P01 — Parcel acceptance POS

- **Route:** `/erp/parcels/acceptance` | **Type:** wizard | **Icon:** `package`
- **Query:** `GET /api/v1/parcels/acceptance` | **Read permission:** `parcels.m16-p01.read`
- **Roles:** PARCEL_OFFICER
- **Shell:** Shared wizard contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** sender contact (`sender_contact`, bounded_text_or_domain_specific_value), recipient contact (`recipient_contact`, bounded_text_or_domain_specific_value), origin (`origin`, bounded_text_or_domain_specific_value), destination (`destination`, bounded_text_or_domain_specific_value), contents category (`contents_category`, domain_enum_or_reference), weight kg (`weight_kg`, decimal_or_integer_with_unit), dimensions (`dimensions`, bounded_text_or_domain_specific_value), declared value (`declared_value`, money_or_quantity_by_context), service level (`service_level`, bounded_text_or_domain_specific_value), payer (`payer`, bounded_text_or_domain_specific_value), photo (`photo`, authorized_document_reference_or_display), quote (`quote`, authorized_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Validate goods | `POST /api/v1/parcels/acceptance/commands/validate-goods` | PARCEL_OFFICER | `parcels.m16-p01.validate-goods` | Per applicable risk/threshold |
| weigh | `POST /api/v1/parcels/acceptance/commands/weigh` | PARCEL_OFFICER | `parcels.m16-p01.weigh` | Per applicable risk/threshold |
| quote | `POST /api/v1/parcels/acceptance/commands/quote` | PARCEL_OFFICER | `parcels.m16-p01.quote` | Per applicable risk/threshold |
| pay | `POST /api/v1/parcels/acceptance/commands/pay` | PARCEL_OFFICER | `parcels.m16-p01.pay` | Per applicable risk/threshold |
| accept | `POST /api/v1/parcels/acceptance/commands/accept` | PARCEL_OFFICER | `parcels.m16-p01.accept` | Per applicable risk/threshold |
| print label | `GET /api/v1/parcels/acceptance/queries/print-label` | PARCEL_OFFICER | `parcels.m16-p01.print-label` | Per applicable risk/threshold |
| reject prohibited goods | `POST /api/v1/parcels/acceptance/commands/reject-prohibited-goods` | PARCEL_OFFICER | `parcels.m16-p01.reject-prohibited-goods` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M16-P02 — Parcel register

- **Route:** `/erp/parcels/shipments` | **Type:** registry | **Icon:** `package`
- **Query:** `GET /api/v1/parcels/shipments` | **Read permission:** `parcels.m16-p02.read`
- **Roles:** PARCEL_OFFICER, BRANCH_MANAGER, CUSTOMER_SUPPORT
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** tracking reference (`tracking_reference`, authorized_reference_or_display), origin (`origin`, bounded_text_or_domain_specific_value), destination (`destination`, bounded_text_or_domain_specific_value), weight (`weight`, decimal_or_integer_with_unit), charge (`charge`, bounded_text_or_domain_specific_value), service status (`service_status`, domain_enum_or_reference), custodian (`custodian`, bounded_text_or_domain_specific_value), expected arrival (`expected_arrival`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Search | `GET /api/v1/parcels/shipments/queries/search` | BRANCH_MANAGER, CUSTOMER_SUPPORT, PARCEL_OFFICER | `parcels.m16-p02.search` | Per applicable risk/threshold |
| view tracking | `GET /api/v1/parcels/shipments/queries/view-tracking` | BRANCH_MANAGER, CUSTOMER_SUPPORT, PARCEL_OFFICER | `parcels.m16-p02.view-tracking` | Per applicable risk/threshold |
| reprint label | `GET /api/v1/parcels/shipments/queries/reprint-label` | BRANCH_MANAGER, CUSTOMER_SUPPORT, PARCEL_OFFICER | `parcels.m16-p02.reprint-label` | Per applicable risk/threshold |
| request reroute/return | `POST /api/v1/parcels/shipments/commands/request-reroute-return` | BRANCH_MANAGER, CUSTOMER_SUPPORT, PARCEL_OFFICER | `parcels.m16-p02.request-reroute-return` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M16-P03 — Parcel detail and custody

- **Route:** `/erp/parcels/shipments/:id` | **Type:** detail | **Icon:** `package`
- **Query:** `GET /api/v1/parcels/shipments/{id}` | **Read permission:** `parcels.m16-p03.read`
- **Roles:** PARCEL_OFFICER, WAREHOUSE_OFFICER, CONDUCTOR
- **Shell:** Shared detail contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** shipment pieces (`shipment_pieces`, authorized_reference_or_display), scan history (`scan_history`, bounded_text_or_domain_specific_value), custodian (`custodian`, bounded_text_or_domain_specific_value), seal (`seal`, bounded_text_or_domain_specific_value), assigned trip (`assigned_trip`, authorized_reference_or_display), payment (`payment`, bounded_text_or_domain_specific_value), recipient proof (`recipient_proof`, authorized_document_reference_or_display), exceptions (`exceptions`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Assign | `POST /api/v1/parcels/shipments/{id}/commands/assign` | CONDUCTOR, PARCEL_OFFICER, WAREHOUSE_OFFICER | `parcels.m16-p03.assign` | Per applicable risk/threshold |
| scan transfer | `POST /api/v1/parcels/shipments/{id}/commands/scan-transfer` | CONDUCTOR, PARCEL_OFFICER, WAREHOUSE_OFFICER | `parcels.m16-p03.scan-transfer` | Per applicable risk/threshold |
| report damage/loss | `POST /api/v1/parcels/shipments/{id}/commands/report-damage-loss` | CONDUCTOR, PARCEL_OFFICER, WAREHOUSE_OFFICER | `parcels.m16-p03.report-damage-loss` | Per applicable risk/threshold |
| request release | `POST /api/v1/parcels/shipments/{id}/commands/request-release` | CONDUCTOR, PARCEL_OFFICER, WAREHOUSE_OFFICER | `parcels.m16-p03.request-release` | Per applicable risk/threshold |
| return | `POST /api/v1/parcels/shipments/{id}/commands/return` | CONDUCTOR, PARCEL_OFFICER, WAREHOUSE_OFFICER | `parcels.m16-p03.return` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M16-P04 — Customer parcel tracking

- **Route:** `/erp/parcels/tracking` | **Type:** search | **Icon:** `package`
- **Query:** `GET /api/v1/parcels/tracking` | **Read permission:** `parcels.m16-p04.read`
- **Roles:** CUSTOMER, CUSTOMER_SUPPORT
- **Shell:** Shared search contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** tracking reference (`tracking_reference`, authorized_reference_or_display), recipient/sender verification (`recipient_sender_verification`, bounded_text_or_domain_specific_value), public progress (`public_progress`, bounded_text_or_domain_specific_value), estimated delivery (`estimated_delivery`, bounded_text_or_domain_specific_value), collection instructions (`collection_instructions`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Track redacted status | `GET /api/v1/parcels/tracking/queries/track-redacted-status` | CUSTOMER, CUSTOMER_SUPPORT | `parcels.m16-p04.track-redacted-status` | Per applicable risk/threshold |
| subscribe | `POST /api/v1/parcels/tracking/commands/subscribe` | CUSTOMER, CUSTOMER_SUPPORT | `parcels.m16-p04.subscribe` | Per applicable risk/threshold |
| request help | `POST /api/v1/parcels/tracking/commands/request-help` | CUSTOMER, CUSTOMER_SUPPORT | `parcels.m16-p04.request-help` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M16-P05 — Parcel claims and unclaimed goods

- **Route:** `/erp/parcels/claims` | **Type:** workbench | **Icon:** `package`
- **Query:** `GET /api/v1/parcels/claims` | **Read permission:** `parcels.m16-p05.read`
- **Roles:** CUSTOMER_SUPPORT, BRANCH_MANAGER, FINANCE_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** shipment (`shipment`, authorized_reference_or_display), claim type (`claim_type`, domain_enum_or_reference), declared value (`declared_value`, money_or_quantity_by_context), photos (`photos`, authorized_document_reference_or_display), policy (`policy`, authorized_reference_or_display), notification attempts (`notification_attempts`, bounded_text_or_domain_specific_value), disposition (`disposition`, bounded_text_or_domain_specific_value), approval (`approval`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Open | `POST /api/v1/parcels/claims/commands/open` | BRANCH_MANAGER, CUSTOMER_SUPPORT, FINANCE_MANAGER | `parcels.m16-p05.open` | Per applicable risk/threshold |
| investigate | `POST /api/v1/parcels/claims/commands/investigate` | BRANCH_MANAGER, CUSTOMER_SUPPORT, FINANCE_MANAGER | `parcels.m16-p05.investigate` | Per applicable risk/threshold |
| approve compensation/return | `POST /api/v1/parcels/claims/commands/approve-compensation-return` | BRANCH_MANAGER, FINANCE_MANAGER | `parcels.m16-p05.approve-compensation-return` | Required |
| resolve | `POST /api/v1/parcels/claims/commands/resolve` | BRANCH_MANAGER, CUSTOMER_SUPPORT, FINANCE_MANAGER | `parcels.m16-p05.resolve` | Per applicable risk/threshold |
| archive | `POST /api/v1/parcels/claims/commands/archive` | BRANCH_MANAGER, CUSTOMER_SUPPORT, FINANCE_MANAGER | `parcels.m16-p05.archive` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `parcels.shipment` | `tracking_no:text`, `origin_branch_id:uuid`, `destination_branch_id:uuid`, `sender_contact_id:uuid`, `recipient_contact_id:uuid`, `service_level:enum`, `contents_category:text`, `declared_value_minor:bigint`, `charge_minor:bigint`, `currency:char3`, `status:enum` |
| `parcels.shipment_piece` | `shipment_id:uuid`, `barcode:text`, `weight_g:bigint`, `length_mm:int`, `width_mm:int`, `height_mm:int`, `seal_no:text`, `condition:enum`, `status:enum` |
| `parcels.custody_event` | `piece_id:uuid`, `from_custodian_id:uuid`, `to_custodian_id:uuid`, `location_id:uuid`, `trip_id:uuid`, `event_type:enum`, `occurred_at:timestamptz`, `proof_object_id:uuid` |
| `parcels.parcel_claim` | `shipment_id:uuid`, `reason_code:text`, `declared_value_minor:bigint`, `requested_minor:bigint`, `approved_minor:bigint`, `policy_version:text`, `status:enum` |
| `parcels.shipment_route_leg` | `shipment_id:uuid`, `sequence:int`, `origin_branch_id:uuid`, `destination_branch_id:uuid`, `trip_id:uuid`, `status:enum` |
| `parcels.shipment_state_history` | `shipment_id:uuid`, `previous_status:enum`, `next_status:enum`, `reason:text`, `source_event_id:uuid`, `occurred_at:timestamptz` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M16-W01 — Send and track parcel

1. Quote and screen contents
2. weigh each piece and collect payment or authorized credit
3. accept and label
4. store and scan handover
5. reserve trip cargo capacity
6. load and dispatch
7. receive at destination
8. notify
9. validate recipient and collect proof
10. close

**State model:** `REQUESTED>QUOTED>ACCEPTED>STORED>ASSIGNED>LOADED>IN_TRANSIT>RECEIVED>READY_FOR_COLLECTION>DELIVERED; EXCEPTION/RETURNED`

**Hard rules:** Each piece has one authoritative custodian; online request is not accepted until physical verification; tracking public view omits personal information; cash-on-delivery disabled by default.

**Events:** `shipment.accepted`, `parcel.custody.transferred`, `shipment.ready`, `shipment.delivered`

##### M16-W02 — Loss, damage, unclaimed and return

1. Quarantine affected piece
2. record evidence and notify customer
3. investigate chain of custody
4. approve claim or return according to policy
5. post compensation or reversal via finance
6. record disposition with dual control

**State model:** `OPEN>INVESTIGATING>APPROVED/REJECTED>RESOLVED`

**Hard rules:** Never mark missing piece delivered; prevent unauthorized disposal; retention and compensation policy requires operator approval.

**Events:** `parcel.exception.raised`, `parcel.claim.resolved`

#### Required reports

- Parcel volumes and revenue
- custody gaps
- delivery SLA
- aging unclaimed
- loss and damage claims
- weight versus vehicle capacity

#### Acceptance tests

- **M16-T01:** Two concurrent handovers cannot assign two custodians
- **M16-T02:** wrong recipient OTP denied
- **M16-T03:** public tracking hides contact and contents
- **M16-T04:** unaccepted quote cannot load
- **M16-T05:** duplicate delivery rejected

---

### M17 — Cargo and freight operations

**Module key:** `cargo` | **Lucide icon:** `truck`

Bulk freight, commercial consignments, waybills, piece/pallet dimensions, load plans, segment payload limits, weight distribution and handling, consolidation, partial delivery

**Eligible roles:** BRANCH_MANAGER, CARGO_MANAGER, DISPATCHER, FINANCE_MANAGER, PARCEL_OFFICER, WAREHOUSE_OFFICER

**Business dependencies:** M04, M05, M16, M19, M22

#### Pages, features, forms and actions

##### M17-P01 — Freight orders

- **Route:** `/erp/cargo/consignments` | **Type:** registry | **Icon:** `truck`
- **Query:** `GET /api/v1/cargo/consignments` | **Read permission:** `cargo.m17-p01.read`
- **Roles:** CARGO_MANAGER, PARCEL_OFFICER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** shipper (`shipper`, bounded_text_or_domain_specific_value), consignee (`consignee`, bounded_text_or_domain_specific_value), origin (`origin`, bounded_text_or_domain_specific_value), destination (`destination`, bounded_text_or_domain_specific_value), pieces (`pieces`, bounded_text_or_domain_specific_value), actual weight (`actual_weight`, decimal_or_integer_with_unit), volume (`volume`, decimal_or_integer_with_unit), commodity (`commodity`, bounded_text_or_domain_specific_value), handling (`handling`, bounded_text_or_domain_specific_value), quote (`quote`, authorized_reference_or_display), terms (`terms`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create | `POST /api/v1/cargo/consignments/commands/create` | CARGO_MANAGER, PARCEL_OFFICER | `cargo.m17-p01.create` | Per applicable risk/threshold |
| quote | `POST /api/v1/cargo/consignments/commands/quote` | CARGO_MANAGER, PARCEL_OFFICER | `cargo.m17-p01.quote` | Per applicable risk/threshold |
| accept | `POST /api/v1/cargo/consignments/commands/accept` | CARGO_MANAGER, PARCEL_OFFICER | `cargo.m17-p01.accept` | Per applicable risk/threshold |
| allocate | `POST /api/v1/cargo/consignments/commands/allocate` | CARGO_MANAGER, PARCEL_OFFICER | `cargo.m17-p01.allocate` | Per applicable risk/threshold |
| split with traceability | `POST /api/v1/cargo/consignments/commands/split-with-traceability` | CARGO_MANAGER, PARCEL_OFFICER | `cargo.m17-p01.split-with-traceability` | Per applicable risk/threshold |
| cancel | `POST /api/v1/cargo/consignments/commands/cancel` | CARGO_MANAGER, PARCEL_OFFICER | `cargo.m17-p01.cancel` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M17-P02 — Load planning

- **Route:** `/erp/cargo/load-plans` | **Type:** editor | **Icon:** `truck`
- **Query:** `GET /api/v1/cargo/load-plans` | **Read permission:** `cargo.m17-p02.read`
- **Roles:** CARGO_MANAGER, DISPATCHER, WAREHOUSE_OFFICER
- **Shell:** Shared editor contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** trip (`trip`, authorized_reference_or_display), vehicle (`vehicle`, authorized_reference_or_display), payload (`payload`, bounded_text_or_domain_specific_value), volume (`volume`, decimal_or_integer_with_unit), axle limits (`axle_limits`, money_or_quantity_by_context), passenger baggage allowance (`passenger_baggage_allowance`, bounded_text_or_domain_specific_value), segment (`segment`, bounded_text_or_domain_specific_value), consignment positions (`consignment_positions`, bounded_text_or_domain_specific_value), handler (`handler`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Reserve capacity | `POST /api/v1/cargo/load-plans/commands/reserve-capacity` | CARGO_MANAGER, DISPATCHER, WAREHOUSE_OFFICER | `cargo.m17-p02.reserve-capacity` | Per applicable risk/threshold |
| validate weight distribution | `POST /api/v1/cargo/load-plans/commands/validate-weight-distribution` | CARGO_MANAGER, DISPATCHER, WAREHOUSE_OFFICER | `cargo.m17-p02.validate-weight-distribution` | Per applicable risk/threshold |
| approve load | `POST /api/v1/cargo/load-plans/commands/approve-load` | CARGO_MANAGER, DISPATCHER | `cargo.m17-p02.approve-load` | Required |
| unload | `POST /api/v1/cargo/load-plans/commands/unload` | CARGO_MANAGER, DISPATCHER, WAREHOUSE_OFFICER | `cargo.m17-p02.unload` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M17-P03 — Waybill and freight manifest

- **Route:** `/erp/cargo/waybills` | **Type:** detail | **Icon:** `truck`
- **Query:** `GET /api/v1/cargo/waybills` | **Read permission:** `cargo.m17-p03.read`
- **Roles:** CARGO_MANAGER, WAREHOUSE_OFFICER, DISPATCHER
- **Shell:** Shared detail contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** consignment (`consignment`, bounded_text_or_domain_specific_value), trip (`trip`, authorized_reference_or_display), vehicle (`vehicle`, authorized_reference_or_display), shipper/consignee (`shipper_consignee`, bounded_text_or_domain_specific_value), quantity (`quantity`, decimal_or_integer_with_unit), seal (`seal`, bounded_text_or_domain_specific_value), condition (`condition`, domain_enum_or_reference), delivery terms (`delivery_terms`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Generate | `POST /api/v1/cargo/waybills/commands/generate` | CARGO_MANAGER, DISPATCHER, WAREHOUSE_OFFICER | `cargo.m17-p03.generate` | Per applicable risk/threshold |
| print | `GET /api/v1/cargo/waybills/queries/print` | CARGO_MANAGER, DISPATCHER, WAREHOUSE_OFFICER | `cargo.m17-p03.print` | Per applicable risk/threshold |
| scan load/unload | `POST /api/v1/cargo/waybills/commands/scan-load-unload` | CARGO_MANAGER, DISPATCHER, WAREHOUSE_OFFICER | `cargo.m17-p03.scan-load-unload` | Per applicable risk/threshold |
| acknowledge partial receipts | `POST /api/v1/cargo/waybills/commands/acknowledge-partial-receipts` | CARGO_MANAGER, DISPATCHER, WAREHOUSE_OFFICER | `cargo.m17-p03.acknowledge-partial-receipts` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M17-P04 — Freight exceptions

- **Route:** `/erp/cargo/exceptions` | **Type:** workbench | **Icon:** `truck`
- **Query:** `GET /api/v1/cargo/exceptions` | **Read permission:** `cargo.m17-p04.read`
- **Roles:** CARGO_MANAGER, BRANCH_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** consignment (`consignment`, bounded_text_or_domain_specific_value), shortage (`shortage`, bounded_text_or_domain_specific_value), damage (`damage`, bounded_text_or_domain_specific_value), overweight (`overweight`, decimal_or_integer_with_unit), failed delivery (`failed_delivery`, bounded_text_or_domain_specific_value), photos (`photos`, authorized_document_reference_or_display), decision (`decision`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Quarantine | `POST /api/v1/cargo/exceptions/commands/quarantine` | BRANCH_MANAGER, CARGO_MANAGER | `cargo.m17-p04.quarantine` | Per applicable risk/threshold |
| replan | `POST /api/v1/cargo/exceptions/commands/replan` | BRANCH_MANAGER, CARGO_MANAGER | `cargo.m17-p04.replan` | Per applicable risk/threshold |
| report | `POST /api/v1/cargo/exceptions/commands/report` | BRANCH_MANAGER, CARGO_MANAGER | `cargo.m17-p04.report` | Per applicable risk/threshold |
| authorize resolution | `POST /api/v1/cargo/exceptions/commands/authorize-resolution` | CARGO_MANAGER | `cargo.m17-p04.authorize-resolution` | Required |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `cargo.consignment` | `reference:text`, `shipper_id:uuid`, `consignee_id:uuid`, `origin_branch_id:uuid`, `destination_branch_id:uuid`, `commodity_code:text`, `total_weight_g:bigint`, `total_volume_cm3:bigint`, `status:enum` |
| `cargo.freight_piece` | `consignment_id:uuid`, `barcode:text`, `weight_g:bigint`, `volume_cm3:bigint`, `handling_code:text`, `status:enum` |
| `cargo.cargo_allocation` | `trip_id:uuid`, `source_type:enum`, `source_piece_id:uuid`, `segment:int4range`, `weight_g:bigint`, `volume_cm3:bigint`, `status:enum` |
| `cargo.load_plan` | `trip_id:uuid`, `vehicle_id:uuid`, `version:int`, `payload_g:bigint`, `volume_cm3:bigint`, `distribution:jsonb`, `approved_by:uuid`, `status:enum` |
| `cargo.waybill` | `reference:text`, `consignment_id:uuid`, `load_plan_id:uuid`, `document_id:uuid`, `status:enum` |
| `cargo.cargo_capacity_segment` | `trip_id:uuid`, `segment_no:int`, `max_weight_g:bigint`, `max_volume_cm3:bigint`, `allocated_weight_g:bigint`, `allocated_volume_cm3:bigint` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M17-W01 — Plan and ship freight

1. Screen and quote
2. verify measurement and payment/credit
3. reserve capacity on each occupied segment
4. plan positions and safety limits
5. scan into loading manifest
6. authorized release
7. receive and reconcile piece quantities
8. verify partial/full delivery
9. bill or reconcile

**State model:** `DRAFT>ACCEPTED>ALLOCATED>LOADED>IN_TRANSIT>PART_RECEIVED>RECEIVED>DELIVERED`

**Hard rules:** Hard block legal/vehicle limits and incompatible cargo; no automatic dangerous goods acceptance; never treat volumetric pricing as actual safety weight.

**Events:** `cargo.capacity.reserved`, `cargo.loaded`, `cargo.received`

#### Required reports

- Cargo utilization
- waybills
- freight revenue
- overweight attempts
- partial delivery
- cargo load discrepancies

#### Acceptance tests

- **M17-T01:** Concurrent cargo reservations cannot exceed per-segment capacity
- **M17-T02:** passenger baggage allowance reserved
- **M17-T03:** partial receipt leaves remaining pieces in transit
- **M17-T04:** overweight plan cannot dispatch

---

### M18 — Passenger luggage and lost property

**Module key:** `baggage` | **Lucide icon:** `luggage`

Ticket-linked luggage allowance, labels, excess fees, load/unload verification, lost property and claim recovery

**Eligible roles:** BRANCH_MANAGER, CASHIER, CONDUCTOR, CUSTOMER_SUPPORT, DISPATCHER, PARCEL_OFFICER

**Business dependencies:** M08, M10, M17

#### Pages, features, forms and actions

##### M18-P01 — Baggage check-in

- **Route:** `/erp/baggage/check-in` | **Type:** workbench | **Icon:** `luggage`
- **Query:** `GET /api/v1/baggage/check-in` | **Read permission:** `baggage.m18-p01.read`
- **Roles:** CONDUCTOR, PARCEL_OFFICER, CASHIER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** ticket (`ticket`, bounded_text_or_domain_specific_value), passenger (`passenger`, bounded_text_or_domain_specific_value), piece count (`piece_count`, decimal_or_integer_with_unit), weight (`weight`, decimal_or_integer_with_unit), dimensions (`dimensions`, bounded_text_or_domain_specific_value), tag (`tag`, bounded_text_or_domain_specific_value), allowance (`allowance`, bounded_text_or_domain_specific_value), excess charge (`excess_charge`, bounded_text_or_domain_specific_value), condition (`condition`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Weigh | `POST /api/v1/baggage/check-in/commands/weigh` | CASHIER, CONDUCTOR, PARCEL_OFFICER | `baggage.m18-p01.weigh` | Per applicable risk/threshold |
| tag | `POST /api/v1/baggage/check-in/commands/tag` | CASHIER, CONDUCTOR, PARCEL_OFFICER | `baggage.m18-p01.tag` | Per applicable risk/threshold |
| quote excess | `POST /api/v1/baggage/check-in/commands/quote-excess` | CASHIER, CONDUCTOR, PARCEL_OFFICER | `baggage.m18-p01.quote-excess` | Per applicable risk/threshold |
| collect fee | `POST /api/v1/baggage/check-in/commands/collect-fee` | CASHIER, CONDUCTOR, PARCEL_OFFICER | `baggage.m18-p01.collect-fee` | Per applicable risk/threshold |
| scan loaded | `POST /api/v1/baggage/check-in/commands/scan-loaded` | CASHIER, CONDUCTOR, PARCEL_OFFICER | `baggage.m18-p01.scan-loaded` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M18-P02 — Baggage manifest

- **Route:** `/erp/baggage/baggage-manifest` | **Type:** detail | **Icon:** `luggage`
- **Query:** `GET /api/v1/baggage/baggage-manifest` | **Read permission:** `baggage.m18-p02.read`
- **Roles:** CONDUCTOR, DISPATCHER
- **Shell:** Shared detail contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** trip (`trip`, authorized_reference_or_display), stop (`stop`, authorized_reference_or_display), tag (`tag`, bounded_text_or_domain_specific_value), ticket (`ticket`, bounded_text_or_domain_specific_value), seat (`seat`, bounded_text_or_domain_specific_value), weight (`weight`, decimal_or_integer_with_unit), load status (`load_status`, domain_enum_or_reference), owner verification (`owner_verification`, authorized_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Scan unload | `POST /api/v1/baggage/baggage-manifest/commands/scan-unload` | CONDUCTOR, DISPATCHER | `baggage.m18-p02.scan-unload` | Per applicable risk/threshold |
| match ticket | `POST /api/v1/baggage/baggage-manifest/commands/match-ticket` | CONDUCTOR, DISPATCHER | `baggage.m18-p02.match-ticket` | Per applicable risk/threshold |
| hand over | `POST /api/v1/baggage/baggage-manifest/commands/hand-over` | CONDUCTOR, DISPATCHER | `baggage.m18-p02.hand-over` | Per applicable risk/threshold |
| reconcile missing | `POST /api/v1/baggage/baggage-manifest/commands/reconcile-missing` | CONDUCTOR, DISPATCHER | `baggage.m18-p02.reconcile-missing` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M18-P03 — Lost property and claims

- **Route:** `/erp/baggage/lost-property` | **Type:** workbench | **Icon:** `luggage`
- **Query:** `GET /api/v1/baggage/lost-property` | **Read permission:** `baggage.m18-p03.read`
- **Roles:** CUSTOMER_SUPPORT, PARCEL_OFFICER, BRANCH_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** found item (`found_item`, authorized_reference_or_display), trip/location (`trip_location`, authorized_reference_or_display), tag (`tag`, bounded_text_or_domain_specific_value), description (`description`, bounded_text_or_domain_specific_value), photos (`photos`, authorized_document_reference_or_display), custodian (`custodian`, bounded_text_or_domain_specific_value), claimant proof (`claimant_proof`, authorized_document_reference_or_display), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Register found item | `POST /api/v1/baggage/lost-property/commands/register-found-item` | BRANCH_MANAGER, CUSTOMER_SUPPORT, PARCEL_OFFICER | `baggage.m18-p03.register-found-item` | Per applicable risk/threshold |
| match claim | `POST /api/v1/baggage/lost-property/commands/match-claim` | BRANCH_MANAGER, CUSTOMER_SUPPORT, PARCEL_OFFICER | `baggage.m18-p03.match-claim` | Per applicable risk/threshold |
| release with receipt | `POST /api/v1/baggage/lost-property/commands/release-with-receipt` | BRANCH_MANAGER, CUSTOMER_SUPPORT, PARCEL_OFFICER | `baggage.m18-p03.release-with-receipt` | Per applicable risk/threshold |
| escalate | `POST /api/v1/baggage/lost-property/commands/escalate` | BRANCH_MANAGER, CUSTOMER_SUPPORT, PARCEL_OFFICER | `baggage.m18-p03.escalate` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `baggage.baggage_piece` | `ticket_id:uuid`, `tag_no:text`, `weight_g:bigint`, `volume_cm3:bigint`, `condition:enum`, `excess_fee_minor:bigint`, `status:enum` |
| `baggage.baggage_event` | `piece_id:uuid`, `trip_stop_id:uuid`, `event_type:enum`, `operator_id:uuid`, `occurred_at:timestamptz` |
| `baggage.lost_property` | `trip_id:uuid`, `branch_id:uuid`, `tag_no:text`, `description:text`, `object_id:uuid`, `custodian_id:uuid`, `claimant_ref:uuid`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M18-W01 — Check in and release baggage

1. Validate issued ticket
2. weigh and compare allowance
3. charge excess via payment
4. label and reserve cargo capacity
5. scan loading
6. scan at alighting stop
7. match claimant proof
8. record handover or lost-property case

**State model:** `REGISTERED>TAGGED>LOADED>UNLOADED>CLAIMED; MISSING/DAMAGED`

**Hard rules:** Baggage capacity included in actual load; never release solely on public tag number; no unscreened hazardous luggage.

**Events:** `baggage.checked_in`, `baggage.loaded`, `baggage.claimed`

#### Required reports

- Baggage by trip
- excess fee revenue
- missing bags
- lost property aging
- weight variance

#### Acceptance tests

- **M18-T01:** Void ticket cannot check baggage
- **M18-T02:** excess fee not waived silently
- **M18-T03:** wrong stop unload flagged
- **M18-T04:** tag unique and duplicate release denied

---

### M19 — Warehousing and agency stock custody

**Module key:** `warehouses` | **Lucide icon:** `warehouse`

Parcel and freight custody locations, bins, receiving, staging, transfer, cross-dock, inventory count and quarantine; separated from owned spare-parts inventory

**Eligible roles:** AUDITOR, BRANCH_MANAGER, CARGO_MANAGER, PARCEL_OFFICER, WAREHOUSE_OFFICER

**Business dependencies:** M02, M16, M17

#### Pages, features, forms and actions

##### M19-P01 — Warehouse and bin registry

- **Route:** `/erp/warehouses/locations` | **Type:** registry | **Icon:** `warehouse`
- **Query:** `GET /api/v1/warehouses/locations` | **Read permission:** `warehouses.m19-p01.read`
- **Roles:** WAREHOUSE_OFFICER, BRANCH_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** branch (`branch`, authorized_reference_or_display), warehouse code (`warehouse_code`, authorized_reference_or_display), zone (`zone`, bounded_text_or_domain_specific_value), bin (`bin`, bounded_text_or_domain_specific_value), capacity (`capacity`, decimal_or_integer_with_unit), condition restrictions (`condition_restrictions`, domain_enum_or_reference), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create | `POST /api/v1/warehouses/locations/commands/create` | BRANCH_MANAGER, WAREHOUSE_OFFICER | `warehouses.m19-p01.create` | Per applicable risk/threshold |
| assign | `POST /api/v1/warehouses/locations/commands/assign` | BRANCH_MANAGER, WAREHOUSE_OFFICER | `warehouses.m19-p01.assign` | Per applicable risk/threshold |
| suspend | `POST /api/v1/warehouses/locations/commands/suspend` | BRANCH_MANAGER, WAREHOUSE_OFFICER | `warehouses.m19-p01.suspend` | Per applicable risk/threshold |
| move stock with scan | `POST /api/v1/warehouses/locations/commands/move-stock-with-scan` | BRANCH_MANAGER, WAREHOUSE_OFFICER | `warehouses.m19-p01.move-stock-with-scan` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M19-P02 — Inbound and putaway

- **Route:** `/erp/warehouses/receiving` | **Type:** workbench | **Icon:** `warehouse`
- **Query:** `GET /api/v1/warehouses/receiving` | **Read permission:** `warehouses.m19-p02.read`
- **Roles:** WAREHOUSE_OFFICER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** waybill (`waybill`, bounded_text_or_domain_specific_value), expected pieces (`expected_pieces`, bounded_text_or_domain_specific_value), barcode (`barcode`, bounded_text_or_domain_specific_value), condition (`condition`, domain_enum_or_reference), bin (`bin`, bounded_text_or_domain_specific_value), quantity (`quantity`, decimal_or_integer_with_unit), received time (`received_time`, date_or_time_or_range_by_context)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Scan receive | `POST /api/v1/warehouses/receiving/commands/scan-receive` | WAREHOUSE_OFFICER | `warehouses.m19-p02.scan-receive` | Per applicable risk/threshold |
| report discrepancy | `POST /api/v1/warehouses/receiving/commands/report-discrepancy` | WAREHOUSE_OFFICER | `warehouses.m19-p02.report-discrepancy` | Per applicable risk/threshold |
| put away | `POST /api/v1/warehouses/receiving/commands/put-away` | WAREHOUSE_OFFICER | `warehouses.m19-p02.put-away` | Per applicable risk/threshold |
| quarantine | `POST /api/v1/warehouses/receiving/commands/quarantine` | WAREHOUSE_OFFICER | `warehouses.m19-p02.quarantine` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M19-P03 — Internal transfer and staging

- **Route:** `/erp/warehouses/transfers` | **Type:** workbench | **Icon:** `warehouse`
- **Query:** `GET /api/v1/warehouses/transfers` | **Read permission:** `warehouses.m19-p03.read`
- **Roles:** WAREHOUSE_OFFICER, PARCEL_OFFICER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** piece (`piece`, bounded_text_or_domain_specific_value), source bin (`source_bin`, bounded_text_or_domain_specific_value), target bin (`target_bin`, bounded_text_or_domain_specific_value), target custodian (`target_custodian`, bounded_text_or_domain_specific_value), trip (`trip`, authorized_reference_or_display), seal (`seal`, bounded_text_or_domain_specific_value), dispatch batch (`dispatch_batch`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Pick | `POST /api/v1/warehouses/transfers/commands/pick` | PARCEL_OFFICER, WAREHOUSE_OFFICER | `warehouses.m19-p03.pick` | Per applicable risk/threshold |
| stage | `POST /api/v1/warehouses/transfers/commands/stage` | PARCEL_OFFICER, WAREHOUSE_OFFICER | `warehouses.m19-p03.stage` | Per applicable risk/threshold |
| transfer | `POST /api/v1/warehouses/transfers/commands/transfer` | PARCEL_OFFICER, WAREHOUSE_OFFICER | `warehouses.m19-p03.transfer` | Per applicable risk/threshold |
| acknowledge receiving | `POST /api/v1/warehouses/transfers/commands/acknowledge-receiving` | PARCEL_OFFICER, WAREHOUSE_OFFICER | `warehouses.m19-p03.acknowledge-receiving` | Per applicable risk/threshold |
| cancel before handover | `POST /api/v1/warehouses/transfers/commands/cancel-before-handover` | PARCEL_OFFICER, WAREHOUSE_OFFICER | `warehouses.m19-p03.cancel-before-handover` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M19-P04 — Inventory counts and discrepancies

- **Route:** `/erp/warehouses/counts` | **Type:** workbench | **Icon:** `warehouse`
- **Query:** `GET /api/v1/warehouses/counts` | **Read permission:** `warehouses.m19-p04.read`
- **Roles:** WAREHOUSE_OFFICER, BRANCH_MANAGER, AUDITOR
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** warehouse (`warehouse`, authorized_reference_or_display), bin (`bin`, bounded_text_or_domain_specific_value), blind count (`blind_count`, decimal_or_integer_with_unit), expected count (`expected_count`, decimal_or_integer_with_unit), variance (`variance`, money_or_quantity_by_context), reason (`reason`, bounded_text_or_domain_specific_value), approval (`approval`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Start count | `POST /api/v1/warehouses/counts/commands/start-count` | BRANCH_MANAGER, WAREHOUSE_OFFICER | `warehouses.m19-p04.start-count` | Per applicable risk/threshold |
| scan | `POST /api/v1/warehouses/counts/commands/scan` | BRANCH_MANAGER, WAREHOUSE_OFFICER | `warehouses.m19-p04.scan` | Per applicable risk/threshold |
| investigate | `POST /api/v1/warehouses/counts/commands/investigate` | BRANCH_MANAGER, WAREHOUSE_OFFICER | `warehouses.m19-p04.investigate` | Per applicable risk/threshold |
| approve correction | `POST /api/v1/warehouses/counts/commands/approve-correction` | BRANCH_MANAGER | `warehouses.m19-p04.approve-correction` | Required |
| close | `POST /api/v1/warehouses/counts/commands/close` | BRANCH_MANAGER, WAREHOUSE_OFFICER | `warehouses.m19-p04.close` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `warehouses.warehouse` | `branch_id:uuid`, `code:text`, `name:text`, `status:enum` |
| `warehouses.storage_bin` | `warehouse_id:uuid`, `code:text`, `zone:text`, `capacity_cm3:bigint`, `restriction_code:text`, `status:enum` |
| `warehouses.custody_location` | `piece_type:enum`, `piece_id:uuid`, `bin_id:uuid`, `custodian_id:uuid`, `updated_at:timestamptz`, `status:enum` |
| `warehouses.warehouse_transfer` | `piece_type:enum`, `piece_id:uuid`, `from_bin_id:uuid`, `to_bin_id:uuid`, `receiving_branch_id:uuid`, `status:enum` |
| `warehouses.custody_count` | `warehouse_id:uuid`, `opened_at:timestamptz`, `closed_at:timestamptz`, `approved_by:uuid`, `status:enum` |
| `warehouses.custody_count_line` | `count_id:uuid`, `piece_type:enum`, `piece_id:uuid`, `expected_bin_id:uuid`, `observed_bin_id:uuid`, `result:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M19-W01 — Receive, store and transfer

1. Scan against expected waybill
2. inspect condition
3. assign compliant bin
4. stage authorized piece
5. transfer custody with sender/receiver acknowledgement
6. reconcile physical counts
7. approved correction creates event

**State model:** `EXPECTED>RECEIVED>STORED>STAGED>TRANSFERRED; QUARANTINED`

**Hard rules:** No creation of owned-stock value for customer parcels; never overwrite custody history; receiving discrepancy requires resolution.

**Events:** `warehouse.piece.received`, `warehouse.transfer.acknowledged`

#### Required reports

- Warehouse occupancy
- inventory on hand by custodian
- staging backlog
- unclaimed and quarantined pieces
- count discrepancies

#### Acceptance tests

- **M19-T01:** Same piece cannot occupy two bins
- **M19-T02:** receiving unknown barcode quarantined
- **M19-T03:** count adjustment preserves evidence
- **M19-T04:** cross-branch custody visible only to authorized staff

---

### M20 — Pickup and last-mile delivery

**Module key:** `delivery` | **Lucide icon:** `map-pin`

Pickup and delivery jobs, zones, time windows, rider assignments, routes, proof of delivery, OTP, failed delivery, return and cash-on-delivery optional gated policy

**Eligible roles:** BRANCH_MANAGER, CARGO_MANAGER, CUSTOMER, CUSTOMER_SUPPORT, DELIVERY_AGENT, PARCEL_OFFICER

**Business dependencies:** M12, M16, M17, M19, M21, M33

#### Pages, features, forms and actions

##### M20-P01 — Pickup/delivery requests

- **Route:** `/erp/delivery/requests` | **Type:** registry | **Icon:** `map-pin`
- **Query:** `GET /api/v1/delivery/requests` | **Read permission:** `delivery.m20-p01.read`
- **Roles:** PARCEL_OFFICER, CUSTOMER, CARGO_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** shipment (`shipment`, authorized_reference_or_display), service address (`service_address`, bounded_text_or_domain_specific_value), zone (`zone`, bounded_text_or_domain_specific_value), window (`window`, bounded_text_or_domain_specific_value), contact (`contact`, bounded_text_or_domain_specific_value), fee (`fee`, money_or_quantity_by_context), instructions (`instructions`, bounded_text_or_domain_specific_value), verification (`verification`, bounded_text_or_domain_specific_value), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Request | `POST /api/v1/delivery/requests/commands/request` | CARGO_MANAGER, CUSTOMER, PARCEL_OFFICER | `delivery.m20-p01.request` | Per applicable risk/threshold |
| quote | `POST /api/v1/delivery/requests/commands/quote` | CARGO_MANAGER, CUSTOMER, PARCEL_OFFICER | `delivery.m20-p01.quote` | Per applicable risk/threshold |
| assign | `POST /api/v1/delivery/requests/commands/assign` | CARGO_MANAGER, PARCEL_OFFICER | `delivery.m20-p01.assign` | Per applicable risk/threshold |
| reschedule | `POST /api/v1/delivery/requests/commands/reschedule` | CARGO_MANAGER, CUSTOMER, PARCEL_OFFICER | `delivery.m20-p01.reschedule` | Per applicable risk/threshold |
| cancel | `POST /api/v1/delivery/requests/commands/cancel` | CARGO_MANAGER, CUSTOMER, PARCEL_OFFICER | `delivery.m20-p01.cancel` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M20-P02 — Delivery dispatch board

- **Route:** `/erp/delivery/dispatch` | **Type:** workbench | **Icon:** `map-pin`
- **Query:** `GET /api/v1/delivery/dispatch` | **Read permission:** `delivery.m20-p02.read`
- **Roles:** CARGO_MANAGER, PARCEL_OFFICER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** job (`job`, bounded_text_or_domain_specific_value), agent (`agent`, authorized_reference_or_display), vehicle (`vehicle`, authorized_reference_or_display), capacity (`capacity`, decimal_or_integer_with_unit), route sequence (`route_sequence`, decimal_or_integer_with_unit), ETA (`eta`, bounded_text_or_domain_specific_value), availability (`availability`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Assign | `POST /api/v1/delivery/dispatch/commands/assign` | CARGO_MANAGER, PARCEL_OFFICER | `delivery.m20-p02.assign` | Per applicable risk/threshold |
| optimize suggested sequence | `POST /api/v1/delivery/dispatch/commands/optimize-suggested-sequence` | CARGO_MANAGER, PARCEL_OFFICER | `delivery.m20-p02.optimize-suggested-sequence` | Per applicable risk/threshold |
| accept | `POST /api/v1/delivery/dispatch/commands/accept` | CARGO_MANAGER, PARCEL_OFFICER | `delivery.m20-p02.accept` | Per applicable risk/threshold |
| reassign | `POST /api/v1/delivery/dispatch/commands/reassign` | CARGO_MANAGER, PARCEL_OFFICER | `delivery.m20-p02.reassign` | Per applicable risk/threshold |
| monitor | `POST /api/v1/delivery/dispatch/commands/monitor` | CARGO_MANAGER, PARCEL_OFFICER | `delivery.m20-p02.monitor` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M20-P03 — Delivery agent jobs

- **Route:** `/erp/delivery/my-jobs` | **Type:** workbench | **Icon:** `map-pin`
- **Query:** `GET /api/v1/delivery/my-jobs` | **Read permission:** `delivery.m20-p03.read`
- **Roles:** DELIVERY_AGENT
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** assigned stops (`assigned_stops`, authorized_reference_or_display), address (`address`, bounded_text_or_domain_specific_value), masked contact (`masked_contact`, bounded_text_or_domain_specific_value), parcel scan (`parcel_scan`, bounded_text_or_domain_specific_value), OTP/proof (`otp_proof`, authorized_document_reference_or_display), condition (`condition`, domain_enum_or_reference), exception code (`exception_code`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Accept | `POST /api/v1/delivery/my-jobs/commands/accept` | DELIVERY_AGENT | `delivery.m20-p03.accept` | Per applicable risk/threshold |
| scan pickup | `POST /api/v1/delivery/my-jobs/commands/scan-pickup` | DELIVERY_AGENT | `delivery.m20-p03.scan-pickup` | Per applicable risk/threshold |
| mark arrival | `POST /api/v1/delivery/my-jobs/commands/mark-arrival` | DELIVERY_AGENT | `delivery.m20-p03.mark-arrival` | Per applicable risk/threshold |
| verify handover | `POST /api/v1/delivery/my-jobs/commands/verify-handover` | DELIVERY_AGENT | `delivery.m20-p03.verify-handover` | Per applicable risk/threshold |
| fail attempt | `POST /api/v1/delivery/my-jobs/commands/fail-attempt` | DELIVERY_AGENT | `delivery.m20-p03.fail-attempt` | Per applicable risk/threshold |
| return | `POST /api/v1/delivery/my-jobs/commands/return` | DELIVERY_AGENT | `delivery.m20-p03.return` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M20-P04 — Proof and failed delivery

- **Route:** `/erp/delivery/proofs` | **Type:** workbench | **Icon:** `map-pin`
- **Query:** `GET /api/v1/delivery/proofs` | **Read permission:** `delivery.m20-p04.read`
- **Roles:** CARGO_MANAGER, CUSTOMER_SUPPORT
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** job (`job`, bounded_text_or_domain_specific_value), attempt (`attempt`, bounded_text_or_domain_specific_value), time (`time`, date_or_time_or_range_by_context), verification result (`verification_result`, bounded_text_or_domain_specific_value), signature/photo (`signature_photo`, authorized_document_reference_or_display), reason (`reason`, bounded_text_or_domain_specific_value), next action (`next_action`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Verify proof | `POST /api/v1/delivery/proofs/commands/verify-proof` | CARGO_MANAGER, CUSTOMER_SUPPORT | `delivery.m20-p04.verify-proof` | Per applicable risk/threshold |
| retry | `POST /api/v1/delivery/proofs/commands/retry` | CARGO_MANAGER, CUSTOMER_SUPPORT | `delivery.m20-p04.retry` | Per applicable risk/threshold |
| authorize return | `POST /api/v1/delivery/proofs/commands/authorize-return` | CARGO_MANAGER | `delivery.m20-p04.authorize-return` | Required |
| close exception | `POST /api/v1/delivery/proofs/commands/close-exception` | CARGO_MANAGER, CUSTOMER_SUPPORT | `delivery.m20-p04.close-exception` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `delivery.delivery_job` | `shipment_id:uuid`, `job_type:enum`, `address_encrypted:bytea`, `zone_id:uuid`, `window_start:timestamptz`, `window_end:timestamptz`, `agent_id:uuid`, `status:enum` |
| `delivery.delivery_zone` | `code:text`, `geometry:geometry`, `tariff_id:uuid`, `status:enum` |
| `delivery.delivery_attempt` | `job_id:uuid`, `attempt_no:int`, `occurred_at:timestamptz`, `outcome:enum`, `reason_code:text`, `location:geography` |
| `delivery.delivery_proof` | `job_id:uuid`, `proof_type:enum`, `verification_hash:text`, `object_id:uuid`, `recorded_at:timestamptz`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M20-W01 — Fulfil delivery

1. Quote service and verify address
2. reserve job and assign eligible agent
3. scan physical custody
4. visit within window
5. verify recipient via OTP or approved identity proof
6. record immutable proof and custody transfer
7. reconcile or retry/return

**State model:** `REQUESTED>ASSIGNED>PICKED_UP>OUT_FOR_DELIVERY>DELIVERED; ATTEMPT_FAILED>RETRY/RETURNED`

**Hard rules:** OTP hashed, short-lived, limited attempts; never reveal address publicly; if offline proof cannot verify, hold release unless approved alternate procedure.

**Events:** `delivery.assigned`, `delivery.completed`, `delivery.attempt.failed`

#### Required reports

- On-time delivery
- first-attempt success
- agent workload
- failed attempts
- returns
- delivery revenue

#### Acceptance tests

- **M20-T01:** Agent only sees assigned active jobs
- **M20-T02:** invalid/expired OTP fails
- **M20-T03:** duplicate proof not double delivery
- **M20-T04:** failed job remains in custody

---

### M21 — GPS, telematics and journey monitoring

**Module key:** `tracking` | **Lucide icon:** `satellite`

Device registration, live map, trip linkage, geofences, speed and route deviation alerts, historical tracks, stale telemetry, ETA and opt-in passenger tracking

**Eligible roles:** DISPATCHER, DRIVER, FLEET_MANAGER, HQ_ADMIN, OPERATIONS_MANAGER, SAFETY_OFFICER

**Business dependencies:** M04, M05, M45

#### Pages, features, forms and actions

##### M21-P01 — Fleet live map

- **Route:** `/erp/tracking/live-map` | **Type:** map | **Icon:** `satellite`
- **Query:** `GET /api/v1/tracking/live-map` | **Read permission:** `tracking.m21-p01.read`
- **Roles:** DISPATCHER, OPERATIONS_MANAGER, FLEET_MANAGER, SAFETY_OFFICER
- **Shell:** Shared map contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** vehicle (`vehicle`, authorized_reference_or_display), trip (`trip`, authorized_reference_or_display), location (`location`, geospatial_or_location), last fix (`last_fix`, bounded_text_or_domain_specific_value), speed (`speed`, decimal_or_integer_with_unit), heading (`heading`, bounded_text_or_domain_specific_value), accuracy (`accuracy`, decimal_or_integer_with_unit), telemetry status (`telemetry_status`, domain_enum_or_reference), branch (`branch`, authorized_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Filter | `GET /api/v1/tracking/live-map/queries/filter` | DISPATCHER, FLEET_MANAGER, OPERATIONS_MANAGER, SAFETY_OFFICER | `tracking.m21-p01.filter` | Per applicable risk/threshold |
| inspect track | `GET /api/v1/tracking/live-map/queries/inspect-track` | DISPATCHER, FLEET_MANAGER, OPERATIONS_MANAGER, SAFETY_OFFICER | `tracking.m21-p01.inspect-track` | Per applicable risk/threshold |
| acknowledge alert | `POST /api/v1/tracking/live-map/commands/acknowledge-alert` | DISPATCHER, FLEET_MANAGER, OPERATIONS_MANAGER, SAFETY_OFFICER | `tracking.m21-p01.acknowledge-alert` | Per applicable risk/threshold |
| view stale indicator | `GET /api/v1/tracking/live-map/queries/view-stale-indicator` | DISPATCHER, FLEET_MANAGER, OPERATIONS_MANAGER, SAFETY_OFFICER | `tracking.m21-p01.view-stale-indicator` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M21-P02 — GPS device register

- **Route:** `/erp/tracking/devices` | **Type:** registry | **Icon:** `satellite`
- **Query:** `GET /api/v1/tracking/devices` | **Read permission:** `tracking.m21-p02.read`
- **Roles:** FLEET_MANAGER, HQ_ADMIN
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** device ID (`device_id`, authorized_reference_or_display), vehicle (`vehicle`, authorized_reference_or_display), protocol (`protocol`, bounded_text_or_domain_specific_value), credential reference (`credential_reference`, authorized_reference_or_display), installed date (`installed_date`, date_or_time_or_range_by_context), last heartbeat (`last_heartbeat`, bounded_text_or_domain_specific_value), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Enroll | `POST /api/v1/tracking/devices/commands/enroll` | FLEET_MANAGER, HQ_ADMIN | `tracking.m21-p02.enroll` | Per applicable risk/threshold |
| rotate credential | `POST /api/v1/tracking/devices/commands/rotate-credential` | FLEET_MANAGER, HQ_ADMIN | `tracking.m21-p02.rotate-credential` | Per applicable risk/threshold |
| assign | `POST /api/v1/tracking/devices/commands/assign` | FLEET_MANAGER, HQ_ADMIN | `tracking.m21-p02.assign` | Per applicable risk/threshold |
| disable | `POST /api/v1/tracking/devices/commands/disable` | FLEET_MANAGER, HQ_ADMIN | `tracking.m21-p02.disable` | Per applicable risk/threshold |
| test | `POST /api/v1/tracking/devices/commands/test` | FLEET_MANAGER, HQ_ADMIN | `tracking.m21-p02.test` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M21-P03 — Geofences and alert rules

- **Route:** `/erp/tracking/geofences` | **Type:** editor | **Icon:** `satellite`
- **Query:** `GET /api/v1/tracking/geofences` | **Read permission:** `tracking.m21-p03.read`
- **Roles:** FLEET_MANAGER, SAFETY_OFFICER
- **Shell:** Shared editor contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** zone polygon (`zone_polygon`, geospatial_or_location), route corridor (`route_corridor`, authorized_reference_or_display), alert type (`alert_type`, domain_enum_or_reference), threshold (`threshold`, bounded_text_or_domain_specific_value), duration (`duration`, bounded_text_or_domain_specific_value), severity (`severity`, domain_enum_or_reference), recipient (`recipient`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Draw | `POST /api/v1/tracking/geofences/commands/draw` | FLEET_MANAGER, SAFETY_OFFICER | `tracking.m21-p03.draw` | Per applicable risk/threshold |
| validate | `POST /api/v1/tracking/geofences/commands/validate` | FLEET_MANAGER, SAFETY_OFFICER | `tracking.m21-p03.validate` | Per applicable risk/threshold |
| approve | `POST /api/v1/tracking/geofences/commands/approve` | FLEET_MANAGER, SAFETY_OFFICER | `tracking.m21-p03.approve` | Required |
| activate | `POST /api/v1/tracking/geofences/commands/activate` | FLEET_MANAGER, SAFETY_OFFICER | `tracking.m21-p03.activate` | Per applicable risk/threshold |
| simulate | `POST /api/v1/tracking/geofences/commands/simulate` | FLEET_MANAGER, SAFETY_OFFICER | `tracking.m21-p03.simulate` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M21-P04 — Journey playback and alerts

- **Route:** `/erp/tracking/history` | **Type:** workbench | **Icon:** `satellite`
- **Query:** `GET /api/v1/tracking/history` | **Read permission:** `tracking.m21-p04.read`
- **Roles:** DISPATCHER, SAFETY_OFFICER, FLEET_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** vehicle (`vehicle`, authorized_reference_or_display), trip (`trip`, authorized_reference_or_display), time range (`time_range`, date_or_time_or_range_by_context), position (`position`, bounded_text_or_domain_specific_value), source (`source`, bounded_text_or_domain_specific_value), alert status (`alert_status`, domain_enum_or_reference), acknowledgement (`acknowledgement`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Replay scoped track | `GET /api/v1/tracking/history/queries/replay-scoped-track` | DISPATCHER, FLEET_MANAGER, SAFETY_OFFICER | `tracking.m21-p04.replay-scoped-track` | Per applicable risk/threshold |
| investigate | `POST /api/v1/tracking/history/commands/investigate` | DISPATCHER, FLEET_MANAGER, SAFETY_OFFICER | `tracking.m21-p04.investigate` | Per applicable risk/threshold |
| resolve | `POST /api/v1/tracking/history/commands/resolve` | DISPATCHER, FLEET_MANAGER, SAFETY_OFFICER | `tracking.m21-p04.resolve` | Per applicable risk/threshold |
| export authorized summary | `GET /api/v1/tracking/history/queries/export-authorized-summary` | DISPATCHER, FLEET_MANAGER, SAFETY_OFFICER | `tracking.m21-p04.export-authorized-summary` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `tracking.gps_device` | `external_device_id:text`, `vehicle_id:uuid`, `provider:text`, `credential_ref:text`, `status:enum` |
| `tracking.telemetry_position` | `device_id:uuid`, `vehicle_id:uuid`, `trip_id:uuid`, `observed_at:timestamptz`, `received_at:timestamptz`, `location:geography`, `speed_kph:numeric`, `accuracy_m:numeric`, `source_event_id:text` |
| `tracking.geofence` | `code:text`, `geometry:geometry`, `rule:jsonb`, `status:enum` |
| `tracking.telematics_alert` | `vehicle_id:uuid`, `trip_id:uuid`, `rule_id:uuid`, `severity:enum`, `occurred_at:timestamptz`, `ack_by:uuid`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M21-W01 — Process telemetry

1. Authenticate adapter/device
2. normalize timestamp/coordinates and deduplicate
3. persist partitioned track
4. compute trip/geofence context
5. evaluate sustained threshold
6. notify dispatcher
7. acknowledge and resolve with reason

**State model:** `RECEIVED>VALIDATED>STORED; alert OPEN>ACKNOWLEDGED>RESOLVED`

**Hard rules:** Flag stale/out-of-order data; no driver discipline solely by unverified GPS; customer location is coarse and restricted to entitled journey; no off-duty tracking.

**Events:** `telemetry.position.received`, `telematics.alert.raised`

#### Required reports

- Vehicle trace
- device uptime
- route deviations
- speed alerts
- ETA accuracy
- stale feed
- distance summaries

#### Acceptance tests

- **M21-T01:** Duplicate and out-of-order positions handled
- **M21-T02:** stale fix not shown as live
- **M21-T03:** unauthorized trip cannot be tracked
- **M21-T04:** invalid coordinates rejected

---

### M22 — Dispatch, departure control and terminal operations

**Module key:** `dispatch` | **Lucide icon:** `clipboard-check`

Gate/bay scheduling, pre-departure checklist, roadworthiness, crew eligibility, passenger/cargo counts, dispatch authorization, release evidence, stop reconciliation

**Eligible roles:** BRANCH_MANAGER, CONDUCTOR, DISPATCHER, FLEET_MANAGER, SAFETY_OFFICER

**Business dependencies:** M04, M05, M10, M11, M17, M23, M25, M39, M40

#### Pages, features, forms and actions

##### M22-P01 — Dispatch board

- **Route:** `/erp/dispatch/dispatch-board` | **Type:** workbench | **Icon:** `clipboard-check`
- **Query:** `GET /api/v1/dispatch/dispatch-board` | **Read permission:** `dispatch.m22-p01.read`
- **Roles:** DISPATCHER, BRANCH_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** departure (`departure`, bounded_text_or_domain_specific_value), vehicle (`vehicle`, authorized_reference_or_display), driver (`driver`, authorized_reference_or_display), bay (`bay`, bounded_text_or_domain_specific_value), boarding count (`boarding_count`, decimal_or_integer_with_unit), cargo load (`cargo_load`, bounded_text_or_domain_specific_value), checklist status (`checklist_status`, domain_enum_or_reference), blocked reason (`blocked_reason`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Assign bay | `POST /api/v1/dispatch/dispatch-board/commands/assign-bay` | BRANCH_MANAGER, DISPATCHER | `dispatch.m22-p01.assign-bay` | Per applicable risk/threshold |
| run readiness | `POST /api/v1/dispatch/dispatch-board/commands/run-readiness` | BRANCH_MANAGER, DISPATCHER | `dispatch.m22-p01.run-readiness` | Per applicable risk/threshold |
| open boarding | `POST /api/v1/dispatch/dispatch-board/commands/open-boarding` | BRANCH_MANAGER, DISPATCHER | `dispatch.m22-p01.open-boarding` | Per applicable risk/threshold |
| request release | `POST /api/v1/dispatch/dispatch-board/commands/request-release` | BRANCH_MANAGER, DISPATCHER | `dispatch.m22-p01.request-release` | Per applicable risk/threshold |
| delay | `POST /api/v1/dispatch/dispatch-board/commands/delay` | BRANCH_MANAGER, DISPATCHER | `dispatch.m22-p01.delay` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M22-P02 — Pre-departure checklist

- **Route:** `/erp/dispatch/checklists` | **Type:** form | **Icon:** `clipboard-check`
- **Query:** `GET /api/v1/dispatch/checklists` | **Read permission:** `dispatch.m22-p02.read`
- **Roles:** DISPATCHER, CONDUCTOR, SAFETY_OFFICER
- **Shell:** Shared form contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** trip (`trip`, authorized_reference_or_display), inspection template (`inspection_template`, bounded_text_or_domain_specific_value), odometer (`odometer`, decimal_or_integer_with_unit), brakes/tyres/required safety items (`brakes_tyres_required_safety_items`, authorized_reference_or_display), documents (`documents`, authorized_document_reference_or_display), crew rest (`crew_rest`, bounded_text_or_domain_specific_value), manifest count (`manifest_count`, decimal_or_integer_with_unit), cargo approval (`cargo_approval`, bounded_text_or_domain_specific_value), signatures (`signatures`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Inspect | `POST /api/v1/dispatch/checklists/commands/inspect` | CONDUCTOR, DISPATCHER, SAFETY_OFFICER | `dispatch.m22-p02.inspect` | Per applicable risk/threshold |
| attach evidence | `POST /api/v1/dispatch/checklists/commands/attach-evidence` | CONDUCTOR, DISPATCHER, SAFETY_OFFICER | `dispatch.m22-p02.attach-evidence` | Per applicable risk/threshold |
| fail item | `POST /api/v1/dispatch/checklists/commands/fail-item` | CONDUCTOR, DISPATCHER, SAFETY_OFFICER | `dispatch.m22-p02.fail-item` | Per applicable risk/threshold |
| recheck | `POST /api/v1/dispatch/checklists/commands/recheck` | CONDUCTOR, DISPATCHER, SAFETY_OFFICER | `dispatch.m22-p02.recheck` | Per applicable risk/threshold |
| sign | `POST /api/v1/dispatch/checklists/commands/sign` | CONDUCTOR, DISPATCHER, SAFETY_OFFICER | `dispatch.m22-p02.sign` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M22-P03 — Release and exceptions

- **Route:** `/erp/dispatch/releases` | **Type:** workbench | **Icon:** `clipboard-check`
- **Query:** `GET /api/v1/dispatch/releases` | **Read permission:** `dispatch.m22-p03.read`
- **Roles:** DISPATCHER, SAFETY_OFFICER, BRANCH_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** trip (`trip`, authorized_reference_or_display), readiness findings (`readiness_findings`, bounded_text_or_domain_specific_value), policy version (`policy_version`, authorized_reference_or_display), release approver (`release_approver`, authorized_reference_or_display), reason (`reason`, bounded_text_or_domain_specific_value), release timestamp (`release_timestamp`, date_or_time_or_range_by_context)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Approve safe release | `POST /api/v1/dispatch/releases/commands/approve-safe-release` | BRANCH_MANAGER, DISPATCHER, SAFETY_OFFICER | `dispatch.m22-p03.approve-safe-release` | Required |
| reject | `POST /api/v1/dispatch/releases/commands/reject` | BRANCH_MANAGER, DISPATCHER, SAFETY_OFFICER | `dispatch.m22-p03.reject` | Per applicable risk/threshold |
| remedy | `POST /api/v1/dispatch/releases/commands/remedy` | BRANCH_MANAGER, DISPATCHER, SAFETY_OFFICER | `dispatch.m22-p03.remedy` | Per applicable risk/threshold |
| revoke before departure | `POST /api/v1/dispatch/releases/commands/revoke-before-departure` | BRANCH_MANAGER, DISPATCHER, SAFETY_OFFICER | `dispatch.m22-p03.revoke-before-departure` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `dispatch.bay_assignment` | `trip_id:uuid`, `gate_id:uuid`, `planned_range:tstzrange`, `status:enum` |
| `dispatch.dispatch_checklist` | `trip_id:uuid`, `template_version:text`, `checked_at:timestamptz`, `checked_by:uuid`, `results:jsonb`, `status:enum` |
| `dispatch.dispatch_release` | `trip_id:uuid`, `checklist_id:uuid`, `manifest_id:uuid`, `load_plan_id:uuid`, `approved_by:uuid`, `released_at:timestamptz`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M22-W01 — Authorize departure

1. Assign bay and eligible vehicle/crew
2. perform checklist
3. verify manifest and physical count, load plan and required docs
4. reject all hard blockers
5. authorized independent release
6. record actual departure
7. revoke if conditions change before departure

**State model:** `PENDING>CHECKING>BLOCKED/READY>RELEASED>DEPARTED; REVOKED`

**Hard rules:** No override of capacity, expired mandatory documents, critical defect or unqualified crew; emergency deviations require safety procedure not UI bypass.

**Events:** `dispatch.blocked`, `dispatch.released`, `trip.departed`

#### Required reports

- Departure readiness
- blocked releases
- bay utilization
- checklist failures
- release audit

#### Acceptance tests

- **M22-T01:** Expired licence/insurance or critical defect blocks release
- **M22-T02:** changed vehicle invalidates checklist
- **M22-T03:** two overlapping bay assignments rejected
- **M22-T04:** release cannot be replayed for another trip

---

### M23 — Drivers and crew management

**Module key:** `drivers` | **Lucide icon:** `id-card`

Driver/crew profiles, licence categories and expiry, qualifications, assignments, duty/rest records, medical fitness metadata only if required, performance and training

**Eligible roles:** CONDUCTOR, DISPATCHER, DRIVER, HR_MANAGER, OPERATIONS_MANAGER, SAFETY_OFFICER

**Business dependencies:** M04, M05, M29, M39

#### Pages, features, forms and actions

##### M23-P01 — Driver and crew registry

- **Route:** `/erp/drivers/crew` | **Type:** registry | **Icon:** `id-card`
- **Query:** `GET /api/v1/drivers/crew` | **Read permission:** `drivers.m23-p01.read`
- **Roles:** HR_MANAGER, SAFETY_OFFICER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** employee (`employee`, authorized_reference_or_display), role (`role`, authorized_reference_or_display), licence category (`licence_category`, domain_enum_or_reference), verified expiry (`verified_expiry`, date_or_time_or_range_by_context), qualification (`qualification`, bounded_text_or_domain_specific_value), home branch (`home_branch`, authorized_reference_or_display), availability (`availability`, bounded_text_or_domain_specific_value), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Register qualification | `POST /api/v1/drivers/crew/commands/register-qualification` | HR_MANAGER, SAFETY_OFFICER | `drivers.m23-p01.register-qualification` | Per applicable risk/threshold |
| verify | `POST /api/v1/drivers/crew/commands/verify` | HR_MANAGER, SAFETY_OFFICER | `drivers.m23-p01.verify` | Per applicable risk/threshold |
| suspend | `POST /api/v1/drivers/crew/commands/suspend` | HR_MANAGER, SAFETY_OFFICER | `drivers.m23-p01.suspend` | Per applicable risk/threshold |
| renew | `POST /api/v1/drivers/crew/commands/renew` | HR_MANAGER, SAFETY_OFFICER | `drivers.m23-p01.renew` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M23-P02 — Crew roster and assignments

- **Route:** `/erp/drivers/roster` | **Type:** calendar | **Icon:** `id-card`
- **Query:** `GET /api/v1/drivers/roster` | **Read permission:** `drivers.m23-p02.read`
- **Roles:** DISPATCHER, OPERATIONS_MANAGER
- **Shell:** Shared calendar contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** employee (`employee`, authorized_reference_or_display), trip (`trip`, authorized_reference_or_display), assignment role (`assignment_role`, authorized_reference_or_display), start/end (`start_end`, date_or_time_or_range_by_context), duty hours (`duty_hours`, decimal_or_integer_with_unit), rest availability (`rest_availability`, bounded_text_or_domain_specific_value), conflict (`conflict`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Assign | `POST /api/v1/drivers/roster/commands/assign` | DISPATCHER, OPERATIONS_MANAGER | `drivers.m23-p02.assign` | Per applicable risk/threshold |
| swap | `POST /api/v1/drivers/roster/commands/swap` | DISPATCHER, OPERATIONS_MANAGER | `drivers.m23-p02.swap` | Per applicable risk/threshold |
| approve | `POST /api/v1/drivers/roster/commands/approve` | OPERATIONS_MANAGER | `drivers.m23-p02.approve` | Required |
| release | `POST /api/v1/drivers/roster/commands/release` | DISPATCHER, OPERATIONS_MANAGER | `drivers.m23-p02.release` | Per applicable risk/threshold |
| block | `POST /api/v1/drivers/roster/commands/block` | DISPATCHER, OPERATIONS_MANAGER | `drivers.m23-p02.block` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M23-P03 — Crew self-service

- **Route:** `/erp/drivers/my-trips` | **Type:** workbench | **Icon:** `id-card`
- **Query:** `GET /api/v1/drivers/my-trips` | **Read permission:** `drivers.m23-p03.read`
- **Roles:** DRIVER, CONDUCTOR
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** assigned trips (`assigned_trips`, authorized_reference_or_display), departure (`departure`, bounded_text_or_domain_specific_value), vehicle (`vehicle`, authorized_reference_or_display), checklist (`checklist`, bounded_text_or_domain_specific_value), manifest access (`manifest_access`, bounded_text_or_domain_specific_value), duty start/end (`duty_start_end`, date_or_time_or_range_by_context), incident (`incident`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Acknowledge assignment | `POST /api/v1/drivers/my-trips/commands/acknowledge-assignment` | CONDUCTOR, DRIVER | `drivers.m23-p03.acknowledge-assignment` | Per applicable risk/threshold |
| inspect | `GET /api/v1/drivers/my-trips/queries/inspect` | CONDUCTOR, DRIVER | `drivers.m23-p03.inspect` | Per applicable risk/threshold |
| record duty | `POST /api/v1/drivers/my-trips/commands/record-duty` | CONDUCTOR, DRIVER | `drivers.m23-p03.record-duty` | Per applicable risk/threshold |
| report issue | `POST /api/v1/drivers/my-trips/commands/report-issue` | CONDUCTOR, DRIVER | `drivers.m23-p03.report-issue` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M23-P04 — Qualification and rest compliance

- **Route:** `/erp/drivers/qualifications` | **Type:** workbench | **Icon:** `id-card`
- **Query:** `GET /api/v1/drivers/qualifications` | **Read permission:** `drivers.m23-p04.read`
- **Roles:** HR_MANAGER, SAFETY_OFFICER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** licence/qualification (`licence_qualification`, bounded_text_or_domain_specific_value), expiry (`expiry`, date_or_time_or_range_by_context), verification (`verification`, bounded_text_or_domain_specific_value), rest rule (`rest_rule`, bounded_text_or_domain_specific_value), duty record (`duty_record`, bounded_text_or_domain_specific_value), restriction (`restriction`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Verify | `POST /api/v1/drivers/qualifications/commands/verify` | HR_MANAGER, SAFETY_OFFICER | `drivers.m23-p04.verify` | Per applicable risk/threshold |
| schedule training | `POST /api/v1/drivers/qualifications/commands/schedule-training` | HR_MANAGER, SAFETY_OFFICER | `drivers.m23-p04.schedule-training` | Per applicable risk/threshold |
| review rest violation | `POST /api/v1/drivers/qualifications/commands/review-rest-violation` | HR_MANAGER, SAFETY_OFFICER | `drivers.m23-p04.review-rest-violation` | Per applicable risk/threshold |
| suspend eligibility | `POST /api/v1/drivers/qualifications/commands/suspend-eligibility` | HR_MANAGER, SAFETY_OFFICER | `drivers.m23-p04.suspend-eligibility` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `drivers.crew_profile` | `employee_id:uuid`, `crew_type:enum`, `home_branch_id:uuid`, `status:enum` |
| `drivers.crew_qualification` | `employee_id:uuid`, `qualification_type:enum`, `category:text`, `issuer:text`, `expires_on:date`, `verified_at:timestamptz`, `object_id:uuid`, `status:enum` |
| `drivers.duty_record` | `employee_id:uuid`, `trip_id:uuid`, `duty_range:tstzrange`, `source:enum`, `status:enum` |
| `drivers.crew_restriction` | `employee_id:uuid`, `reason_code:text`, `valid_from:timestamptz`, `valid_to:timestamptz`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M23-W01 — Assign driver and crew

1. Verify employee status and qualification
2. evaluate approved duty/rest policy and overlap
3. reserve assignment
4. crew acknowledges
5. record actual duty
6. review anomalies
7. release assignment

**State model:** `AVAILABLE>ASSIGNED>ON_DUTY>RESTING>AVAILABLE; SUSPENDED`

**Hard rules:** Fail closed on mandatory missing rule or expired licence; do not disclose medical details; no unsafe assignment override.

**Events:** `crew.assigned`, `crew.duty.completed`, `crew.eligibility.blocked`

#### Required reports

- Crew roster
- licence expiry
- duty/rest compliance
- trip performance
- training due

#### Acceptance tests

- **M23-T01:** Overlapping duty assignments rejected
- **M23-T02:** expired licence blocks dispatch
- **M23-T03:** rest rule missing fails release
- **M23-T04:** driver cannot see another driver HR dossier

---

### M24 — Fuel, consumption and fuel cards

**Module key:** `fuel` | **Lucide icon:** `fuel`

Fuel requests, vehicle allocation, station and tank stock, authorized fuel cards/vouchers, odometer, receipt, fuel purchase, consumption reconciliation and anomaly review

**Eligible roles:** CASHIER, DRIVER, FINANCE_MANAGER, FLEET_MANAGER, FUEL_OFFICER

**Business dependencies:** M04, M05, M27, M28, M32, M33

#### Pages, features, forms and actions

##### M24-P01 — Fuel requests and authorizations

- **Route:** `/erp/fuel/requests` | **Type:** workbench | **Icon:** `fuel`
- **Query:** `GET /api/v1/fuel/requests` | **Read permission:** `fuel.m24-p01.read`
- **Roles:** DRIVER, FUEL_OFFICER, FLEET_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** vehicle (`vehicle`, authorized_reference_or_display), trip (`trip`, authorized_reference_or_display), odometer (`odometer`, decimal_or_integer_with_unit), requested litres (`requested_litres`, decimal_or_integer_with_unit), estimated route consumption (`estimated_route_consumption`, authorized_reference_or_display), station/fuel card (`station_fuel_card`, authorized_reference_or_display), approval (`approval`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Request | `POST /api/v1/fuel/requests/commands/request` | DRIVER, FLEET_MANAGER, FUEL_OFFICER | `fuel.m24-p01.request` | Per applicable risk/threshold |
| approve quantity/limit | `POST /api/v1/fuel/requests/commands/approve-quantity-limit` | FLEET_MANAGER, FUEL_OFFICER | `fuel.m24-p01.approve-quantity-limit` | Required |
| issue voucher | `POST /api/v1/fuel/requests/commands/issue-voucher` | FUEL_OFFICER | `fuel.m24-p01.issue-voucher` | Per applicable risk/threshold |
| expire | `POST /api/v1/fuel/requests/commands/expire` | DRIVER, FLEET_MANAGER, FUEL_OFFICER | `fuel.m24-p01.expire` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M24-P02 — Fuel transactions

- **Route:** `/erp/fuel/transactions` | **Type:** registry | **Icon:** `fuel`
- **Query:** `GET /api/v1/fuel/transactions` | **Read permission:** `fuel.m24-p02.read`
- **Roles:** FUEL_OFFICER, FINANCE_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** vehicle (`vehicle`, authorized_reference_or_display), driver (`driver`, authorized_reference_or_display), trip (`trip`, authorized_reference_or_display), station (`station`, bounded_text_or_domain_specific_value), tank (`tank`, bounded_text_or_domain_specific_value), litres (`litres`, decimal_or_integer_with_unit), unit price (`unit_price`, money_or_quantity_by_context), amount (`amount`, money_or_quantity_by_context), odometer (`odometer`, decimal_or_integer_with_unit), receipt (`receipt`, authorized_document_reference_or_display), method (`method`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Record | `POST /api/v1/fuel/transactions/commands/record` | FINANCE_MANAGER, FUEL_OFFICER | `fuel.m24-p02.record` | Per applicable risk/threshold |
| verify receipt | `POST /api/v1/fuel/transactions/commands/verify-receipt` | FINANCE_MANAGER, FUEL_OFFICER | `fuel.m24-p02.verify-receipt` | Per applicable risk/threshold |
| import station statement | `POST /api/v1/fuel/transactions/commands/import-station-statement` | FINANCE_MANAGER, FUEL_OFFICER | `fuel.m24-p02.import-station-statement` | Per applicable risk/threshold |
| match authorization | `POST /api/v1/fuel/transactions/commands/match-authorization` | FINANCE_MANAGER, FUEL_OFFICER | `fuel.m24-p02.match-authorization` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M24-P03 — Tank and fuel card control

- **Route:** `/erp/fuel/tanks-cards` | **Type:** registry | **Icon:** `fuel`
- **Query:** `GET /api/v1/fuel/tanks-cards` | **Read permission:** `fuel.m24-p03.read`
- **Roles:** FUEL_OFFICER, FLEET_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** tank capacity (`tank_capacity`, decimal_or_integer_with_unit), current stock (`current_stock`, bounded_text_or_domain_specific_value), card serial (`card_serial`, authorized_reference_or_display), vehicle/driver assignment (`vehicle_driver_assignment`, authorized_reference_or_display), spend cap (`spend_cap`, bounded_text_or_domain_specific_value), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Register | `POST /api/v1/fuel/tanks-cards/commands/register` | FLEET_MANAGER, FUEL_OFFICER | `fuel.m24-p03.register` | Per applicable risk/threshold |
| assign | `POST /api/v1/fuel/tanks-cards/commands/assign` | FLEET_MANAGER, FUEL_OFFICER | `fuel.m24-p03.assign` | Per applicable risk/threshold |
| suspend | `POST /api/v1/fuel/tanks-cards/commands/suspend` | FLEET_MANAGER, FUEL_OFFICER | `fuel.m24-p03.suspend` | Per applicable risk/threshold |
| record dip | `POST /api/v1/fuel/tanks-cards/commands/record-dip` | FLEET_MANAGER, FUEL_OFFICER | `fuel.m24-p03.record-dip` | Per applicable risk/threshold |
| reconcile | `POST /api/v1/fuel/tanks-cards/commands/reconcile` | FLEET_MANAGER, FUEL_OFFICER | `fuel.m24-p03.reconcile` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M24-P04 — Fuel reconciliation and exceptions

- **Route:** `/erp/fuel/reconciliation` | **Type:** workbench | **Icon:** `fuel`
- **Query:** `GET /api/v1/fuel/reconciliation` | **Read permission:** `fuel.m24-p04.read`
- **Roles:** FLEET_MANAGER, FINANCE_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** vehicle (`vehicle`, authorized_reference_or_display), period (`period`, date_or_time_or_range_by_context), opening/closing (`opening_closing`, bounded_text_or_domain_specific_value), litres issued (`litres_issued`, decimal_or_integer_with_unit), km (`km`, bounded_text_or_domain_specific_value), expected efficiency (`expected_efficiency`, bounded_text_or_domain_specific_value), variance (`variance`, money_or_quantity_by_context), reason (`reason`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Investigate | `POST /api/v1/fuel/reconciliation/commands/investigate` | FINANCE_MANAGER, FLEET_MANAGER | `fuel.m24-p04.investigate` | Per applicable risk/threshold |
| approve correction | `POST /api/v1/fuel/reconciliation/commands/approve-correction` | FINANCE_MANAGER, FLEET_MANAGER | `fuel.m24-p04.approve-correction` | Required |
| close | `POST /api/v1/fuel/reconciliation/commands/close` | FINANCE_MANAGER, FLEET_MANAGER | `fuel.m24-p04.close` | Per applicable risk/threshold |
| escalate | `POST /api/v1/fuel/reconciliation/commands/escalate` | FINANCE_MANAGER, FLEET_MANAGER | `fuel.m24-p04.escalate` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `fuel.fuel_authorization` | `vehicle_id:uuid`, `trip_id:uuid`, `driver_id:uuid`, `litres_ml:bigint`, `limit_minor:bigint`, `approved_by:uuid`, `expires_at:timestamptz`, `status:enum` |
| `fuel.fuel_transaction` | `vehicle_id:uuid`, `trip_id:uuid`, `authorization_id:uuid`, `volume_ml:bigint`, `unit_price:numeric`, `total_minor:bigint`, `odometer_km:bigint`, `receipt_id:uuid`, `status:enum` |
| `fuel.fuel_tank` | `branch_id:uuid`, `code:text`, `capacity_ml:bigint`, `status:enum` |
| `fuel.fuel_card` | `serial_hash:text`, `vehicle_id:uuid`, `employee_id:uuid`, `provider_ref:text`, `limit_minor:bigint`, `status:enum` |
| `fuel.fuel_reconciliation` | `vehicle_id:uuid`, `period_start:date`, `period_end:date`, `distance_km:bigint`, `volume_ml:bigint`, `variance:numeric`, `status:enum` |
| `fuel.tank_movement` | `tank_id:uuid`, `source_type:enum`, `source_id:uuid`, `volume_delta_ml:bigint`, `measured_at:timestamptz`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M24-W01 — Authorize and reconcile fuel

1. Driver submits vehicle/trip request
2. compare route and policy limits
3. approver authorizes
4. station or tank issues fuel and receipt
5. verify actual volume, price and odometer
6. post expense/inventory movement
7. investigate variance
8. close

**State model:** `REQUESTED>APPROVED>ISSUED>VERIFIED>RECONCILED; EXPIRED/REJECTED`

**Hard rules:** Fuel card is provider credential/reference, never store raw financial PAN; tank cannot issue negative stock; dual approval for abnormal variance.

**Events:** `fuel.authorized`, `fuel.issued`, `fuel.reconciled`

#### Required reports

- Fuel cost/km
- litres per vehicle/route
- station statements
- voucher use
- tank stock
- anomaly register

#### Acceptance tests

- **M24-T01:** Authorization replay rejected
- **M24-T02:** issue above limit rejected
- **M24-T03:** odometer rollback flagged
- **M24-T04:** fuel statement import deduplicated
- **M24-T05:** stock issue posts once

---

### M25 — Fleet maintenance and preventive service

**Module key:** `maintenance` | **Lucide icon:** `wrench`

Preventive schedules by date/km/hours, fault reports, severity, maintenance blocks, job cards, inspections, service history, warranty and release

**Eligible roles:** DISPATCHER, DRIVER, FLEET_MANAGER, MECHANIC, SAFETY_OFFICER

**Business dependencies:** M05, M23, M26, M27, M39

#### Pages, features, forms and actions

##### M25-P01 — Maintenance dashboard

- **Route:** `/erp/maintenance/maintenance-board` | **Type:** workbench | **Icon:** `wrench`
- **Query:** `GET /api/v1/maintenance/maintenance-board` | **Read permission:** `maintenance.m25-p01.read`
- **Roles:** FLEET_MANAGER, MECHANIC
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** vehicle (`vehicle`, authorized_reference_or_display), service due date/km (`service_due_date_km`, date_or_time_or_range_by_context), critical defects (`critical_defects`, bounded_text_or_domain_specific_value), open work orders (`open_work_orders`, bounded_text_or_domain_specific_value), availability (`availability`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Schedule | `POST /api/v1/maintenance/maintenance-board/commands/schedule` | FLEET_MANAGER, MECHANIC | `maintenance.m25-p01.schedule` | Per applicable risk/threshold |
| create work order | `POST /api/v1/maintenance/maintenance-board/commands/create-work-order` | FLEET_MANAGER, MECHANIC | `maintenance.m25-p01.create-work-order` | Per applicable risk/threshold |
| block | `POST /api/v1/maintenance/maintenance-board/commands/block` | FLEET_MANAGER, MECHANIC | `maintenance.m25-p01.block` | Per applicable risk/threshold |
| assign workshop | `POST /api/v1/maintenance/maintenance-board/commands/assign-workshop` | FLEET_MANAGER, MECHANIC | `maintenance.m25-p01.assign-workshop` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M25-P02 — Maintenance plans

- **Route:** `/erp/maintenance/plans` | **Type:** editor | **Icon:** `wrench`
- **Query:** `GET /api/v1/maintenance/plans` | **Read permission:** `maintenance.m25-p02.read`
- **Roles:** FLEET_MANAGER, SAFETY_OFFICER
- **Shell:** Shared editor contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** vehicle type (`vehicle_type`, domain_enum_or_reference), task (`task`, bounded_text_or_domain_specific_value), interval days/km/hours (`interval_days_km_hours`, decimal_or_integer_with_unit), warning threshold (`warning_threshold`, bounded_text_or_domain_specific_value), required evidence (`required_evidence`, authorized_document_reference_or_display), criticality (`criticality`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Draft | `POST /api/v1/maintenance/plans/commands/draft` | FLEET_MANAGER, SAFETY_OFFICER | `maintenance.m25-p02.draft` | Per applicable risk/threshold |
| approve | `POST /api/v1/maintenance/plans/commands/approve` | FLEET_MANAGER, SAFETY_OFFICER | `maintenance.m25-p02.approve` | Required |
| activate | `POST /api/v1/maintenance/plans/commands/activate` | FLEET_MANAGER, SAFETY_OFFICER | `maintenance.m25-p02.activate` | Per applicable risk/threshold |
| regenerate next due | `POST /api/v1/maintenance/plans/commands/regenerate-next-due` | FLEET_MANAGER, SAFETY_OFFICER | `maintenance.m25-p02.regenerate-next-due` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M25-P03 — Fault and breakdown reports

- **Route:** `/erp/maintenance/faults` | **Type:** workbench | **Icon:** `wrench`
- **Query:** `GET /api/v1/maintenance/faults` | **Read permission:** `maintenance.m25-p03.read`
- **Roles:** DRIVER, MECHANIC, FLEET_MANAGER, SAFETY_OFFICER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** vehicle (`vehicle`, authorized_reference_or_display), trip (`trip`, authorized_reference_or_display), reported by (`reported_by`, bounded_text_or_domain_specific_value), symptom (`symptom`, bounded_text_or_domain_specific_value), severity (`severity`, domain_enum_or_reference), photos (`photos`, authorized_document_reference_or_display), location (`location`, geospatial_or_location), operational impact (`operational_impact`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Report | `POST /api/v1/maintenance/faults/commands/report` | DRIVER, FLEET_MANAGER, MECHANIC, SAFETY_OFFICER | `maintenance.m25-p03.report` | Per applicable risk/threshold |
| triage | `POST /api/v1/maintenance/faults/commands/triage` | DRIVER, FLEET_MANAGER, MECHANIC, SAFETY_OFFICER | `maintenance.m25-p03.triage` | Per applicable risk/threshold |
| immobilize | `POST /api/v1/maintenance/faults/commands/immobilize` | DRIVER, FLEET_MANAGER, MECHANIC, SAFETY_OFFICER | `maintenance.m25-p03.immobilize` | Per applicable risk/threshold |
| create work order | `POST /api/v1/maintenance/faults/commands/create-work-order` | DRIVER, FLEET_MANAGER, MECHANIC, SAFETY_OFFICER | `maintenance.m25-p03.create-work-order` | Per applicable risk/threshold |
| close after repair | `POST /api/v1/maintenance/faults/commands/close-after-repair` | DRIVER, FLEET_MANAGER, MECHANIC, SAFETY_OFFICER | `maintenance.m25-p03.close-after-repair` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M25-P04 — Maintenance verification and release

- **Route:** `/erp/maintenance/release` | **Type:** detail | **Icon:** `wrench`
- **Query:** `GET /api/v1/maintenance/release` | **Read permission:** `maintenance.m25-p04.read`
- **Roles:** FLEET_MANAGER, SAFETY_OFFICER
- **Shell:** Shared detail contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** work order (`work_order`, bounded_text_or_domain_specific_value), completed tasks (`completed_tasks`, bounded_text_or_domain_specific_value), parts (`parts`, bounded_text_or_domain_specific_value), inspection results (`inspection_results`, bounded_text_or_domain_specific_value), road test (`road_test`, bounded_text_or_domain_specific_value), verifier (`verifier`, bounded_text_or_domain_specific_value), release state (`release_state`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Inspect | `POST /api/v1/maintenance/release/commands/inspect` | FLEET_MANAGER, SAFETY_OFFICER | `maintenance.m25-p04.inspect` | Per applicable risk/threshold |
| reject | `POST /api/v1/maintenance/release/commands/reject` | FLEET_MANAGER, SAFETY_OFFICER | `maintenance.m25-p04.reject` | Per applicable risk/threshold |
| approve return to service | `POST /api/v1/maintenance/release/commands/approve-return-to-service` | FLEET_MANAGER, SAFETY_OFFICER | `maintenance.m25-p04.approve-return-to-service` | Required |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `maintenance.maintenance_plan` | `vehicle_type:enum`, `task_code:text`, `interval_days:int`, `interval_km:bigint`, `interval_hours:int`, `criticality:enum`, `status:enum` |
| `maintenance.maintenance_due` | `vehicle_id:uuid`, `plan_id:uuid`, `due_date:date`, `due_odometer_km:bigint`, `status:enum` |
| `maintenance.vehicle_fault` | `vehicle_id:uuid`, `trip_id:uuid`, `reported_by:uuid`, `severity:enum`, `description:text`, `object_id:uuid`, `status:enum` |
| `maintenance.maintenance_release` | `vehicle_id:uuid`, `work_order_id:uuid`, `inspected_by:uuid`, `results:jsonb`, `released_at:timestamptz`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M25-W01 — Preventive and corrective maintenance

1. Detect due service/fault
2. classify severity and block unsafe vehicle
3. create work order
4. perform tasks and record parts/labour
5. independently inspect
6. release only after critical faults resolved
7. calculate next due

**State model:** `DUE/REPORTED>TRIAGED>IN_SERVICE>VERIFYING>RELEASED; REWORK`

**Hard rules:** A critical defect cannot be overridden by dispatch; recurring due items generated idempotently; actual service dates retained.

**Events:** `maintenance.due`, `vehicle.fault.critical`, `maintenance.released`

#### Required reports

- Due services
- downtime
- repair cost
- MTBF/MTTR
- repeat faults
- maintenance compliance

#### Acceptance tests

- **M25-T01:** Critical fault instantly blocks release
- **M25-T02:** unverified work order cannot return vehicle
- **M25-T03:** repeat scheduler does not duplicate due item
- **M25-T04:** next service recalculated from verified reading

---

### M26 — Workshop and repair work orders

**Module key:** `workshop` | **Lucide icon:** `hammer`

Workshop jobs, mechanics, tasks, estimates, parts issues and returns, external repairs, labour, approvals, quality checks and warranty

**Eligible roles:** FINANCE_MANAGER, FLEET_MANAGER, MECHANIC, PROCUREMENT_OFFICER, WORKSHOP_MANAGER

**Business dependencies:** M25, M27, M28, M32

#### Pages, features, forms and actions

##### M26-P01 — Workshop job board

- **Route:** `/erp/workshop/work-orders` | **Type:** workbench | **Icon:** `hammer`
- **Query:** `GET /api/v1/workshop/work-orders` | **Read permission:** `workshop.m26-p01.read`
- **Roles:** WORKSHOP_MANAGER, MECHANIC, FLEET_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** vehicle (`vehicle`, authorized_reference_or_display), fault (`fault`, bounded_text_or_domain_specific_value), work type (`work_type`, domain_enum_or_reference), priority (`priority`, domain_enum_or_reference), assigned mechanic (`assigned_mechanic`, bounded_text_or_domain_specific_value), estimate (`estimate`, bounded_text_or_domain_specific_value), planned completion (`planned_completion`, bounded_text_or_domain_specific_value), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create | `POST /api/v1/workshop/work-orders/commands/create` | FLEET_MANAGER, MECHANIC, WORKSHOP_MANAGER | `workshop.m26-p01.create` | Per applicable risk/threshold |
| diagnose | `POST /api/v1/workshop/work-orders/commands/diagnose` | FLEET_MANAGER, MECHANIC, WORKSHOP_MANAGER | `workshop.m26-p01.diagnose` | Per applicable risk/threshold |
| estimate | `POST /api/v1/workshop/work-orders/commands/estimate` | FLEET_MANAGER, MECHANIC, WORKSHOP_MANAGER | `workshop.m26-p01.estimate` | Per applicable risk/threshold |
| approve | `POST /api/v1/workshop/work-orders/commands/approve` | FLEET_MANAGER, WORKSHOP_MANAGER | `workshop.m26-p01.approve` | Required |
| assign | `POST /api/v1/workshop/work-orders/commands/assign` | FLEET_MANAGER, MECHANIC, WORKSHOP_MANAGER | `workshop.m26-p01.assign` | Per applicable risk/threshold |
| start | `POST /api/v1/workshop/work-orders/commands/start` | FLEET_MANAGER, MECHANIC, WORKSHOP_MANAGER | `workshop.m26-p01.start` | Per applicable risk/threshold |
| complete | `POST /api/v1/workshop/work-orders/commands/complete` | FLEET_MANAGER, MECHANIC, WORKSHOP_MANAGER | `workshop.m26-p01.complete` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M26-P02 — Job card

- **Route:** `/erp/workshop/work-orders/:id` | **Type:** detail | **Icon:** `hammer`
- **Query:** `GET /api/v1/workshop/work-orders/{id}` | **Read permission:** `workshop.m26-p02.read`
- **Roles:** MECHANIC, WORKSHOP_MANAGER
- **Shell:** Shared detail contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** tasks (`tasks`, bounded_text_or_domain_specific_value), labour hours (`labour_hours`, decimal_or_integer_with_unit), parts needed/used (`parts_needed_used`, bounded_text_or_domain_specific_value), measurements (`measurements`, bounded_text_or_domain_specific_value), photos (`photos`, authorized_document_reference_or_display), external supplier (`external_supplier`, authorized_reference_or_display), actual cost (`actual_cost`, money_or_quantity_by_context)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Record work | `POST /api/v1/workshop/work-orders/{id}/commands/record-work` | MECHANIC, WORKSHOP_MANAGER | `workshop.m26-p02.record-work` | Per applicable risk/threshold |
| request parts | `POST /api/v1/workshop/work-orders/{id}/commands/request-parts` | MECHANIC, WORKSHOP_MANAGER | `workshop.m26-p02.request-parts` | Per applicable risk/threshold |
| issue/return | `POST /api/v1/workshop/work-orders/{id}/commands/issue-return` | MECHANIC, WORKSHOP_MANAGER | `workshop.m26-p02.issue-return` | Per applicable risk/threshold |
| record labour | `POST /api/v1/workshop/work-orders/{id}/commands/record-labour` | MECHANIC, WORKSHOP_MANAGER | `workshop.m26-p02.record-labour` | Per applicable risk/threshold |
| submit inspection | `POST /api/v1/workshop/work-orders/{id}/commands/submit-inspection` | MECHANIC, WORKSHOP_MANAGER | `workshop.m26-p02.submit-inspection` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M26-P03 — External repair and warranties

- **Route:** `/erp/workshop/external-repairs` | **Type:** registry | **Icon:** `hammer`
- **Query:** `GET /api/v1/workshop/external-repairs` | **Read permission:** `workshop.m26-p03.read`
- **Roles:** WORKSHOP_MANAGER, PROCUREMENT_OFFICER, FINANCE_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** vehicle (`vehicle`, authorized_reference_or_display), work order (`work_order`, bounded_text_or_domain_specific_value), supplier (`supplier`, authorized_reference_or_display), quote (`quote`, authorized_reference_or_display), PO (`po`, bounded_text_or_domain_specific_value), warranty reference (`warranty_reference`, authorized_reference_or_display), invoice (`invoice`, bounded_text_or_domain_specific_value), acceptance (`acceptance`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Request quote | `POST /api/v1/workshop/external-repairs/commands/request-quote` | FINANCE_MANAGER, PROCUREMENT_OFFICER, WORKSHOP_MANAGER | `workshop.m26-p03.request-quote` | Per applicable risk/threshold |
| approve procurement | `POST /api/v1/workshop/external-repairs/commands/approve-procurement` | WORKSHOP_MANAGER | `workshop.m26-p03.approve-procurement` | Required |
| receive service | `POST /api/v1/workshop/external-repairs/commands/receive-service` | FINANCE_MANAGER, PROCUREMENT_OFFICER, WORKSHOP_MANAGER | `workshop.m26-p03.receive-service` | Per applicable risk/threshold |
| submit invoice | `POST /api/v1/workshop/external-repairs/commands/submit-invoice` | FINANCE_MANAGER, PROCUREMENT_OFFICER, WORKSHOP_MANAGER | `workshop.m26-p03.submit-invoice` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `workshop.work_order` | `vehicle_id:uuid`, `fault_id:uuid`, `work_type:enum`, `priority:enum`, `assigned_to:uuid`, `estimate_minor:bigint`, `status:enum` |
| `workshop.work_order_task` | `work_order_id:uuid`, `task_code:text`, `description:text`, `required:bool`, `completed_at:timestamptz`, `result:enum` |
| `workshop.work_order_labor` | `work_order_id:uuid`, `employee_id:uuid`, `minutes:int`, `rate_minor:bigint`, `status:enum` |
| `workshop.work_order_part` | `work_order_id:uuid`, `stock_movement_id:uuid`, `item_id:uuid`, `quantity:numeric`, `status:enum` |
| `workshop.external_repair` | `work_order_id:uuid`, `supplier_id:uuid`, `purchase_order_id:uuid`, `warranty_ref:text`, `accepted_at:timestamptz`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M26-W01 — Execute work order

1. Diagnose and estimate
2. obtain threshold approval
3. allocate mechanic and parts
4. perform tasks
5. record actual labour/parts and return unused stock
6. submit for independent verification
7. post costs and close

**State model:** `DRAFT>APPROVED>IN_PROGRESS>AWAITING_PARTS/VERIFYING>COMPLETED>CLOSED`

**Hard rules:** Mechanic cannot independently release own safety-critical repair; no stock issue without item and location; completion not same as safety release.

**Events:** `workorder.approved`, `workorder.completed`, `workorder.cost.posted`

#### Required reports

- Open work orders
- technician workload
- parts consumption
- repair turnaround
- external repairs
- estimate variance

#### Acceptance tests

- **M26-T01:** Unapproved estimate above threshold cannot start
- **M26-T02:** unused parts returned via movement
- **M26-T03:** missing required task blocks completion
- **M26-T04:** actual costs trace to stock and labour

---

### M27 — Spare parts, tyres and consumables inventory

**Module key:** `inventory` | **Lucide icon:** `boxes`

Owned stock by branch/store/bin, SKU, units, lot/serial, tyre lifecycle, receiving/issue/return/transfer, cycle counts, valuation and reorder

**Eligible roles:** AUDITOR, FINANCE_MANAGER, FUEL_OFFICER, PROCUREMENT_OFFICER, STOCK_OFFICER, WORKSHOP_MANAGER

**Business dependencies:** M02, M28, M32

#### Pages, features, forms and actions

##### M27-P01 — Item and tyre catalogue

- **Route:** `/erp/inventory/items` | **Type:** registry | **Icon:** `boxes`
- **Query:** `GET /api/v1/inventory/items` | **Read permission:** `inventory.m27-p01.read`
- **Roles:** STOCK_OFFICER, FINANCE_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** SKU (`sku`, bounded_text_or_domain_specific_value), name (`name`, bounded_text_or_domain_specific_value), category (`category`, domain_enum_or_reference), UOM (`uom`, bounded_text_or_domain_specific_value), conversion (`conversion`, bounded_text_or_domain_specific_value), serial/lot tracking (`serial_lot_tracking`, bounded_text_or_domain_specific_value), reorder point (`reorder_point`, bounded_text_or_domain_specific_value), valuation method (`valuation_method`, domain_enum_or_reference), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create | `POST /api/v1/inventory/items/commands/create` | FINANCE_MANAGER, STOCK_OFFICER | `inventory.m27-p01.create` | Per applicable risk/threshold |
| set approved unit conversion | `POST /api/v1/inventory/items/commands/set-approved-unit-conversion` | FINANCE_MANAGER | `inventory.m27-p01.set-approved-unit-conversion` | Required |
| activate | `POST /api/v1/inventory/items/commands/activate` | FINANCE_MANAGER, STOCK_OFFICER | `inventory.m27-p01.activate` | Per applicable risk/threshold |
| retire | `POST /api/v1/inventory/items/commands/retire` | FINANCE_MANAGER, STOCK_OFFICER | `inventory.m27-p01.retire` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M27-P02 — Stock balance and movement

- **Route:** `/erp/inventory/stock` | **Type:** workbench | **Icon:** `boxes`
- **Query:** `GET /api/v1/inventory/stock` | **Read permission:** `inventory.m27-p02.read`
- **Roles:** STOCK_OFFICER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** item (`item`, authorized_reference_or_display), store (`store`, bounded_text_or_domain_specific_value), bin (`bin`, bounded_text_or_domain_specific_value), lot (`lot`, bounded_text_or_domain_specific_value), serial (`serial`, bounded_text_or_domain_specific_value), quantity (`quantity`, decimal_or_integer_with_unit), unit cost (`unit_cost`, money_or_quantity_by_context), source (`source`, bounded_text_or_domain_specific_value), reason (`reason`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Receive | `POST /api/v1/inventory/stock/commands/receive` | STOCK_OFFICER | `inventory.m27-p02.receive` | Per applicable risk/threshold |
| issue | `POST /api/v1/inventory/stock/commands/issue` | STOCK_OFFICER | `inventory.m27-p02.issue` | Per applicable risk/threshold |
| return | `POST /api/v1/inventory/stock/commands/return` | STOCK_OFFICER | `inventory.m27-p02.return` | Per applicable risk/threshold |
| reserve | `POST /api/v1/inventory/stock/commands/reserve` | STOCK_OFFICER | `inventory.m27-p02.reserve` | Per applicable risk/threshold |
| transfer | `POST /api/v1/inventory/stock/commands/transfer` | STOCK_OFFICER | `inventory.m27-p02.transfer` | Per applicable risk/threshold |
| view ledger | `GET /api/v1/inventory/stock/queries/view-ledger` | STOCK_OFFICER | `inventory.m27-p02.view-ledger` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M27-P03 — Tyre lifecycle

- **Route:** `/erp/inventory/tyres` | **Type:** registry | **Icon:** `boxes`
- **Query:** `GET /api/v1/inventory/tyres` | **Read permission:** `inventory.m27-p03.read`
- **Roles:** STOCK_OFFICER, WORKSHOP_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** serial (`serial`, bounded_text_or_domain_specific_value), brand (`brand`, bounded_text_or_domain_specific_value), size (`size`, decimal_or_integer_with_unit), vehicle (`vehicle`, authorized_reference_or_display), wheel position (`wheel_position`, bounded_text_or_domain_specific_value), installation odometer (`installation_odometer`, decimal_or_integer_with_unit), tread depth (`tread_depth`, bounded_text_or_domain_specific_value), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Receive | `POST /api/v1/inventory/tyres/commands/receive` | STOCK_OFFICER, WORKSHOP_MANAGER | `inventory.m27-p03.receive` | Per applicable risk/threshold |
| fit | `POST /api/v1/inventory/tyres/commands/fit` | STOCK_OFFICER, WORKSHOP_MANAGER | `inventory.m27-p03.fit` | Per applicable risk/threshold |
| rotate | `POST /api/v1/inventory/tyres/commands/rotate` | STOCK_OFFICER, WORKSHOP_MANAGER | `inventory.m27-p03.rotate` | Per applicable risk/threshold |
| remove | `POST /api/v1/inventory/tyres/commands/remove` | STOCK_OFFICER, WORKSHOP_MANAGER | `inventory.m27-p03.remove` | Per applicable risk/threshold |
| inspect | `GET /api/v1/inventory/tyres/queries/inspect` | STOCK_OFFICER, WORKSHOP_MANAGER | `inventory.m27-p03.inspect` | Per applicable risk/threshold |
| scrap with approval | `POST /api/v1/inventory/tyres/commands/scrap-with-approval` | STOCK_OFFICER, WORKSHOP_MANAGER | `inventory.m27-p03.scrap-with-approval` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M27-P04 — Cycle count and adjustment

- **Route:** `/erp/inventory/counts` | **Type:** workbench | **Icon:** `boxes`
- **Query:** `GET /api/v1/inventory/counts` | **Read permission:** `inventory.m27-p04.read`
- **Roles:** STOCK_OFFICER, FINANCE_MANAGER, AUDITOR
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** store (`store`, bounded_text_or_domain_specific_value), item (`item`, authorized_reference_or_display), blind count (`blind_count`, decimal_or_integer_with_unit), expected (`expected`, bounded_text_or_domain_specific_value), variance (`variance`, money_or_quantity_by_context), valuation (`valuation`, bounded_text_or_domain_specific_value), reason (`reason`, bounded_text_or_domain_specific_value), approval (`approval`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Count | `POST /api/v1/inventory/counts/commands/count` | FINANCE_MANAGER, STOCK_OFFICER | `inventory.m27-p04.count` | Per applicable risk/threshold |
| recount | `POST /api/v1/inventory/counts/commands/recount` | FINANCE_MANAGER, STOCK_OFFICER | `inventory.m27-p04.recount` | Per applicable risk/threshold |
| approve adjustment | `POST /api/v1/inventory/counts/commands/approve-adjustment` | FINANCE_MANAGER | `inventory.m27-p04.approve-adjustment` | Required |
| post | `POST /api/v1/inventory/counts/commands/post` | FINANCE_MANAGER, STOCK_OFFICER | `inventory.m27-p04.post` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `inventory.stock_item` | `sku:text`, `name:text`, `category:text`, `uom:text`, `tracking_mode:enum`, `reorder_level:numeric`, `valuation_method:enum`, `status:enum` |
| `inventory.stock_balance` | `item_id:uuid`, `store_id:uuid`, `lot_key:text`, `quantity:numeric`, `reserved:numeric`, `average_cost:numeric` |
| `inventory.stock_movement` | `item_id:uuid`, `store_id:uuid`, `lot_key:text`, `movement_type:enum`, `quantity:numeric`, `unit_cost:numeric`, `source_type:enum`, `source_id:uuid`, `status:enum` |
| `inventory.tyre_asset` | `serial:text`, `item_id:uuid`, `vehicle_id:uuid`, `wheel_position:text`, `installed_odometer_km:bigint`, `tread_mm:numeric`, `status:enum` |
| `inventory.stock_count` | `store_id:uuid`, `opened_at:timestamptz`, `approved_by:uuid`, `status:enum` |
| `inventory.stock_count_line` | `count_id:uuid`, `item_id:uuid`, `lot_key:text`, `expected_qty:numeric`, `counted_qty:numeric`, `variance_qty:numeric`, `status:enum` |
| `inventory.stock_store` | `branch_id:uuid`, `code:text`, `name:text`, `status:enum` |
| `inventory.stock_transfer` | `from_store_id:uuid`, `to_store_id:uuid`, `requested_by:uuid`, `received_by:uuid`, `status:enum` |
| `inventory.stock_transfer_line` | `transfer_id:uuid`, `item_id:uuid`, `lot_key:text`, `quantity:numeric`, `unit_cost:numeric` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M27-W01 — Receive and issue stock

1. Approve item/UOM and valuation
2. receive against PO/approved source
3. post immutable receipt movement
4. reserve for work order
5. issue atomically from available stock
6. return unused item or transfer with receiving acknowledgement
7. approved count adjustment and valuation reconciliation

**State model:** `Movement DRAFT>POSTED>REVERSED; transfer REQUESTED>IN_TRANSIT>RECEIVED`

**Hard rules:** No negative available stock; lock item/location balance; chosen weighted average cost default subject to accountant review; no arbitrary manual balance edits.

**Events:** `stock.received`, `stock.issued`, `stock.adjusted`

#### Required reports

- Stock on hand and value
- low stock
- movement ledger
- tyre lifecycle
- slow movers
- count variances

#### Acceptance tests

- **M27-T01:** Concurrent issue cannot make negative stock
- **M27-T02:** serial cannot fit two vehicles
- **M27-T03:** duplicate goods receipt posts once
- **M27-T04:** valuation reconciles GL

---

### M28 — Procurement and supplier management

**Module key:** `procurement` | **Lucide icon:** `shopping-cart`

Supplier onboarding, requisitions, RFQ, comparative quotes, PO, receipt/service acceptance, invoice three-way match, returns and approval limits

**Eligible roles:** BRANCH_MANAGER, FINANCE_MANAGER, HQ_EXEC, PROCUREMENT_OFFICER, STOCK_OFFICER

**Business dependencies:** M02, M27, M32, M36

#### Pages, features, forms and actions

##### M28-P01 — Supplier register

- **Route:** `/erp/procurement/suppliers` | **Type:** registry | **Icon:** `shopping-cart`
- **Query:** `GET /api/v1/procurement/suppliers` | **Read permission:** `procurement.m28-p01.read`
- **Roles:** PROCUREMENT_OFFICER, FINANCE_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** legal name (`legal_name`, bounded_text_or_domain_specific_value), tax ID (`tax_id`, bounded_text_or_domain_specific_value), contacts (`contacts`, bounded_text_or_domain_specific_value), bank verification (`bank_verification`, bounded_text_or_domain_specific_value), category (`category`, domain_enum_or_reference), documents (`documents`, authorized_document_reference_or_display), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create | `POST /api/v1/procurement/suppliers/commands/create` | FINANCE_MANAGER, PROCUREMENT_OFFICER | `procurement.m28-p01.create` | Per applicable risk/threshold |
| verify | `POST /api/v1/procurement/suppliers/commands/verify` | FINANCE_MANAGER, PROCUREMENT_OFFICER | `procurement.m28-p01.verify` | Per applicable risk/threshold |
| approve | `POST /api/v1/procurement/suppliers/commands/approve` | FINANCE_MANAGER | `procurement.m28-p01.approve` | Required |
| suspend | `POST /api/v1/procurement/suppliers/commands/suspend` | FINANCE_MANAGER, PROCUREMENT_OFFICER | `procurement.m28-p01.suspend` | Per applicable risk/threshold |
| verify bank change independently | `POST /api/v1/procurement/suppliers/commands/verify-bank-change-independently` | FINANCE_MANAGER | `procurement.m28-p01.verify-bank-change-independently` | Required |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M28-P02 — Purchase requisitions

- **Route:** `/erp/procurement/requisitions` | **Type:** workbench | **Icon:** `shopping-cart`
- **Query:** `GET /api/v1/procurement/requisitions` | **Read permission:** `procurement.m28-p02.read`
- **Roles:** PROCUREMENT_OFFICER, BRANCH_MANAGER, FINANCE_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** requesting branch (`requesting_branch`, authorized_reference_or_display), cost centre (`cost_centre`, money_or_quantity_by_context), items (`items`, authorized_reference_or_display), quantity (`quantity`, decimal_or_integer_with_unit), estimated cost (`estimated_cost`, money_or_quantity_by_context), need date (`need_date`, date_or_time_or_range_by_context), budget (`budget`, money_or_quantity_by_context), justification (`justification`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Submit | `POST /api/v1/procurement/requisitions/commands/submit` | BRANCH_MANAGER, FINANCE_MANAGER, PROCUREMENT_OFFICER | `procurement.m28-p02.submit` | Per applicable risk/threshold |
| budget check | `POST /api/v1/procurement/requisitions/commands/budget-check` | BRANCH_MANAGER, FINANCE_MANAGER, PROCUREMENT_OFFICER | `procurement.m28-p02.budget-check` | Per applicable risk/threshold |
| approve/reject | `POST /api/v1/procurement/requisitions/commands/approve-reject` | BRANCH_MANAGER, FINANCE_MANAGER | `procurement.m28-p02.approve-reject` | Required |
| source quotes | `POST /api/v1/procurement/requisitions/commands/source-quotes` | BRANCH_MANAGER, FINANCE_MANAGER, PROCUREMENT_OFFICER | `procurement.m28-p02.source-quotes` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M28-P03 — RFQ and purchase orders

- **Route:** `/erp/procurement/orders` | **Type:** workbench | **Icon:** `shopping-cart`
- **Query:** `GET /api/v1/procurement/orders` | **Read permission:** `procurement.m28-p03.read`
- **Roles:** PROCUREMENT_OFFICER, FINANCE_MANAGER, HQ_EXEC
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** requisition (`requisition`, bounded_text_or_domain_specific_value), supplier (`supplier`, authorized_reference_or_display), quotes (`quotes`, authorized_reference_or_display), item (`item`, authorized_reference_or_display), qty (`qty`, bounded_text_or_domain_specific_value), unit cost (`unit_cost`, money_or_quantity_by_context), tax (`tax`, bounded_text_or_domain_specific_value), delivery date (`delivery_date`, date_or_time_or_range_by_context), approval (`approval`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Compare | `GET /api/v1/procurement/orders/queries/compare` | FINANCE_MANAGER, HQ_EXEC, PROCUREMENT_OFFICER | `procurement.m28-p03.compare` | Per applicable risk/threshold |
| award | `POST /api/v1/procurement/orders/commands/award` | FINANCE_MANAGER, PROCUREMENT_OFFICER | `procurement.m28-p03.award` | Per applicable risk/threshold |
| draft PO | `POST /api/v1/procurement/orders/commands/draft-po` | FINANCE_MANAGER, PROCUREMENT_OFFICER | `procurement.m28-p03.draft-po` | Per applicable risk/threshold |
| approve | `POST /api/v1/procurement/orders/commands/approve` | FINANCE_MANAGER, HQ_EXEC | `procurement.m28-p03.approve` | Required |
| send | `POST /api/v1/procurement/orders/commands/send` | FINANCE_MANAGER, PROCUREMENT_OFFICER | `procurement.m28-p03.send` | Per applicable risk/threshold |
| amend | `POST /api/v1/procurement/orders/commands/amend` | FINANCE_MANAGER, PROCUREMENT_OFFICER | `procurement.m28-p03.amend` | Per applicable risk/threshold |
| cancel unreceived | `POST /api/v1/procurement/orders/commands/cancel-unreceived` | FINANCE_MANAGER, PROCUREMENT_OFFICER | `procurement.m28-p03.cancel-unreceived` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M28-P04 — Goods/service receipt and matching

- **Route:** `/erp/procurement/receipts` | **Type:** workbench | **Icon:** `shopping-cart`
- **Query:** `GET /api/v1/procurement/receipts` | **Read permission:** `procurement.m28-p04.read`
- **Roles:** STOCK_OFFICER, PROCUREMENT_OFFICER, FINANCE_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** PO (`po`, bounded_text_or_domain_specific_value), received lines (`received_lines`, bounded_text_or_domain_specific_value), accepted/rejected quantity (`accepted_rejected_quantity`, decimal_or_integer_with_unit), invoice (`invoice`, bounded_text_or_domain_specific_value), tolerance (`tolerance`, bounded_text_or_domain_specific_value), credit note (`credit_note`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Receive | `POST /api/v1/procurement/receipts/commands/receive` | FINANCE_MANAGER, PROCUREMENT_OFFICER, STOCK_OFFICER | `procurement.m28-p04.receive` | Per applicable risk/threshold |
| inspect | `GET /api/v1/procurement/receipts/queries/inspect` | FINANCE_MANAGER, PROCUREMENT_OFFICER, STOCK_OFFICER | `procurement.m28-p04.inspect` | Per applicable risk/threshold |
| match | `POST /api/v1/procurement/receipts/commands/match` | FINANCE_MANAGER, PROCUREMENT_OFFICER, STOCK_OFFICER | `procurement.m28-p04.match` | Per applicable risk/threshold |
| investigate variance | `POST /api/v1/procurement/receipts/commands/investigate-variance` | FINANCE_MANAGER, PROCUREMENT_OFFICER, STOCK_OFFICER | `procurement.m28-p04.investigate-variance` | Per applicable risk/threshold |
| return | `POST /api/v1/procurement/receipts/commands/return` | FINANCE_MANAGER, PROCUREMENT_OFFICER, STOCK_OFFICER | `procurement.m28-p04.return` | Per applicable risk/threshold |
| approve payable | `POST /api/v1/procurement/receipts/commands/approve-payable` | FINANCE_MANAGER | `procurement.m28-p04.approve-payable` | Required |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `procurement.supplier` | `code:text`, `legal_name:text`, `tax_id:text`, `contact_id:uuid`, `bank_ref:text`, `verification_status:enum`, `status:enum` |
| `procurement.purchase_requisition` | `branch_id:uuid`, `cost_center_id:uuid`, `requester_id:uuid`, `justification:text`, `estimated_minor:bigint`, `status:enum` |
| `procurement.requisition_line` | `requisition_id:uuid`, `item_id:uuid`, `description:text`, `quantity:numeric`, `estimated_unit_cost:numeric` |
| `procurement.supplier_quote` | `requisition_id:uuid`, `supplier_id:uuid`, `total_minor:bigint`, `valid_to:date`, `object_id:uuid`, `status:enum` |
| `procurement.purchase_order` | `po_no:text`, `supplier_id:uuid`, `requisition_id:uuid`, `currency:char3`, `total_minor:bigint`, `status:enum` |
| `procurement.purchase_order_line` | `po_id:uuid`, `item_id:uuid`, `description:text`, `ordered_qty:numeric`, `unit_cost:numeric`, `tax_minor:bigint` |
| `procurement.goods_receipt` | `po_id:uuid`, `received_by:uuid`, `received_at:timestamptz`, `status:enum` |
| `procurement.goods_receipt_line` | `receipt_id:uuid`, `po_line_id:uuid`, `accepted_qty:numeric`, `rejected_qty:numeric`, `condition:enum` |
| `procurement.supplier_invoice_match` | `supplier_id:uuid`, `invoice_no:text`, `po_id:uuid`, `invoice_minor:bigint`, `variance_minor:bigint`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M28-W01 — Procure goods or services

1. Request and check budget
2. source eligible suppliers and compare quotes
3. independent approval
4. issue PO
5. receive and inspect
6. three-way match quantities, price and invoice
7. approve AP obligation
8. pay via treasury
9. close/return

**State model:** `REQUESTED>APPROVED>ORDERED>PART_RECEIVED>RECEIVED>MATCHED>CLOSED; REJECTED/CANCELLED`

**Hard rules:** No self-approval; bank changes independently verified; partial receipt supported; duplicate invoice blocked; tolerances configured and approved.

**Events:** `procurement.po.approved`, `procurement.goods.received`, `procurement.invoice.matched`

#### Required reports

- Spend by supplier/category
- open POs
- lead time
- match exceptions
- budget commitments
- supplier performance

#### Acceptance tests

- **M28-T01:** Duplicate supplier invoice rejected
- **M28-T02:** over-receipt outside approved tolerance blocked
- **M28-T03:** unmatched invoice cannot pay
- **M28-T04:** bank change requires separate verifier

---

### M29 — Human resources and employee lifecycle

**Module key:** `hr` | **Lucide icon:** `users-round`

Employee dossier, job/department, contract, onboarding, role/branch transfer, training, leave, disciplinary process, termination and access revocation

**Eligible roles:** AUDITOR, BRANCH_MANAGER, EMPLOYEE, HQ_ADMIN, HR_MANAGER

**Business dependencies:** M02, M45

#### Pages, features, forms and actions

##### M29-P01 — Employee directory

- **Route:** `/erp/hr/employees` | **Type:** registry | **Icon:** `users-round`
- **Query:** `GET /api/v1/hr/employees` | **Read permission:** `hr.m29-p01.read`
- **Roles:** HR_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** employee code (`employee_code`, authorized_reference_or_display), name (`name`, bounded_text_or_domain_specific_value), department (`department`, bounded_text_or_domain_specific_value), job title (`job_title`, bounded_text_or_domain_specific_value), branch (`branch`, authorized_reference_or_display), employment type (`employment_type`, domain_enum_or_reference), start date (`start_date`, date_or_time_or_range_by_context), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Hire | `POST /api/v1/hr/employees/commands/hire` | HR_MANAGER | `hr.m29-p01.hire` | Per applicable risk/threshold |
| edit authorized record | `POST /api/v1/hr/employees/commands/edit-authorized-record` | HR_MANAGER | `hr.m29-p01.edit-authorized-record` | Required |
| transfer | `POST /api/v1/hr/employees/commands/transfer` | HR_MANAGER | `hr.m29-p01.transfer` | Per applicable risk/threshold |
| suspend | `POST /api/v1/hr/employees/commands/suspend` | HR_MANAGER | `hr.m29-p01.suspend` | Per applicable risk/threshold |
| terminate | `POST /api/v1/hr/employees/commands/terminate` | HR_MANAGER | `hr.m29-p01.terminate` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M29-P02 — Employee dossier

- **Route:** `/erp/hr/employees/:id` | **Type:** detail | **Icon:** `users-round`
- **Query:** `GET /api/v1/hr/employees/{id}` | **Read permission:** `hr.m29-p02.read`
- **Roles:** HR_MANAGER, EMPLOYEE
- **Shell:** Shared detail contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** contacts (`contacts`, bounded_text_or_domain_specific_value), contract (`contract`, bounded_text_or_domain_specific_value), emergency contact (`emergency_contact`, bounded_text_or_domain_specific_value), qualifications (`qualifications`, bounded_text_or_domain_specific_value), documents (`documents`, authorized_document_reference_or_display), leave balances (`leave_balances`, money_or_quantity_by_context), restricted compensation reference (`restricted_compensation_reference`, authorized_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Manage contract | `POST /api/v1/hr/employees/{id}/commands/manage-contract` | HR_MANAGER | `hr.m29-p02.manage-contract` | Per applicable risk/threshold |
| record training | `POST /api/v1/hr/employees/{id}/commands/record-training` | HR_MANAGER | `hr.m29-p02.record-training` | Per applicable risk/threshold |
| upload secure file | `POST /api/v1/hr/employees/{id}/commands/upload-secure-file` | EMPLOYEE, HR_MANAGER | `hr.m29-p02.upload-secure-file` | Per applicable risk/threshold |
| initiate exit | `POST /api/v1/hr/employees/{id}/commands/initiate-exit` | HR_MANAGER | `hr.m29-p02.initiate-exit` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M29-P03 — Departments, positions and hierarchy

- **Route:** `/erp/hr/organization` | **Type:** editor | **Icon:** `users-round`
- **Query:** `GET /api/v1/hr/organization` | **Read permission:** `hr.m29-p03.read`
- **Roles:** HR_MANAGER, HQ_ADMIN
- **Shell:** Shared editor contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** department (`department`, bounded_text_or_domain_specific_value), position (`position`, bounded_text_or_domain_specific_value), reporting manager (`reporting_manager`, authorized_reference_or_display), branch (`branch`, authorized_reference_or_display), approved headcount (`approved_headcount`, decimal_or_integer_with_unit)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create | `POST /api/v1/hr/organization/commands/create` | HQ_ADMIN, HR_MANAGER | `hr.m29-p03.create` | Per applicable risk/threshold |
| assign | `POST /api/v1/hr/organization/commands/assign` | HQ_ADMIN, HR_MANAGER | `hr.m29-p03.assign` | Per applicable risk/threshold |
| validate hierarchy | `POST /api/v1/hr/organization/commands/validate-hierarchy` | HQ_ADMIN, HR_MANAGER | `hr.m29-p03.validate-hierarchy` | Per applicable risk/threshold |
| retire | `POST /api/v1/hr/organization/commands/retire` | HQ_ADMIN, HR_MANAGER | `hr.m29-p03.retire` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M29-P04 — Leave and HR requests

- **Route:** `/erp/hr/leave` | **Type:** workbench | **Icon:** `users-round`
- **Query:** `GET /api/v1/hr/leave` | **Read permission:** `hr.m29-p04.read`
- **Roles:** EMPLOYEE, BRANCH_MANAGER, HR_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** employee (`employee`, authorized_reference_or_display), leave type (`leave_type`, domain_enum_or_reference), dates (`dates`, date_or_time_or_range_by_context), balance (`balance`, money_or_quantity_by_context), reason (`reason`, bounded_text_or_domain_specific_value), manager (`manager`, authorized_reference_or_display), decision (`decision`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Request | `POST /api/v1/hr/leave/commands/request` | BRANCH_MANAGER, EMPLOYEE, HR_MANAGER | `hr.m29-p04.request` | Per applicable risk/threshold |
| approve/reject | `POST /api/v1/hr/leave/commands/approve-reject` | BRANCH_MANAGER, HR_MANAGER | `hr.m29-p04.approve-reject` | Required |
| cancel | `POST /api/v1/hr/leave/commands/cancel` | BRANCH_MANAGER, EMPLOYEE, HR_MANAGER | `hr.m29-p04.cancel` | Per applicable risk/threshold |
| reconcile balance | `POST /api/v1/hr/leave/commands/reconcile-balance` | BRANCH_MANAGER, EMPLOYEE, HR_MANAGER | `hr.m29-p04.reconcile-balance` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M29-P05 — Onboarding and offboarding

- **Route:** `/erp/hr/offboarding` | **Type:** workbench | **Icon:** `users-round`
- **Query:** `GET /api/v1/hr/offboarding` | **Read permission:** `hr.m29-p05.read`
- **Roles:** HR_MANAGER, HQ_ADMIN, BRANCH_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** employee (`employee`, authorized_reference_or_display), checklist (`checklist`, bounded_text_or_domain_specific_value), assets (`assets`, bounded_text_or_domain_specific_value), credential revocation (`credential_revocation`, bounded_text_or_domain_specific_value), final payroll (`final_payroll`, bounded_text_or_domain_specific_value), manager (`manager`, authorized_reference_or_display), exit date (`exit_date`, date_or_time_or_range_by_context)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Complete checklist | `POST /api/v1/hr/offboarding/commands/complete-checklist` | BRANCH_MANAGER, HQ_ADMIN, HR_MANAGER | `hr.m29-p05.complete-checklist` | Per applicable risk/threshold |
| revoke access | `POST /api/v1/hr/offboarding/commands/revoke-access` | HQ_ADMIN, HR_MANAGER | `hr.m29-p05.revoke-access` | Per applicable risk/threshold |
| recover assets | `POST /api/v1/hr/offboarding/commands/recover-assets` | BRANCH_MANAGER, HQ_ADMIN, HR_MANAGER | `hr.m29-p05.recover-assets` | Per applicable risk/threshold |
| finalize | `POST /api/v1/hr/offboarding/commands/finalize` | BRANCH_MANAGER, HQ_ADMIN, HR_MANAGER | `hr.m29-p05.finalize` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `hr.employee` | `employee_no:text`, `user_id:uuid`, `display_name:text`, `branch_id:uuid`, `department_id:uuid`, `position_id:uuid`, `hire_date:date`, `status:enum` |
| `hr.employment_contract` | `employee_id:uuid`, `contract_type:enum`, `start_date:date`, `end_date:date`, `compensation_ref:uuid`, `object_id:uuid`, `status:enum` |
| `hr.department` | `code:text`, `name:text`, `parent_id:uuid`, `status:enum` |
| `hr.position` | `department_id:uuid`, `title:text`, `manager_position_id:uuid`, `status:enum` |
| `hr.leave_request` | `employee_id:uuid`, `leave_type:enum`, `start_date:date`, `end_date:date`, `units:numeric`, `approved_by:uuid`, `status:enum` |
| `hr.leave_entry` | `employee_id:uuid`, `leave_type:enum`, `units:numeric`, `source_id:uuid`, `operation:enum` |
| `hr.hr_case` | `employee_id:uuid`, `case_type:enum`, `restricted_notes:bytea`, `object_id:uuid`, `status:enum` |
| `hr.employee_checklist` | `employee_id:uuid`, `kind:enum`, `items:jsonb`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M29-W01 — Employee lifecycle

1. Create verified employee and contract
2. approve onboarding and job assignment
3. grant least-privilege access
4. manage leave, training and transfers
5. approve termination
6. revoke active sessions/device access
7. recover assets and process final pay
8. retain records per approved policy

**State model:** `DRAFT>ACTIVE>ON_LEAVE/SUSPENDED>TERMINATED>ARCHIVED`

**Hard rules:** HR documents restricted; no plaintext credentials or medical details; transfer removes outdated access; manager cannot edit employee pay directly.

**Events:** `employee.activated`, `employee.transferred`, `employee.terminated`

#### Required reports

- Headcount
- contract expiry
- turnover
- leave balances
- training due
- offboarding exceptions

#### Acceptance tests

- **M29-T01:** Termination immediately revokes application access
- **M29-T02:** employee sees own file only
- **M29-T03:** negative leave blocked unless approved policy
- **M29-T04:** reporting hierarchy cycle rejected

---

### M30 — Attendance, shifts and timesheets

**Module key:** `attendance` | **Lucide icon:** `clock`

Shift templates, rosters, clock-in/out, breaks, overtime, absences, corrections and locked timesheet periods; no biometric default

**Eligible roles:** BRANCH_MANAGER, EMPLOYEE, HR_MANAGER, PAYROLL_OFFICER

**Business dependencies:** M02, M29, M23

#### Pages, features, forms and actions

##### M30-P01 — Shift roster

- **Route:** `/erp/attendance/shift-roster` | **Type:** calendar | **Icon:** `clock`
- **Query:** `GET /api/v1/attendance/shift-roster` | **Read permission:** `attendance.m30-p01.read`
- **Roles:** HR_MANAGER, BRANCH_MANAGER
- **Shell:** Shared calendar contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** branch (`branch`, authorized_reference_or_display), employee (`employee`, authorized_reference_or_display), shift (`shift`, bounded_text_or_domain_specific_value), start/end (`start_end`, date_or_time_or_range_by_context), break (`break`, bounded_text_or_domain_specific_value), holiday (`holiday`, bounded_text_or_domain_specific_value), position (`position`, bounded_text_or_domain_specific_value), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create template | `POST /api/v1/attendance/shift-roster/commands/create-template` | BRANCH_MANAGER, HR_MANAGER | `attendance.m30-p01.create-template` | Per applicable risk/threshold |
| schedule | `POST /api/v1/attendance/shift-roster/commands/schedule` | BRANCH_MANAGER, HR_MANAGER | `attendance.m30-p01.schedule` | Per applicable risk/threshold |
| swap | `POST /api/v1/attendance/shift-roster/commands/swap` | BRANCH_MANAGER, HR_MANAGER | `attendance.m30-p01.swap` | Per applicable risk/threshold |
| approve overtime | `POST /api/v1/attendance/shift-roster/commands/approve-overtime` | BRANCH_MANAGER, HR_MANAGER | `attendance.m30-p01.approve-overtime` | Required |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M30-P02 — Clock-in and out

- **Route:** `/erp/attendance/clock` | **Type:** workbench | **Icon:** `clock`
- **Query:** `GET /api/v1/attendance/clock` | **Read permission:** `attendance.m30-p02.read`
- **Roles:** EMPLOYEE
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** employee (`employee`, authorized_reference_or_display), assigned shift (`assigned_shift`, bounded_text_or_domain_specific_value), device/location (`device_location`, authorized_reference_or_display), clock time (`clock_time`, date_or_time_or_range_by_context), break (`break`, bounded_text_or_domain_specific_value), offline status (`offline_status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Clock in/out | `POST /api/v1/attendance/clock/commands/clock-in-out` | EMPLOYEE | `attendance.m30-p02.clock-in-out` | Per applicable risk/threshold |
| start/end break | `POST /api/v1/attendance/clock/commands/start-end-break` | EMPLOYEE | `attendance.m30-p02.start-end-break` | Per applicable risk/threshold |
| submit missed punch request | `POST /api/v1/attendance/clock/commands/submit-missed-punch-request` | EMPLOYEE | `attendance.m30-p02.submit-missed-punch-request` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M30-P03 — Timesheet approvals

- **Route:** `/erp/attendance/timesheets` | **Type:** workbench | **Icon:** `clock`
- **Query:** `GET /api/v1/attendance/timesheets` | **Read permission:** `attendance.m30-p03.read`
- **Roles:** BRANCH_MANAGER, HR_MANAGER, PAYROLL_OFFICER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** employee (`employee`, authorized_reference_or_display), period (`period`, date_or_time_or_range_by_context), planned/actual hours (`planned_actual_hours`, decimal_or_integer_with_unit), breaks (`breaks`, bounded_text_or_domain_specific_value), overtime (`overtime`, date_or_time_or_range_by_context), absence (`absence`, bounded_text_or_domain_specific_value), variance (`variance`, money_or_quantity_by_context), reason (`reason`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Review | `POST /api/v1/attendance/timesheets/commands/review` | BRANCH_MANAGER, HR_MANAGER, PAYROLL_OFFICER | `attendance.m30-p03.review` | Per applicable risk/threshold |
| request correction | `POST /api/v1/attendance/timesheets/commands/request-correction` | BRANCH_MANAGER, HR_MANAGER, PAYROLL_OFFICER | `attendance.m30-p03.request-correction` | Per applicable risk/threshold |
| approve | `POST /api/v1/attendance/timesheets/commands/approve` | BRANCH_MANAGER, HR_MANAGER | `attendance.m30-p03.approve` | Required |
| lock | `POST /api/v1/attendance/timesheets/commands/lock` | HR_MANAGER, PAYROLL_OFFICER | `attendance.m30-p03.lock` | Per applicable risk/threshold |
| export to payroll | `GET /api/v1/attendance/timesheets/queries/export-to-payroll` | BRANCH_MANAGER, HR_MANAGER, PAYROLL_OFFICER | `attendance.m30-p03.export-to-payroll` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `attendance.shift_template` | `code:text`, `start_local:time`, `end_local:time`, `break_minutes:int`, `status:enum` |
| `attendance.shift_assignment` | `employee_id:uuid`, `branch_id:uuid`, `shift_range:tstzrange`, `status:enum` |
| `attendance.attendance_event` | `employee_id:uuid`, `device_id:uuid`, `event_type:enum`, `occurred_at:timestamptz`, `source:enum`, `status:enum` |
| `attendance.timesheet` | `employee_id:uuid`, `period_start:date`, `period_end:date`, `regular_minutes:int`, `overtime_minutes:int`, `approved_by:uuid`, `status:enum` |
| `attendance.attendance_correction` | `employee_id:uuid`, `event_id:uuid`, `reason:text`, `proposed_at:timestamptz`, `approved_by:uuid`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M30-W01 — Record and approve time

1. Publish roster
2. capture device-authenticated punches including breaks
3. compute actual hours from versioned rules
4. flag missing/overlap/clock skew
5. approved correction
6. manager approves timesheet
7. lock for payroll

**State model:** `OPEN>SUBMITTED>APPROVED>LOCKED; CORRECTION_REQUESTED`

**Hard rules:** Clock events immutable; correction creates adjustment; overtime not auto-payable without policy and approval; no invasive location collection by default.

**Events:** `attendance.recorded`, `timesheet.approved`

#### Required reports

- Attendance
- absence
- overtime
- late arrivals
- missing punches
- approved payroll hours

#### Acceptance tests

- **M30-T01:** Overlapping shifts rejected
- **M30-T02:** duplicate offline clock event ignored
- **M30-T03:** locked timesheet cannot overwrite
- **M30-T04:** employee cannot approve own correction

---

### M31 — Payroll and employee compensation

**Module key:** `payroll` | **Lucide icon:** `wallet`

Effective-dated pay rules, allowances, commissions, approved timesheets, statutory deductions, advances, payroll run, review, payslips, bank export and posting

**Eligible roles:** EMPLOYEE, FINANCE_MANAGER, HQ_EXEC, HR_MANAGER, PAYROLL_OFFICER

**Business dependencies:** M29, M30, M32, M34

#### Pages, features, forms and actions

##### M31-P01 — Compensation and payroll rules

- **Route:** `/erp/payroll/pay-profiles` | **Type:** editor | **Icon:** `wallet`
- **Query:** `GET /api/v1/payroll/pay-profiles` | **Read permission:** `payroll.m31-p01.read`
- **Roles:** PAYROLL_OFFICER, HR_MANAGER, FINANCE_MANAGER
- **Shell:** Shared editor contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** employee (`employee`, authorized_reference_or_display), base pay (`base_pay`, bounded_text_or_domain_specific_value), frequency (`frequency`, bounded_text_or_domain_specific_value), allowance (`allowance`, bounded_text_or_domain_specific_value), commission (`commission`, bounded_text_or_domain_specific_value), statutory profile (`statutory_profile`, authorized_document_reference_or_display), effective date (`effective_date`, date_or_time_or_range_by_context), approval (`approval`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Draft | `POST /api/v1/payroll/pay-profiles/commands/draft` | FINANCE_MANAGER, HR_MANAGER, PAYROLL_OFFICER | `payroll.m31-p01.draft` | Per applicable risk/threshold |
| approve | `POST /api/v1/payroll/pay-profiles/commands/approve` | FINANCE_MANAGER, HQ_EXEC, HR_MANAGER | `payroll.m31-p01.approve` | Required |
| activate | `POST /api/v1/payroll/pay-profiles/commands/activate` | FINANCE_MANAGER, HR_MANAGER, PAYROLL_OFFICER | `payroll.m31-p01.activate` | Per applicable risk/threshold |
| simulate | `POST /api/v1/payroll/pay-profiles/commands/simulate` | FINANCE_MANAGER, HR_MANAGER, PAYROLL_OFFICER | `payroll.m31-p01.simulate` | Per applicable risk/threshold |
| retire | `POST /api/v1/payroll/pay-profiles/commands/retire` | FINANCE_MANAGER, HR_MANAGER, PAYROLL_OFFICER | `payroll.m31-p01.retire` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M31-P02 — Payroll runs

- **Route:** `/erp/payroll/runs` | **Type:** workbench | **Icon:** `wallet`
- **Query:** `GET /api/v1/payroll/runs` | **Read permission:** `payroll.m31-p02.read`
- **Roles:** PAYROLL_OFFICER, FINANCE_MANAGER, HQ_EXEC
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** period (`period`, date_or_time_or_range_by_context), branch (`branch`, authorized_reference_or_display), employees (`employees`, authorized_reference_or_display), approved hours (`approved_hours`, decimal_or_integer_with_unit), gross (`gross`, money_or_quantity_by_context), deductions (`deductions`, money_or_quantity_by_context), net (`net`, money_or_quantity_by_context), exceptions (`exceptions`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create | `POST /api/v1/payroll/runs/commands/create` | FINANCE_MANAGER, PAYROLL_OFFICER | `payroll.m31-p02.create` | Per applicable risk/threshold |
| calculate | `POST /api/v1/payroll/runs/commands/calculate` | FINANCE_MANAGER, PAYROLL_OFFICER | `payroll.m31-p02.calculate` | Per applicable risk/threshold |
| resolve exceptions | `POST /api/v1/payroll/runs/commands/resolve-exceptions` | FINANCE_MANAGER, PAYROLL_OFFICER | `payroll.m31-p02.resolve-exceptions` | Per applicable risk/threshold |
| submit | `POST /api/v1/payroll/runs/commands/submit` | FINANCE_MANAGER, PAYROLL_OFFICER | `payroll.m31-p02.submit` | Per applicable risk/threshold |
| approve | `POST /api/v1/payroll/runs/commands/approve` | FINANCE_MANAGER, HQ_EXEC, HR_MANAGER | `payroll.m31-p02.approve` | Required |
| lock | `POST /api/v1/payroll/runs/commands/lock` | FINANCE_MANAGER, PAYROLL_OFFICER | `payroll.m31-p02.lock` | Per applicable risk/threshold |
| post | `POST /api/v1/payroll/runs/commands/post` | FINANCE_MANAGER | `payroll.m31-p02.post` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M31-P03 — Payslip and self-service

- **Route:** `/erp/payroll/payslips` | **Type:** detail | **Icon:** `wallet`
- **Query:** `GET /api/v1/payroll/payslips` | **Read permission:** `payroll.m31-p03.read`
- **Roles:** EMPLOYEE, PAYROLL_OFFICER
- **Shell:** Shared detail contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** period (`period`, date_or_time_or_range_by_context), earning lines (`earning_lines`, bounded_text_or_domain_specific_value), deductions (`deductions`, money_or_quantity_by_context), net (`net`, money_or_quantity_by_context), payment state (`payment_state`, bounded_text_or_domain_specific_value), document (`document`, authorized_document_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| View own | `GET /api/v1/payroll/payslips/queries/view-own` | EMPLOYEE, PAYROLL_OFFICER | `payroll.m31-p03.view-own` | Per applicable risk/threshold |
| download secure copy | `GET /api/v1/payroll/payslips/queries/download-secure-copy` | EMPLOYEE, PAYROLL_OFFICER | `payroll.m31-p03.download-secure-copy` | Per applicable risk/threshold |
| raise query | `POST /api/v1/payroll/payslips/commands/raise-query` | EMPLOYEE, PAYROLL_OFFICER | `payroll.m31-p03.raise-query` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M31-P04 — Payroll disbursement and filings

- **Route:** `/erp/payroll/payments` | **Type:** workbench | **Icon:** `wallet`
- **Query:** `GET /api/v1/payroll/payments` | **Read permission:** `payroll.m31-p04.read`
- **Roles:** PAYROLL_OFFICER, FINANCE_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** run (`run`, bounded_text_or_domain_specific_value), payment batch (`payment_batch`, bounded_text_or_domain_specific_value), beneficiary reference (`beneficiary_reference`, authorized_reference_or_display), net amount (`net_amount`, money_or_quantity_by_context), statutory totals (`statutory_totals`, bounded_text_or_domain_specific_value), due dates (`due_dates`, date_or_time_or_range_by_context), bank confirmation (`bank_confirmation`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Generate approved batch | `POST /api/v1/payroll/payments/commands/generate-approved-batch` | FINANCE_MANAGER | `payroll.m31-p04.generate-approved-batch` | Required |
| dual authorize | `POST /api/v1/payroll/payments/commands/dual-authorize` | FINANCE_MANAGER | `payroll.m31-p04.dual-authorize` | Required |
| reconcile | `POST /api/v1/payroll/payments/commands/reconcile` | FINANCE_MANAGER, PAYROLL_OFFICER | `payroll.m31-p04.reconcile` | Per applicable risk/threshold |
| export validated statutory report | `GET /api/v1/payroll/payments/queries/export-validated-statutory-report` | FINANCE_MANAGER, PAYROLL_OFFICER | `payroll.m31-p04.export-validated-statutory-report` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `payroll.pay_profile` | `employee_id:uuid`, `valid_from:date`, `base_minor:bigint`, `frequency:enum`, `ruleset_id:uuid`, `status:enum` |
| `payroll.pay_rule_version` | `code:text`, `version:int`, `effective_from:date`, `formula:jsonb`, `approved_by:uuid`, `status:enum` |
| `payroll.payroll_run` | `period_start:date`, `period_end:date`, `branch_id:uuid`, `ruleset_id:uuid`, `total_gross_minor:bigint`, `total_net_minor:bigint`, `status:enum` |
| `payroll.payroll_line` | `run_id:uuid`, `employee_id:uuid`, `component_code:text`, `amount_minor:bigint`, `kind:enum`, `source_ref:text` |
| `payroll.payslip` | `run_id:uuid`, `employee_id:uuid`, `object_id:uuid`, `net_minor:bigint`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M31-W01 — Process payroll

1. Approve employee pay profiles and effective-dated rules
2. import locked attendance/commissions
3. calculate gross and deductions with exact decimals
4. exception review and independent approval
5. lock and post liabilities
6. dual-authorized disbursement
7. reconcile bank
8. deliver private payslip

**State model:** `DRAFT>CALCULATED>REVIEWED>APPROVED>POSTED>PAID>RECONCILED; VOID_BEFORE_POST`

**Hard rules:** No invented CNPS/tax rates; approved local rule pack required; adjustments via supplemental/reversal run; employee can see only own payslip.

**Events:** `payroll.approved`, `payroll.posted`, `payroll.paid`

#### Required reports

- Payroll register
- gross-to-net
- statutory liabilities
- allowances
- payment reconciliation
- variance analysis

#### Acceptance tests

- **M31-T01:** Payroll rerun cannot duplicate posted liability
- **M31-T02:** maker cannot approve own run
- **M31-T03:** missing approved rule blocks production posting
- **M31-T04:** net and deductions balance gross
- **M31-T05:** private payslip access checked

---

### M32 — General ledger and financial reporting

**Module key:** `accounting` | **Lucide icon:** `calculator`

SYSCOHADA-configurable chart, periods, journals, subledgers AR/AP, tax, receipts/invoices, accruals, interbranch clearing, cost centres, bank reconciliation interface, closing and statements

**Eligible roles:** ACCOUNTANT, AUDITOR, FINANCE_MANAGER, HQ_EXEC

**Business dependencies:** M02, M45

#### Pages, features, forms and actions

##### M32-P01 — Chart of accounts and dimensions

- **Route:** `/erp/accounting/chart` | **Type:** registry | **Icon:** `calculator`
- **Query:** `GET /api/v1/accounting/chart` | **Read permission:** `accounting.m32-p01.read`
- **Roles:** ACCOUNTANT, FINANCE_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** account code (`account_code`, decimal_or_integer_with_unit), name (`name`, bounded_text_or_domain_specific_value), type (`type`, domain_enum_or_reference), parent (`parent`, bounded_text_or_domain_specific_value), currency (`currency`, bounded_text_or_domain_specific_value), control account (`control_account`, decimal_or_integer_with_unit), branch/cost centre (`branch_cost_centre`, money_or_quantity_by_context), posting rule version (`posting_rule_version`, bounded_text_or_domain_specific_value), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Import reviewed chart | `POST /api/v1/accounting/chart/commands/import-reviewed-chart` | ACCOUNTANT, FINANCE_MANAGER | `accounting.m32-p01.import-reviewed-chart` | Per applicable risk/threshold |
| validate | `POST /api/v1/accounting/chart/commands/validate` | ACCOUNTANT, FINANCE_MANAGER | `accounting.m32-p01.validate` | Per applicable risk/threshold |
| approve | `POST /api/v1/accounting/chart/commands/approve` | FINANCE_MANAGER | `accounting.m32-p01.approve` | Required |
| map posting rules | `POST /api/v1/accounting/chart/commands/map-posting-rules` | ACCOUNTANT, FINANCE_MANAGER | `accounting.m32-p01.map-posting-rules` | Per applicable risk/threshold |
| retire | `POST /api/v1/accounting/chart/commands/retire` | ACCOUNTANT, FINANCE_MANAGER | `accounting.m32-p01.retire` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M32-P02 — Journal register and posting

- **Route:** `/erp/accounting/journals` | **Type:** workbench | **Icon:** `calculator`
- **Query:** `GET /api/v1/accounting/journals` | **Read permission:** `accounting.m32-p02.read`
- **Roles:** ACCOUNTANT, FINANCE_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** journal no (`journal_no`, bounded_text_or_domain_specific_value), date (`date`, date_or_time_or_range_by_context), period (`period`, date_or_time_or_range_by_context), source (`source`, bounded_text_or_domain_specific_value), branch (`branch`, authorized_reference_or_display), cost centre (`cost_centre`, money_or_quantity_by_context), account (`account`, decimal_or_integer_with_unit), debit (`debit`, bounded_text_or_domain_specific_value), credit (`credit`, bounded_text_or_domain_specific_value), currency (`currency`, bounded_text_or_domain_specific_value), reason (`reason`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create manual draft | `POST /api/v1/accounting/journals/commands/create-manual-draft` | ACCOUNTANT, FINANCE_MANAGER | `accounting.m32-p02.create-manual-draft` | Per applicable risk/threshold |
| validate | `POST /api/v1/accounting/journals/commands/validate` | ACCOUNTANT, FINANCE_MANAGER | `accounting.m32-p02.validate` | Per applicable risk/threshold |
| submit | `POST /api/v1/accounting/journals/commands/submit` | ACCOUNTANT, FINANCE_MANAGER | `accounting.m32-p02.submit` | Per applicable risk/threshold |
| approve | `POST /api/v1/accounting/journals/commands/approve` | FINANCE_MANAGER | `accounting.m32-p02.approve` | Required |
| post | `POST /api/v1/accounting/journals/commands/post` | FINANCE_MANAGER | `accounting.m32-p02.post` | Per applicable risk/threshold |
| reverse | `POST /api/v1/accounting/journals/commands/reverse` | FINANCE_MANAGER | `accounting.m32-p02.reverse` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M32-P03 — AR/AP subledgers

- **Route:** `/erp/accounting/receivables-payables` | **Type:** workbench | **Icon:** `calculator`
- **Query:** `GET /api/v1/accounting/receivables-payables` | **Read permission:** `accounting.m32-p03.read`
- **Roles:** ACCOUNTANT, FINANCE_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** party (`party`, bounded_text_or_domain_specific_value), document (`document`, authorized_document_reference_or_display), due date (`due_date`, date_or_time_or_range_by_context), currency (`currency`, bounded_text_or_domain_specific_value), open amount (`open_amount`, money_or_quantity_by_context), allocation (`allocation`, geospatial_or_location), aging (`aging`, bounded_text_or_domain_specific_value), dispute (`dispute`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create obligation from source | `POST /api/v1/accounting/receivables-payables/commands/create-obligation-from-source` | ACCOUNTANT, FINANCE_MANAGER | `accounting.m32-p03.create-obligation-from-source` | Per applicable risk/threshold |
| allocate settlement | `POST /api/v1/accounting/receivables-payables/commands/allocate-settlement` | ACCOUNTANT, FINANCE_MANAGER | `accounting.m32-p03.allocate-settlement` | Per applicable risk/threshold |
| credit note | `POST /api/v1/accounting/receivables-payables/commands/credit-note` | FINANCE_MANAGER | `accounting.m32-p03.credit-note` | Required |
| reconcile | `POST /api/v1/accounting/receivables-payables/commands/reconcile` | ACCOUNTANT, FINANCE_MANAGER | `accounting.m32-p03.reconcile` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M32-P04 — Fiscal periods and close

- **Route:** `/erp/accounting/periods` | **Type:** workbench | **Icon:** `calculator`
- **Query:** `GET /api/v1/accounting/periods` | **Read permission:** `accounting.m32-p04.read`
- **Roles:** FINANCE_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** fiscal year (`fiscal_year`, bounded_text_or_domain_specific_value), period (`period`, date_or_time_or_range_by_context), cutoff (`cutoff`, bounded_text_or_domain_specific_value), unposted items (`unposted_items`, authorized_reference_or_display), reconciliation checklist (`reconciliation_checklist`, bounded_text_or_domain_specific_value), close approval (`close_approval`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Open | `POST /api/v1/accounting/periods/commands/open` | FINANCE_MANAGER | `accounting.m32-p04.open` | Per applicable risk/threshold |
| soft close | `POST /api/v1/accounting/periods/commands/soft-close` | FINANCE_MANAGER | `accounting.m32-p04.soft-close` | Per applicable risk/threshold |
| validate | `POST /api/v1/accounting/periods/commands/validate` | FINANCE_MANAGER | `accounting.m32-p04.validate` | Per applicable risk/threshold |
| hard close | `POST /api/v1/accounting/periods/commands/hard-close` | FINANCE_MANAGER | `accounting.m32-p04.hard-close` | Required |
| authorized reopen | `POST /api/v1/accounting/periods/commands/authorized-reopen` | FINANCE_MANAGER | `accounting.m32-p04.authorized-reopen` | Required |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M32-P05 — Financial statements

- **Route:** `/erp/accounting/statements` | **Type:** report | **Icon:** `calculator`
- **Query:** `GET /api/v1/accounting/statements` | **Read permission:** `accounting.m32-p05.read`
- **Roles:** ACCOUNTANT, FINANCE_MANAGER, HQ_EXEC, AUDITOR
- **Shell:** Shared report contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** period (`period`, date_or_time_or_range_by_context), branch (`branch`, authorized_reference_or_display), account hierarchy (`account_hierarchy`, decimal_or_integer_with_unit), comparison (`comparison`, bounded_text_or_domain_specific_value), currency (`currency`, bounded_text_or_domain_specific_value), report version (`report_version`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Trial balance | `POST /api/v1/accounting/statements/commands/trial-balance` | ACCOUNTANT, FINANCE_MANAGER | `accounting.m32-p05.trial-balance` | Per applicable risk/threshold |
| GL | `POST /api/v1/accounting/statements/commands/gl` | ACCOUNTANT, FINANCE_MANAGER | `accounting.m32-p05.gl` | Per applicable risk/threshold |
| balance sheet | `POST /api/v1/accounting/statements/commands/balance-sheet` | ACCOUNTANT, FINANCE_MANAGER | `accounting.m32-p05.balance-sheet` | Per applicable risk/threshold |
| income statement | `POST /api/v1/accounting/statements/commands/income-statement` | ACCOUNTANT, FINANCE_MANAGER | `accounting.m32-p05.income-statement` | Per applicable risk/threshold |
| cash flow | `POST /api/v1/accounting/statements/commands/cash-flow` | ACCOUNTANT, FINANCE_MANAGER | `accounting.m32-p05.cash-flow` | Per applicable risk/threshold |
| export | `GET /api/v1/accounting/statements/queries/export` | ACCOUNTANT, AUDITOR, FINANCE_MANAGER, HQ_EXEC | `accounting.m32-p05.export` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `accounting.gl_account` | `code:text`, `name:text`, `account_type:enum`, `parent_id:uuid`, `control_account:bool`, `status:enum` |
| `accounting.fiscal_period` | `starts_on:date`, `ends_on:date`, `status:enum`, `closed_by:uuid`, `closed_at:timestamptz` |
| `accounting.cost_center` | `code:text`, `branch_id:uuid`, `name:text`, `status:enum` |
| `accounting.posting_rule` | `source_event_type:text`, `version:int`, `account_mapping:jsonb`, `valid_from:date`, `approved_by:uuid`, `status:enum` |
| `accounting.journal_entry` | `journal_no:text`, `source_event_id:uuid`, `period_id:uuid`, `posting_date:date`, `branch_id:uuid`, `currency:char3`, `reversal_of:uuid`, `status:enum` |
| `accounting.journal_line` | `journal_id:uuid`, `account_id:uuid`, `branch_id:uuid`, `cost_center_id:uuid`, `trip_id:uuid`, `debit_minor:bigint`, `credit_minor:bigint` |
| `accounting.subledger_item` | `party_type:enum`, `party_id:uuid`, `document_id:uuid`, `control_account_id:uuid`, `original_minor:bigint`, `due_date:date`, `status:enum` |
| `accounting.subledger_allocation` | `item_id:uuid`, `source_journal_id:uuid`, `amount_minor:bigint`, `operation:enum` |
| `accounting.accounting_posting_attempt` | `source_event_id:uuid`, `rule_version:text`, `reason:text`, `status:enum` |
| `accounting.financial_opening_batch` | `period_id:uuid`, `source_digest:text`, `approved_by:uuid`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M32-W01 — Post and close accounts

1. Map unique approved source event to balanced journal
2. validate period/account/dimensions
3. post atomically with subledger and audit
4. reconcile subsidiary balances and bank
5. run close checklist and approval
6. lock period
7. issue financial statements

**State model:** `DRAFT>VALIDATED>APPROVED>POSTED; reversal new POSTED entry; period OPEN>SOFT_CLOSED>HARD_CLOSED`

**Hard rules:** Posted journal immutable; no unbalanced entry; event unique; no posting to closed periods; correct through reversal/adjustment in approved period; control account only via subledger or approved migration.

**Events:** `journal.posted`, `journal.reversed`, `period.closed`

#### Required reports

- General ledger
- trial balance
- balance sheet
- income statement
- cash flow
- AR/AP aging
- tax summary
- trip/route contribution
- interbranch clearing

#### Acceptance tests

- **M32-T01:** Reject debit/credit imbalance and closed period
- **M32-T02:** event replay posts once
- **M32-T03:** reversal references original and reconciles
- **M32-T04:** trial balance equals GL
- **M32-T05:** AR/AP equals control accounts

---

### M33 — Cashier shifts, cash and collections

**Module key:** `cash` | **Lucide icon:** `banknote`

Cash drawers, opening float, tender, receipt, cash count, paid-in/out, shift reconciliation, deposits, branch remittance, shortage/overage and maker-checker

**Eligible roles:** ACCOUNTANT, AUDITOR, BRANCH_MANAGER, CASHIER, FINANCE_MANAGER, PARCEL_OFFICER

**Business dependencies:** M02, M08, M16, M32

#### Pages, features, forms and actions

##### M33-P01 — Cashier shift workbench

- **Route:** `/erp/cash/shifts` | **Type:** workbench | **Icon:** `banknote`
- **Query:** `GET /api/v1/cash/shifts` | **Read permission:** `cash.m33-p01.read`
- **Roles:** CASHIER, PARCEL_OFFICER, BRANCH_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** branch (`branch`, authorized_reference_or_display), counter (`counter`, decimal_or_integer_with_unit), cashier (`cashier`, bounded_text_or_domain_specific_value), opening float (`opening_float`, money_or_quantity_by_context), currency (`currency`, bounded_text_or_domain_specific_value), device (`device`, authorized_reference_or_display), opened at (`opened_at`, bounded_text_or_domain_specific_value), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Open | `POST /api/v1/cash/shifts/commands/open` | CASHIER, PARCEL_OFFICER | `cash.m33-p01.open` | Per applicable risk/threshold |
| take approved handover | `POST /api/v1/cash/shifts/commands/take-approved-handover` | BRANCH_MANAGER | `cash.m33-p01.take-approved-handover` | Required |
| pause | `POST /api/v1/cash/shifts/commands/pause` | BRANCH_MANAGER, CASHIER, PARCEL_OFFICER | `cash.m33-p01.pause` | Per applicable risk/threshold |
| close | `POST /api/v1/cash/shifts/commands/close` | BRANCH_MANAGER, CASHIER, FINANCE_MANAGER, PARCEL_OFFICER | `cash.m33-p01.close` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M33-P02 — Cash movements

- **Route:** `/erp/cash/movements` | **Type:** registry | **Icon:** `banknote`
- **Query:** `GET /api/v1/cash/movements` | **Read permission:** `cash.m33-p02.read`
- **Roles:** CASHIER, PARCEL_OFFICER, BRANCH_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** shift (`shift`, bounded_text_or_domain_specific_value), reference (`reference`, authorized_reference_or_display), movement type (`movement_type`, domain_enum_or_reference), tender (`tender`, bounded_text_or_domain_specific_value), currency (`currency`, bounded_text_or_domain_specific_value), amount (`amount`, money_or_quantity_by_context), source document (`source_document`, authorized_document_reference_or_display), reason (`reason`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Record approved paid-in/out | `POST /api/v1/cash/movements/commands/record-approved-paid-in-out` | BRANCH_MANAGER | `cash.m33-p02.record-approved-paid-in-out` | Required |
| view receipt | `GET /api/v1/cash/movements/queries/view-receipt` | BRANCH_MANAGER, CASHIER, PARCEL_OFFICER | `cash.m33-p02.view-receipt` | Per applicable risk/threshold |
| request reversal | `POST /api/v1/cash/movements/commands/request-reversal` | BRANCH_MANAGER, CASHIER, PARCEL_OFFICER | `cash.m33-p02.request-reversal` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M33-P03 — Blind cash count and reconciliation

- **Route:** `/erp/cash/closing` | **Type:** workbench | **Icon:** `banknote`
- **Query:** `GET /api/v1/cash/closing` | **Read permission:** `cash.m33-p03.read`
- **Roles:** CASHIER, BRANCH_MANAGER, FINANCE_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** shift (`shift`, bounded_text_or_domain_specific_value), denomination quantities (`denomination_quantities`, bounded_text_or_domain_specific_value), counted cash (`counted_cash`, decimal_or_integer_with_unit), expected after submit (`expected_after_submit`, bounded_text_or_domain_specific_value), variance (`variance`, money_or_quantity_by_context), explanation (`explanation`, bounded_text_or_domain_specific_value), supervisor (`supervisor`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Submit count | `POST /api/v1/cash/closing/commands/submit-count` | BRANCH_MANAGER, CASHIER, FINANCE_MANAGER | `cash.m33-p03.submit-count` | Per applicable risk/threshold |
| compare | `GET /api/v1/cash/closing/queries/compare` | BRANCH_MANAGER, CASHIER, FINANCE_MANAGER | `cash.m33-p03.compare` | Per applicable risk/threshold |
| investigate | `POST /api/v1/cash/closing/commands/investigate` | BRANCH_MANAGER, CASHIER, FINANCE_MANAGER | `cash.m33-p03.investigate` | Per applicable risk/threshold |
| approve | `POST /api/v1/cash/closing/commands/approve` | BRANCH_MANAGER, FINANCE_MANAGER | `cash.m33-p03.approve` | Required |
| close | `POST /api/v1/cash/closing/commands/close` | BRANCH_MANAGER, CASHIER, FINANCE_MANAGER, PARCEL_OFFICER | `cash.m33-p03.close` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M33-P04 — Cash remittance and deposit

- **Route:** `/erp/cash/remittances` | **Type:** workbench | **Icon:** `banknote`
- **Query:** `GET /api/v1/cash/remittances` | **Read permission:** `cash.m33-p04.read`
- **Roles:** BRANCH_MANAGER, ACCOUNTANT, FINANCE_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** branch (`branch`, authorized_reference_or_display), source shifts (`source_shifts`, bounded_text_or_domain_specific_value), amount (`amount`, money_or_quantity_by_context), sealed bag (`sealed_bag`, bounded_text_or_domain_specific_value), receiving officer (`receiving_officer`, bounded_text_or_domain_specific_value), bank deposit reference (`bank_deposit_reference`, authorized_reference_or_display), proof (`proof`, authorized_document_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Prepare | `POST /api/v1/cash/remittances/commands/prepare` | ACCOUNTANT, BRANCH_MANAGER, FINANCE_MANAGER | `cash.m33-p04.prepare` | Per applicable risk/threshold |
| approve | `POST /api/v1/cash/remittances/commands/approve` | BRANCH_MANAGER, FINANCE_MANAGER | `cash.m33-p04.approve` | Required |
| hand over | `POST /api/v1/cash/remittances/commands/hand-over` | ACCOUNTANT, BRANCH_MANAGER, FINANCE_MANAGER | `cash.m33-p04.hand-over` | Per applicable risk/threshold |
| acknowledge | `POST /api/v1/cash/remittances/commands/acknowledge` | ACCOUNTANT, BRANCH_MANAGER, FINANCE_MANAGER | `cash.m33-p04.acknowledge` | Per applicable risk/threshold |
| match deposit | `POST /api/v1/cash/remittances/commands/match-deposit` | ACCOUNTANT, FINANCE_MANAGER | `cash.m33-p04.match-deposit` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `cash.cash_drawer` | `branch_id:uuid`, `counter_id:uuid`, `code:text`, `currency:char3`, `status:enum` |
| `cash.cash_shift` | `drawer_id:uuid`, `cashier_id:uuid`, `opening_minor:bigint`, `opened_at:timestamptz`, `closed_at:timestamptz`, `status:enum` |
| `cash.cash_movement` | `shift_id:uuid`, `source_type:enum`, `source_id:uuid`, `movement_type:enum`, `amount_minor:bigint`, `currency:char3`, `status:enum` |
| `cash.cash_count` | `shift_id:uuid`, `denominations:jsonb`, `counted_minor:bigint`, `expected_minor:bigint`, `variance_minor:bigint`, `approved_by:uuid`, `status:enum` |
| `cash.cash_remittance` | `branch_id:uuid`, `amount_minor:bigint`, `currency:char3`, `bag_reference:text`, `recipient_id:uuid`, `deposit_ref:text`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M33-W01 — Collect and reconcile cash

1. Assign drawer and open verified float
2. record each cash tender and change linked to source transaction
3. approve other cash movements
4. blind count at shift close
5. derive variance from ledger
6. independent review
7. seal remittance
8. acknowledge receipt or bank deposit
9. reconcile GL

**State model:** `OPEN>COUNTING>REVIEW>APPROVED>CLOSED; remittance PREPARED>IN_TRANSIT>RECEIVED>DEPOSITED>RECONCILED`

**Hard rules:** Single open cashier per drawer unless approved explicit handover; no cash without source; no backdating after close; variance posted separately with approval.

**Events:** `cash.shift.closed`, `cash.variance.approved`, `cash.remittance.received`

#### Required reports

- Daily collection
- cash expected vs counted
- shift variance
- deposit outstanding
- branch remittance
- cash-in-transit

#### Acceptance tests

- **M33-T01:** Two concurrent open shifts for same drawer rejected
- **M33-T02:** refund posts cash out once
- **M33-T03:** cash count blind before submission
- **M33-T04:** remittance cannot be acknowledged by same maker where dual control required

---

### M34 — Treasury, banking and settlements

**Module key:** `treasury` | **Lucide icon:** `landmark`

Bank and payment provider accounts, bank statement import, cash transfers, AP and payroll payments, provider fees, settlement reconciliation, payment approvals and cash forecasting

**Eligible roles:** ACCOUNTANT, AUDITOR, FINANCE_MANAGER, HQ_EXEC

**Business dependencies:** M08, M32, M33

#### Pages, features, forms and actions

##### M34-P01 — Bank and settlement accounts

- **Route:** `/erp/treasury/accounts` | **Type:** registry | **Icon:** `landmark`
- **Query:** `GET /api/v1/treasury/accounts` | **Read permission:** `treasury.m34-p01.read`
- **Roles:** FINANCE_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** institution (`institution`, bounded_text_or_domain_specific_value), masked account reference (`masked_account_reference`, decimal_or_integer_with_unit), currency (`currency`, bounded_text_or_domain_specific_value), GL account (`gl_account`, decimal_or_integer_with_unit), authorized signers (`authorized_signers`, bounded_text_or_domain_specific_value), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Register | `POST /api/v1/treasury/accounts/commands/register` | FINANCE_MANAGER | `treasury.m34-p01.register` | Per applicable risk/threshold |
| verify | `POST /api/v1/treasury/accounts/commands/verify` | FINANCE_MANAGER | `treasury.m34-p01.verify` | Per applicable risk/threshold |
| change with maker-checker | `POST /api/v1/treasury/accounts/commands/change-with-maker-checker` | FINANCE_MANAGER | `treasury.m34-p01.change-with-maker-checker` | Per applicable risk/threshold |
| deactivate | `POST /api/v1/treasury/accounts/commands/deactivate` | FINANCE_MANAGER | `treasury.m34-p01.deactivate` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M34-P02 — Disbursement batches

- **Route:** `/erp/treasury/payment-batches` | **Type:** workbench | **Icon:** `landmark`
- **Query:** `GET /api/v1/treasury/payment-batches` | **Read permission:** `treasury.m34-p02.read`
- **Roles:** ACCOUNTANT, FINANCE_MANAGER, HQ_EXEC
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** beneficiary verified reference (`beneficiary_verified_reference`, authorized_reference_or_display), payable/payroll source (`payable_payroll_source`, bounded_text_or_domain_specific_value), amount (`amount`, money_or_quantity_by_context), currency (`currency`, bounded_text_or_domain_specific_value), payment method (`payment_method`, domain_enum_or_reference), approval limit (`approval_limit`, money_or_quantity_by_context)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Prepare | `POST /api/v1/treasury/payment-batches/commands/prepare` | ACCOUNTANT, FINANCE_MANAGER | `treasury.m34-p02.prepare` | Per applicable risk/threshold |
| validate | `POST /api/v1/treasury/payment-batches/commands/validate` | ACCOUNTANT, FINANCE_MANAGER | `treasury.m34-p02.validate` | Per applicable risk/threshold |
| approve | `POST /api/v1/treasury/payment-batches/commands/approve` | FINANCE_MANAGER, HQ_EXEC | `treasury.m34-p02.approve` | Required |
| authorize | `POST /api/v1/treasury/payment-batches/commands/authorize` | FINANCE_MANAGER, HQ_EXEC | `treasury.m34-p02.authorize` | Required |
| submit | `POST /api/v1/treasury/payment-batches/commands/submit` | FINANCE_MANAGER | `treasury.m34-p02.submit` | Per applicable risk/threshold |
| reconcile | `POST /api/v1/treasury/payment-batches/commands/reconcile` | ACCOUNTANT, FINANCE_MANAGER | `treasury.m34-p02.reconcile` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M34-P03 — Statement import

- **Route:** `/erp/treasury/statements` | **Type:** workbench | **Icon:** `landmark`
- **Query:** `GET /api/v1/treasury/statements` | **Read permission:** `treasury.m34-p03.read`
- **Roles:** ACCOUNTANT, FINANCE_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** account (`account`, decimal_or_integer_with_unit), period (`period`, date_or_time_or_range_by_context), file format (`file_format`, authorized_document_reference_or_display), digest (`digest`, bounded_text_or_domain_specific_value), opening/closing balance (`opening_closing_balance`, money_or_quantity_by_context), line reference (`line_reference`, authorized_reference_or_display), amount (`amount`, money_or_quantity_by_context), date (`date`, date_or_time_or_range_by_context)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Upload | `POST /api/v1/treasury/statements/commands/upload` | ACCOUNTANT, FINANCE_MANAGER | `treasury.m34-p03.upload` | Per applicable risk/threshold |
| preview | `GET /api/v1/treasury/statements/queries/preview` | ACCOUNTANT, FINANCE_MANAGER | `treasury.m34-p03.preview` | Per applicable risk/threshold |
| validate | `POST /api/v1/treasury/statements/commands/validate` | ACCOUNTANT, FINANCE_MANAGER | `treasury.m34-p03.validate` | Per applicable risk/threshold |
| deduplicate | `POST /api/v1/treasury/statements/commands/deduplicate` | ACCOUNTANT, FINANCE_MANAGER | `treasury.m34-p03.deduplicate` | Per applicable risk/threshold |
| import | `POST /api/v1/treasury/statements/commands/import` | ACCOUNTANT, FINANCE_MANAGER | `treasury.m34-p03.import` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M34-P04 — Bank and provider reconciliation

- **Route:** `/erp/treasury/reconciliation` | **Type:** workbench | **Icon:** `landmark`
- **Query:** `GET /api/v1/treasury/reconciliation` | **Read permission:** `treasury.m34-p04.read`
- **Roles:** ACCOUNTANT, FINANCE_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** statement line (`statement_line`, bounded_text_or_domain_specific_value), internal transaction (`internal_transaction`, bounded_text_or_domain_specific_value), settlement batch (`settlement_batch`, bounded_text_or_domain_specific_value), fee (`fee`, money_or_quantity_by_context), net (`net`, money_or_quantity_by_context), variance (`variance`, money_or_quantity_by_context), match rule (`match_rule`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Suggest match | `POST /api/v1/treasury/reconciliation/commands/suggest-match` | ACCOUNTANT, FINANCE_MANAGER | `treasury.m34-p04.suggest-match` | Per applicable risk/threshold |
| confirm | `POST /api/v1/treasury/reconciliation/commands/confirm` | ACCOUNTANT, FINANCE_MANAGER | `treasury.m34-p04.confirm` | Per applicable risk/threshold |
| split | `POST /api/v1/treasury/reconciliation/commands/split` | ACCOUNTANT, FINANCE_MANAGER | `treasury.m34-p04.split` | Per applicable risk/threshold |
| investigate | `POST /api/v1/treasury/reconciliation/commands/investigate` | ACCOUNTANT, FINANCE_MANAGER | `treasury.m34-p04.investigate` | Per applicable risk/threshold |
| post approved adjustment | `POST /api/v1/treasury/reconciliation/commands/post-approved-adjustment` | FINANCE_MANAGER | `treasury.m34-p04.post-approved-adjustment` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M34-P05 — Cash position and forecast

- **Route:** `/erp/treasury/forecast` | **Type:** report | **Icon:** `landmark`
- **Query:** `GET /api/v1/treasury/forecast` | **Read permission:** `treasury.m34-p05.read`
- **Roles:** FINANCE_MANAGER, HQ_EXEC
- **Shell:** Shared report contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** date (`date`, date_or_time_or_range_by_context), account (`account`, decimal_or_integer_with_unit), branch (`branch`, authorized_reference_or_display), opening cash (`opening_cash`, bounded_text_or_domain_specific_value), receivables (`receivables`, bounded_text_or_domain_specific_value), payables (`payables`, bounded_text_or_domain_specific_value), expected settlement (`expected_settlement`, bounded_text_or_domain_specific_value), scenario (`scenario`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Forecast | `GET /api/v1/treasury/forecast/queries/forecast` | FINANCE_MANAGER, HQ_EXEC | `treasury.m34-p05.forecast` | Per applicable risk/threshold |
| compare actual | `GET /api/v1/treasury/forecast/queries/compare-actual` | FINANCE_MANAGER, HQ_EXEC | `treasury.m34-p05.compare-actual` | Per applicable risk/threshold |
| export | `GET /api/v1/treasury/forecast/queries/export` | FINANCE_MANAGER, HQ_EXEC | `treasury.m34-p05.export` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `treasury.treasury_account` | `code:text`, `institution:text`, `masked_ref:text`, `currency:char3`, `gl_account_id:uuid`, `status:enum` |
| `treasury.payment_batch` | `batch_no:text`, `source_type:enum`, `currency:char3`, `total_minor:bigint`, `approved_by:uuid`, `status:enum` |
| `treasury.payment_batch_line` | `batch_id:uuid`, `subledger_item_id:uuid`, `beneficiary_ref:text`, `amount_minor:bigint`, `external_ref:text`, `status:enum` |
| `treasury.statement_import` | `account_id:uuid`, `file_digest:text`, `period_start:date`, `period_end:date`, `status:enum` |
| `treasury.bank_statement_line` | `import_id:uuid`, `external_ref:text`, `booking_date:date`, `signed_minor:bigint`, `description:text`, `status:enum` |
| `treasury.reconciliation_match` | `statement_line_id:uuid`, `source_type:enum`, `source_id:uuid`, `amount_minor:bigint`, `confirmed_by:uuid`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M34-W01 — Pay and reconcile

1. Verify approved obligation and beneficiary
2. prepare batch
3. independent authorization
4. transmit to authorized banking/provider adapter
5. record confirmed outcome
6. import deduplicated statement
7. match gross/net/fees
8. resolve exceptions
9. close reconciliation

**State model:** `PREPARED>APPROVED>SUBMITTED>CONFIRMED>RECONCILED; FAILED/UNKNOWN/REVIEW`

**Hard rules:** No payment on uncertain response without status inquiry; no storing raw banking credentials; cannot pay same liability twice; finance user cannot approve own beneficiary change.

**Events:** `treasury.batch.authorized`, `treasury.payment.confirmed`, `treasury.reconciled`

#### Required reports

- Cash position
- bank reconciliation
- provider settlement
- unmatched items
- payment batches
- cash forecast

#### Acceptance tests

- **M34-T01:** Duplicate statement file and line do not duplicate matches
- **M34-T02:** partial payments remain open
- **M34-T03:** provider fees separately posted
- **M34-T04:** uncertain transfer not automatically resent
- **M34-T05:** unverified beneficiary blocked

---

### M35 — Expenses, advances and reimbursement

**Module key:** `expenses` | **Lucide icon:** `receipt-text`

Trip and branch expense claims, petty cash advances, receipts, budget approval, travel expenses, settlement, reimbursements and exception controls

**Eligible roles:** ACCOUNTANT, BRANCH_MANAGER, DRIVER, EMPLOYEE, FINANCE_MANAGER

**Business dependencies:** M04, M29, M32, M33, M36

#### Pages, features, forms and actions

##### M35-P01 — Expense claims

- **Route:** `/erp/expenses/claims` | **Type:** workbench | **Icon:** `receipt-text`
- **Query:** `GET /api/v1/expenses/claims` | **Read permission:** `expenses.m35-p01.read`
- **Roles:** EMPLOYEE, DRIVER, BRANCH_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** employee (`employee`, authorized_reference_or_display), branch (`branch`, authorized_reference_or_display), trip (`trip`, authorized_reference_or_display), cost centre (`cost_centre`, money_or_quantity_by_context), category (`category`, domain_enum_or_reference), date (`date`, date_or_time_or_range_by_context), currency (`currency`, bounded_text_or_domain_specific_value), amount (`amount`, money_or_quantity_by_context), receipt (`receipt`, authorized_document_reference_or_display), description (`description`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Draft | `POST /api/v1/expenses/claims/commands/draft` | BRANCH_MANAGER, DRIVER, EMPLOYEE | `expenses.m35-p01.draft` | Per applicable risk/threshold |
| submit | `POST /api/v1/expenses/claims/commands/submit` | BRANCH_MANAGER, DRIVER, EMPLOYEE | `expenses.m35-p01.submit` | Per applicable risk/threshold |
| withdraw | `POST /api/v1/expenses/claims/commands/withdraw` | BRANCH_MANAGER, DRIVER, EMPLOYEE | `expenses.m35-p01.withdraw` | Per applicable risk/threshold |
| request correction | `POST /api/v1/expenses/claims/commands/request-correction` | BRANCH_MANAGER, DRIVER, EMPLOYEE | `expenses.m35-p01.request-correction` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M35-P02 — Trip advances and petty cash

- **Route:** `/erp/expenses/advances` | **Type:** workbench | **Icon:** `receipt-text`
- **Query:** `GET /api/v1/expenses/advances` | **Read permission:** `expenses.m35-p02.read`
- **Roles:** DRIVER, BRANCH_MANAGER, FINANCE_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** employee (`employee`, authorized_reference_or_display), trip (`trip`, authorized_reference_or_display), requested amount (`requested_amount`, money_or_quantity_by_context), approved limit (`approved_limit`, money_or_quantity_by_context), issued amount (`issued_amount`, money_or_quantity_by_context), receipts (`receipts`, authorized_document_reference_or_display), unspent balance (`unspent_balance`, money_or_quantity_by_context), due date (`due_date`, date_or_time_or_range_by_context)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Request | `POST /api/v1/expenses/advances/commands/request` | BRANCH_MANAGER, DRIVER, FINANCE_MANAGER | `expenses.m35-p02.request` | Per applicable risk/threshold |
| approve | `POST /api/v1/expenses/advances/commands/approve` | BRANCH_MANAGER, FINANCE_MANAGER | `expenses.m35-p02.approve` | Required |
| issue | `POST /api/v1/expenses/advances/commands/issue` | BRANCH_MANAGER, FINANCE_MANAGER | `expenses.m35-p02.issue` | Per applicable risk/threshold |
| liquidate | `POST /api/v1/expenses/advances/commands/liquidate` | BRANCH_MANAGER, DRIVER, FINANCE_MANAGER | `expenses.m35-p02.liquidate` | Per applicable risk/threshold |
| return balance | `POST /api/v1/expenses/advances/commands/return-balance` | BRANCH_MANAGER, DRIVER, FINANCE_MANAGER | `expenses.m35-p02.return-balance` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M35-P03 — Expense review and reimbursement

- **Route:** `/erp/expenses/approvals` | **Type:** workbench | **Icon:** `receipt-text`
- **Query:** `GET /api/v1/expenses/approvals` | **Read permission:** `expenses.m35-p03.read`
- **Roles:** FINANCE_MANAGER, ACCOUNTANT, BRANCH_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** claim (`claim`, bounded_text_or_domain_specific_value), receipt (`receipt`, authorized_document_reference_or_display), policy limit (`policy_limit`, authorized_reference_or_display), budget (`budget`, money_or_quantity_by_context), duplicate warning (`duplicate_warning`, bounded_text_or_domain_specific_value), approver (`approver`, authorized_reference_or_display), reason (`reason`, bounded_text_or_domain_specific_value), payment status (`payment_status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Review | `POST /api/v1/expenses/approvals/commands/review` | ACCOUNTANT, BRANCH_MANAGER, FINANCE_MANAGER | `expenses.m35-p03.review` | Per applicable risk/threshold |
| approve/reject | `POST /api/v1/expenses/approvals/commands/approve-reject` | BRANCH_MANAGER, FINANCE_MANAGER | `expenses.m35-p03.approve-reject` | Required |
| post liability | `POST /api/v1/expenses/approvals/commands/post-liability` | ACCOUNTANT, FINANCE_MANAGER | `expenses.m35-p03.post-liability` | Per applicable risk/threshold |
| reimburse | `POST /api/v1/expenses/approvals/commands/reimburse` | ACCOUNTANT, FINANCE_MANAGER | `expenses.m35-p03.reimburse` | Per applicable risk/threshold |
| reconcile | `POST /api/v1/expenses/approvals/commands/reconcile` | ACCOUNTANT, BRANCH_MANAGER, FINANCE_MANAGER | `expenses.m35-p03.reconcile` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `expenses.expense_claim` | `employee_id:uuid`, `branch_id:uuid`, `trip_id:uuid`, `cost_center_id:uuid`, `currency:char3`, `total_minor:bigint`, `status:enum` |
| `expenses.expense_line` | `claim_id:uuid`, `category:text`, `expense_date:date`, `amount_minor:bigint`, `tax_minor:bigint`, `receipt_object_id:uuid` |
| `expenses.cash_advance` | `employee_id:uuid`, `trip_id:uuid`, `issued_minor:bigint`, `due_date:date`, `status:enum` |
| `expenses.advance_settlement` | `advance_id:uuid`, `claim_id:uuid`, `returned_minor:bigint`, `approved_by:uuid`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M35-W01 — Expense and advance settlement

1. Submit claim with evidence
2. check duplicate, policy and budget
3. independent review
4. post approved liability or apply against advance
5. reimburse/return cash through treasury or cashier
6. reconcile and close

**State model:** `DRAFT>SUBMITTED>APPROVED>POSTED>PAID/SETTLED; REJECTED`

**Hard rules:** Advance is receivable until liquidation; no duplicate receipt payment; no self-approval; denied expense does not disappear from audit.

**Events:** `expense.approved`, `expense.posted`, `advance.settled`

#### Required reports

- Expense by trip/branch/category
- outstanding advances
- reimbursement aging
- policy violations
- receipt exceptions

#### Acceptance tests

- **M35-T01:** Duplicate receipt flagged
- **M35-T02:** advance balance cannot settle twice
- **M35-T03:** unapproved claim not posted
- **M35-T04:** trip advance repayment balances journal

---

### M36 — Budgeting and expenditure control

**Module key:** `budgets` | **Lucide icon:** `chart-pie`

Fiscal budgets by cost centre, branch and account; approval, commitments, available budget, reallocations, forecast and variance

**Eligible roles:** ACCOUNTANT, BRANCH_MANAGER, FINANCE_MANAGER, HQ_EXEC

**Business dependencies:** M02, M32

#### Pages, features, forms and actions

##### M36-P01 — Budget versions

- **Route:** `/erp/budgets/budgets` | **Type:** editor | **Icon:** `chart-pie`
- **Query:** `GET /api/v1/budgets/budgets` | **Read permission:** `budgets.m36-p01.read`
- **Roles:** FINANCE_MANAGER, HQ_EXEC
- **Shell:** Shared editor contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** fiscal year (`fiscal_year`, bounded_text_or_domain_specific_value), branch (`branch`, authorized_reference_or_display), cost centre (`cost_centre`, money_or_quantity_by_context), account (`account`, decimal_or_integer_with_unit), period (`period`, date_or_time_or_range_by_context), planned amount (`planned_amount`, money_or_quantity_by_context), scenario (`scenario`, bounded_text_or_domain_specific_value), version (`version`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create | `POST /api/v1/budgets/budgets/commands/create` | FINANCE_MANAGER | `budgets.m36-p01.create` | Per applicable risk/threshold |
| clone | `POST /api/v1/budgets/budgets/commands/clone` | FINANCE_MANAGER | `budgets.m36-p01.clone` | Per applicable risk/threshold |
| submit | `POST /api/v1/budgets/budgets/commands/submit` | FINANCE_MANAGER | `budgets.m36-p01.submit` | Per applicable risk/threshold |
| approve | `POST /api/v1/budgets/budgets/commands/approve` | FINANCE_MANAGER, HQ_EXEC | `budgets.m36-p01.approve` | Required |
| publish | `POST /api/v1/budgets/budgets/commands/publish` | FINANCE_MANAGER | `budgets.m36-p01.publish` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M36-P02 — Commitment control

- **Route:** `/erp/budgets/commitments` | **Type:** workbench | **Icon:** `chart-pie`
- **Query:** `GET /api/v1/budgets/commitments` | **Read permission:** `budgets.m36-p02.read`
- **Roles:** FINANCE_MANAGER, BRANCH_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** source requisition/expense (`source_requisition_expense`, bounded_text_or_domain_specific_value), amount (`amount`, money_or_quantity_by_context), budget line (`budget_line`, money_or_quantity_by_context), available amount (`available_amount`, money_or_quantity_by_context), expiry (`expiry`, date_or_time_or_range_by_context), override approval (`override_approval`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Reserve | `POST /api/v1/budgets/commitments/commands/reserve` | BRANCH_MANAGER, FINANCE_MANAGER | `budgets.m36-p02.reserve` | Per applicable risk/threshold |
| release | `POST /api/v1/budgets/commitments/commands/release` | BRANCH_MANAGER, FINANCE_MANAGER | `budgets.m36-p02.release` | Per applicable risk/threshold |
| consume | `POST /api/v1/budgets/commitments/commands/consume` | BRANCH_MANAGER, FINANCE_MANAGER | `budgets.m36-p02.consume` | Per applicable risk/threshold |
| request exception | `POST /api/v1/budgets/commitments/commands/request-exception` | BRANCH_MANAGER, FINANCE_MANAGER | `budgets.m36-p02.request-exception` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M36-P03 — Budget variance and revisions

- **Route:** `/erp/budgets/variances` | **Type:** report | **Icon:** `chart-pie`
- **Query:** `GET /api/v1/budgets/variances` | **Read permission:** `budgets.m36-p03.read`
- **Roles:** FINANCE_MANAGER, HQ_EXEC, BRANCH_MANAGER
- **Shell:** Shared report contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** period (`period`, date_or_time_or_range_by_context), branch (`branch`, authorized_reference_or_display), cost centre (`cost_centre`, money_or_quantity_by_context), budget (`budget`, money_or_quantity_by_context), actual (`actual`, bounded_text_or_domain_specific_value), commitment (`commitment`, bounded_text_or_domain_specific_value), forecast (`forecast`, bounded_text_or_domain_specific_value), variance (`variance`, money_or_quantity_by_context), reason (`reason`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Review | `POST /api/v1/budgets/variances/commands/review` | BRANCH_MANAGER, FINANCE_MANAGER | `budgets.m36-p03.review` | Per applicable risk/threshold |
| drill down | `GET /api/v1/budgets/variances/queries/drill-down` | BRANCH_MANAGER, FINANCE_MANAGER, HQ_EXEC | `budgets.m36-p03.drill-down` | Per applicable risk/threshold |
| propose reallocation | `POST /api/v1/budgets/variances/commands/propose-reallocation` | BRANCH_MANAGER, FINANCE_MANAGER | `budgets.m36-p03.propose-reallocation` | Per applicable risk/threshold |
| approve revision | `POST /api/v1/budgets/variances/commands/approve-revision` | FINANCE_MANAGER, HQ_EXEC | `budgets.m36-p03.approve-revision` | Required |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `budgets.budget_version` | `fiscal_year:int`, `version:int`, `scenario:text`, `approved_by:uuid`, `status:enum` |
| `budgets.budget_line` | `budget_id:uuid`, `period_id:uuid`, `branch_id:uuid`, `cost_center_id:uuid`, `account_id:uuid`, `amount_minor:bigint` |
| `budgets.budget_commitment` | `budget_line_id:uuid`, `source_type:enum`, `source_id:uuid`, `amount_minor:bigint`, `status:enum` |
| `budgets.budget_revision` | `budget_id:uuid`, `reason:text`, `approved_by:uuid`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M36-W01 — Budget and control

1. Draft period/account allocation
2. approve version
3. on requisition reserve commitment under row lock
4. consume on posting or release on cancellation
5. compare actual plus commitments to budget
6. approve revision by new version

**State model:** `DRAFT>APPROVED>ACTIVE>SUPERSEDED; commitment RESERVED>CONSUMED/RELEASED`

**Hard rules:** Budget controls never change historical posted actuals; hard/soft limits approved per category; no self-approval of override.

**Events:** `budget.published`, `budget.commitment.reserved`, `budget.revised`

#### Required reports

- Budget vs actual
- available budget
- commitments
- forecast variance
- override history

#### Acceptance tests

- **M36-T01:** Concurrent commitments cannot exceed hard cap
- **M36-T02:** cancelled PO releases unused commitment
- **M36-T03:** revisions retain previous snapshot
- **M36-T04:** actual ties to GL

---

### M37 — Fixed assets and depreciation

**Module key:** `assets` | **Lucide icon:** `building`

Vehicles, equipment, computers, furniture, acquisition, capitalization, transfers, depreciation, impairment, physical verification, disposal and register

**Eligible roles:** ACCOUNTANT, AUDITOR, BRANCH_MANAGER, FINANCE_MANAGER, FLEET_MANAGER

**Business dependencies:** M05, M28, M32

#### Pages, features, forms and actions

##### M37-P01 — Asset register

- **Route:** `/erp/assets/assets` | **Type:** registry | **Icon:** `building`
- **Query:** `GET /api/v1/assets/assets` | **Read permission:** `assets.m37-p01.read`
- **Roles:** ACCOUNTANT, FINANCE_MANAGER, FLEET_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** asset tag (`asset_tag`, bounded_text_or_domain_specific_value), class (`class`, domain_enum_or_reference), acquisition date (`acquisition_date`, date_or_time_or_range_by_context), cost (`cost`, money_or_quantity_by_context), location (`location`, geospatial_or_location), custodian (`custodian`, bounded_text_or_domain_specific_value), useful life (`useful_life`, bounded_text_or_domain_specific_value), residual value (`residual_value`, money_or_quantity_by_context), method (`method`, domain_enum_or_reference), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Register | `POST /api/v1/assets/assets/commands/register` | ACCOUNTANT, FINANCE_MANAGER, FLEET_MANAGER | `assets.m37-p01.register` | Per applicable risk/threshold |
| capitalize | `POST /api/v1/assets/assets/commands/capitalize` | ACCOUNTANT, FINANCE_MANAGER | `assets.m37-p01.capitalize` | Per applicable risk/threshold |
| assign | `POST /api/v1/assets/assets/commands/assign` | ACCOUNTANT, FINANCE_MANAGER, FLEET_MANAGER | `assets.m37-p01.assign` | Per applicable risk/threshold |
| transfer | `POST /api/v1/assets/assets/commands/transfer` | ACCOUNTANT, FINANCE_MANAGER, FLEET_MANAGER | `assets.m37-p01.transfer` | Per applicable risk/threshold |
| tag | `POST /api/v1/assets/assets/commands/tag` | ACCOUNTANT, FINANCE_MANAGER, FLEET_MANAGER | `assets.m37-p01.tag` | Per applicable risk/threshold |
| retire | `POST /api/v1/assets/assets/commands/retire` | ACCOUNTANT, FINANCE_MANAGER, FLEET_MANAGER | `assets.m37-p01.retire` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M37-P02 — Depreciation runs

- **Route:** `/erp/assets/depreciation` | **Type:** workbench | **Icon:** `building`
- **Query:** `GET /api/v1/assets/depreciation` | **Read permission:** `assets.m37-p02.read`
- **Roles:** ACCOUNTANT, FINANCE_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** period (`period`, date_or_time_or_range_by_context), asset class (`asset_class`, domain_enum_or_reference), method (`method`, domain_enum_or_reference), opening carrying value (`opening_carrying_value`, money_or_quantity_by_context), depreciation (`depreciation`, bounded_text_or_domain_specific_value), closing value (`closing_value`, money_or_quantity_by_context), exception (`exception`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Calculate | `POST /api/v1/assets/depreciation/commands/calculate` | ACCOUNTANT, FINANCE_MANAGER | `assets.m37-p02.calculate` | Per applicable risk/threshold |
| review | `POST /api/v1/assets/depreciation/commands/review` | ACCOUNTANT, FINANCE_MANAGER | `assets.m37-p02.review` | Per applicable risk/threshold |
| approve | `POST /api/v1/assets/depreciation/commands/approve` | FINANCE_MANAGER | `assets.m37-p02.approve` | Required |
| post | `POST /api/v1/assets/depreciation/commands/post` | FINANCE_MANAGER | `assets.m37-p02.post` | Per applicable risk/threshold |
| reverse via adjustment | `POST /api/v1/assets/depreciation/commands/reverse-via-adjustment` | ACCOUNTANT, FINANCE_MANAGER | `assets.m37-p02.reverse-via-adjustment` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M37-P03 — Asset verification and disposal

- **Route:** `/erp/assets/verification` | **Type:** workbench | **Icon:** `building`
- **Query:** `GET /api/v1/assets/verification` | **Read permission:** `assets.m37-p03.read`
- **Roles:** BRANCH_MANAGER, ACCOUNTANT, FINANCE_MANAGER, AUDITOR
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** asset (`asset`, bounded_text_or_domain_specific_value), location (`location`, geospatial_or_location), physical condition (`physical_condition`, domain_enum_or_reference), count (`count`, decimal_or_integer_with_unit), disposal method (`disposal_method`, domain_enum_or_reference), proceeds (`proceeds`, bounded_text_or_domain_specific_value), approval (`approval`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Verify | `POST /api/v1/assets/verification/commands/verify` | ACCOUNTANT, BRANCH_MANAGER, FINANCE_MANAGER | `assets.m37-p03.verify` | Per applicable risk/threshold |
| investigate | `POST /api/v1/assets/verification/commands/investigate` | ACCOUNTANT, BRANCH_MANAGER, FINANCE_MANAGER | `assets.m37-p03.investigate` | Per applicable risk/threshold |
| request impairment/disposal | `POST /api/v1/assets/verification/commands/request-impairment-disposal` | ACCOUNTANT, BRANCH_MANAGER, FINANCE_MANAGER | `assets.m37-p03.request-impairment-disposal` | Per applicable risk/threshold |
| approve | `POST /api/v1/assets/verification/commands/approve` | FINANCE_MANAGER | `assets.m37-p03.approve` | Required |
| post | `POST /api/v1/assets/verification/commands/post` | FINANCE_MANAGER | `assets.m37-p03.post` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `assets.fixed_asset` | `tag:text`, `asset_class:text`, `branch_id:uuid`, `custodian_id:uuid`, `acquired_on:date`, `cost_minor:bigint`, `residual_minor:bigint`, `useful_life_months:int`, `method:enum`, `status:enum` |
| `assets.asset_movement` | `asset_id:uuid`, `from_branch_id:uuid`, `to_branch_id:uuid`, `approved_by:uuid`, `effective_date:date`, `status:enum` |
| `assets.depreciation_run` | `period_id:uuid`, `method_version:text`, `approved_by:uuid`, `status:enum` |
| `assets.depreciation_line` | `run_id:uuid`, `asset_id:uuid`, `amount_minor:bigint`, `carrying_minor:bigint` |
| `assets.asset_disposal` | `asset_id:uuid`, `disposal_date:date`, `proceeds_minor:bigint`, `reason:text`, `approved_by:uuid`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M37-W01 — Asset lifecycle

1. Receive approved acquisition
2. capitalize eligible costs
3. assign custodian and tag
4. calculate and independently approve depreciation per policy
5. verify periodically
6. approve transfer/impairment/disposal
7. post accounting entries and retire

**State model:** `DRAFT>CAPITALIZED>ACTIVE>IMPAIRED/HELD_FOR_DISPOSAL>DISPOSED`

**Hard rules:** Do not depreciate below approved residual; no double capitalization from PO; disposal of active vehicle requires fleet clearance.

**Events:** `asset.capitalized`, `asset.depreciated`, `asset.disposed`

#### Required reports

- Asset register
- depreciation schedule
- net book value
- asset location
- disposal gains/losses
- verification exceptions

#### Acceptance tests

- **M37-T01:** Duplicate period depreciation blocked
- **M37-T02:** retired asset not depreciated after disposal
- **M37-T03:** asset carrying value matches GL
- **M37-T04:** active trip vehicle disposal blocked

---

### M38 — Insurance policies and claims

**Module key:** `insurance` | **Lucide icon:** `shield-check`

Vehicle, passenger, cargo and liability policies, coverage schedules, premiums, certificates, renewals, accident/parcel claims and settlement tracking

**Eligible roles:** CLAIMS_OFFICER, FINANCE_MANAGER, FLEET_MANAGER, SAFETY_OFFICER

**Business dependencies:** M05, M16, M39, M32

#### Pages, features, forms and actions

##### M38-P01 — Insurance policy register

- **Route:** `/erp/insurance/policies` | **Type:** registry | **Icon:** `shield-check`
- **Query:** `GET /api/v1/insurance/policies` | **Read permission:** `insurance.m38-p01.read`
- **Roles:** CLAIMS_OFFICER, FLEET_MANAGER, FINANCE_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** insurer (`insurer`, bounded_text_or_domain_specific_value), policy number (`policy_number`, authorized_reference_or_display), coverage type (`coverage_type`, domain_enum_or_reference), insured vehicles/risks (`insured_vehicles_risks`, authorized_reference_or_display), limits (`limits`, money_or_quantity_by_context), deductible (`deductible`, bounded_text_or_domain_specific_value), start/end (`start_end`, date_or_time_or_range_by_context), premium (`premium`, money_or_quantity_by_context), certificate (`certificate`, authorized_document_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create | `POST /api/v1/insurance/policies/commands/create` | CLAIMS_OFFICER, FINANCE_MANAGER, FLEET_MANAGER | `insurance.m38-p01.create` | Per applicable risk/threshold |
| verify | `POST /api/v1/insurance/policies/commands/verify` | CLAIMS_OFFICER, FINANCE_MANAGER, FLEET_MANAGER | `insurance.m38-p01.verify` | Per applicable risk/threshold |
| approve | `POST /api/v1/insurance/policies/commands/approve` | FINANCE_MANAGER, FLEET_MANAGER, SAFETY_OFFICER | `insurance.m38-p01.approve` | Required |
| renew | `POST /api/v1/insurance/policies/commands/renew` | CLAIMS_OFFICER, FINANCE_MANAGER, FLEET_MANAGER | `insurance.m38-p01.renew` | Per applicable risk/threshold |
| expire | `POST /api/v1/insurance/policies/commands/expire` | CLAIMS_OFFICER, FINANCE_MANAGER, FLEET_MANAGER | `insurance.m38-p01.expire` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M38-P02 — Coverage and renewal desk

- **Route:** `/erp/insurance/coverage` | **Type:** workbench | **Icon:** `shield-check`
- **Query:** `GET /api/v1/insurance/coverage` | **Read permission:** `insurance.m38-p02.read`
- **Roles:** FLEET_MANAGER, SAFETY_OFFICER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** vehicle/subject (`vehicle_subject`, authorized_reference_or_display), required coverage (`required_coverage`, bounded_text_or_domain_specific_value), current policy (`current_policy`, authorized_reference_or_display), expiry (`expiry`, date_or_time_or_range_by_context), verification (`verification`, bounded_text_or_domain_specific_value), missing evidence (`missing_evidence`, authorized_document_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Inspect coverage | `GET /api/v1/insurance/coverage/queries/inspect-coverage` | FLEET_MANAGER, SAFETY_OFFICER | `insurance.m38-p02.inspect-coverage` | Per applicable risk/threshold |
| request renewal | `POST /api/v1/insurance/coverage/commands/request-renewal` | FLEET_MANAGER, SAFETY_OFFICER | `insurance.m38-p02.request-renewal` | Per applicable risk/threshold |
| issue safety block | `POST /api/v1/insurance/coverage/commands/issue-safety-block` | FLEET_MANAGER, SAFETY_OFFICER | `insurance.m38-p02.issue-safety-block` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M38-P03 — Insurance claims

- **Route:** `/erp/insurance/claims` | **Type:** workbench | **Icon:** `shield-check`
- **Query:** `GET /api/v1/insurance/claims` | **Read permission:** `insurance.m38-p03.read`
- **Roles:** CLAIMS_OFFICER, FINANCE_MANAGER, SAFETY_OFFICER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** incident/shipment (`incident_shipment`, authorized_reference_or_display), policy (`policy`, authorized_reference_or_display), claim amount (`claim_amount`, money_or_quantity_by_context), documents (`documents`, authorized_document_reference_or_display), insurer reference (`insurer_reference`, authorized_reference_or_display), decision (`decision`, domain_enum_or_reference), settlement (`settlement`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Open | `POST /api/v1/insurance/claims/commands/open` | CLAIMS_OFFICER, FINANCE_MANAGER, SAFETY_OFFICER | `insurance.m38-p03.open` | Per applicable risk/threshold |
| submit | `POST /api/v1/insurance/claims/commands/submit` | CLAIMS_OFFICER, FINANCE_MANAGER, SAFETY_OFFICER | `insurance.m38-p03.submit` | Per applicable risk/threshold |
| track | `GET /api/v1/insurance/claims/queries/track` | CLAIMS_OFFICER, FINANCE_MANAGER, SAFETY_OFFICER | `insurance.m38-p03.track` | Per applicable risk/threshold |
| review offer | `POST /api/v1/insurance/claims/commands/review-offer` | CLAIMS_OFFICER, FINANCE_MANAGER, SAFETY_OFFICER | `insurance.m38-p03.review-offer` | Per applicable risk/threshold |
| reconcile settlement | `POST /api/v1/insurance/claims/commands/reconcile-settlement` | FINANCE_MANAGER | `insurance.m38-p03.reconcile-settlement` | Per applicable risk/threshold |
| close | `POST /api/v1/insurance/claims/commands/close` | CLAIMS_OFFICER, FINANCE_MANAGER, SAFETY_OFFICER | `insurance.m38-p03.close` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `insurance.insurance_policy` | `policy_no:text`, `insurer:text`, `coverage_type:enum`, `valid_from:date`, `valid_to:date`, `premium_minor:bigint`, `coverage_limit_minor:bigint`, `deductible_minor:bigint`, `verification_status:enum`, `status:enum` |
| `insurance.insurance_coverage` | `policy_id:uuid`, `subject_type:enum`, `subject_id:uuid`, `coverage_code:text`, `status:enum` |
| `insurance.insurance_claim` | `policy_id:uuid`, `source_type:enum`, `source_id:uuid`, `claim_minor:bigint`, `insurer_reference:text`, `settled_minor:bigint`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M38-W01 — Insurance coverage and claims

1. Verify policy/certificate and insured subjects
2. approve coverage
3. monitor renewal deadlines and enforce mandatory cover
4. open incident claim with evidence
5. submit and track insurer decision
6. record confirmed settlement
7. reconcile accounting

**State model:** `DRAFT>VERIFIED>ACTIVE>EXPIRED/CANCELLED; claim OPEN>SUBMITTED>ASSESSING>ACCEPTED/REJECTED>SETTLED`

**Hard rules:** Do not assume policy covers all risks; legally required coverage must be verified; no automatic promise of compensation to passenger.

**Events:** `insurance.policy.activated`, `insurance.coverage.expired`, `insurance.claim.settled`

#### Required reports

- Coverage expiry
- uninsured vehicles
- premiums
- open claims
- claim recovery aging

#### Acceptance tests

- **M38-T01:** Expired mandatory coverage blocks dispatch
- **M38-T02:** unverified policy not counted
- **M38-T03:** duplicate insurer settlement rejected
- **M38-T04:** claim amount tracks actual confirmed recovery

---

### M39 — Safety, incidents and emergency management

**Module key:** `safety` | **Lucide icon:** `siren`

Pretrip and periodic safety audits, accident/breakdown reporting, emergency contact workflows, passenger accountability, incident evidence, root cause and corrective actions

**Eligible roles:** BRANCH_MANAGER, CONDUCTOR, DISPATCHER, DRIVER, FLEET_MANAGER, HQ_EXEC, SAFETY_OFFICER

**Business dependencies:** M04, M05, M11, M21, M23, M25, M38

#### Pages, features, forms and actions

##### M39-P01 — Incident register

- **Route:** `/erp/safety/incidents` | **Type:** registry | **Icon:** `siren`
- **Query:** `GET /api/v1/safety/incidents` | **Read permission:** `safety.m39-p01.read`
- **Roles:** DRIVER, CONDUCTOR, SAFETY_OFFICER, DISPATCHER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** incident type (`incident_type`, domain_enum_or_reference), severity (`severity`, domain_enum_or_reference), trip (`trip`, authorized_reference_or_display), vehicle (`vehicle`, authorized_reference_or_display), location (`location`, geospatial_or_location), time (`time`, date_or_time_or_range_by_context), reported by (`reported_by`, bounded_text_or_domain_specific_value), restricted casualty information (`restricted_casualty_information`, bounded_text_or_domain_specific_value), operational status (`operational_status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Report | `POST /api/v1/safety/incidents/commands/report` | CONDUCTOR, DISPATCHER, DRIVER, SAFETY_OFFICER | `safety.m39-p01.report` | Per applicable risk/threshold |
| triage | `POST /api/v1/safety/incidents/commands/triage` | CONDUCTOR, DISPATCHER, DRIVER, SAFETY_OFFICER | `safety.m39-p01.triage` | Per applicable risk/threshold |
| escalate | `POST /api/v1/safety/incidents/commands/escalate` | CONDUCTOR, DISPATCHER, DRIVER, SAFETY_OFFICER | `safety.m39-p01.escalate` | Per applicable risk/threshold |
| assign investigator | `POST /api/v1/safety/incidents/commands/assign-investigator` | CONDUCTOR, DISPATCHER, DRIVER, SAFETY_OFFICER | `safety.m39-p01.assign-investigator` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M39-P02 — Emergency response workbench

- **Route:** `/erp/safety/incidents/:id` | **Type:** detail | **Icon:** `siren`
- **Query:** `GET /api/v1/safety/incidents/{id}` | **Read permission:** `safety.m39-p02.read`
- **Roles:** SAFETY_OFFICER, DISPATCHER, BRANCH_MANAGER
- **Shell:** Shared detail contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** incident (`incident`, bounded_text_or_domain_specific_value), severity (`severity`, domain_enum_or_reference), contact protocol (`contact_protocol`, bounded_text_or_domain_specific_value), manifest reference (`manifest_reference`, authorized_reference_or_display), people accounted for (`people_accounted_for`, decimal_or_integer_with_unit), actions (`actions`, bounded_text_or_domain_specific_value), notifications (`notifications`, bounded_text_or_domain_specific_value), secure evidence (`secure_evidence`, authorized_document_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Call approved emergency contacts | `POST /api/v1/safety/incidents/{id}/commands/call-approved-emergency-contacts` | SAFETY_OFFICER | `safety.m39-p02.call-approved-emergency-contacts` | Required |
| record response | `POST /api/v1/safety/incidents/{id}/commands/record-response` | BRANCH_MANAGER, DISPATCHER, SAFETY_OFFICER | `safety.m39-p02.record-response` | Per applicable risk/threshold |
| suspend trip | `POST /api/v1/safety/incidents/{id}/commands/suspend-trip` | BRANCH_MANAGER, DISPATCHER, SAFETY_OFFICER | `safety.m39-p02.suspend-trip` | Per applicable risk/threshold |
| request assistance | `POST /api/v1/safety/incidents/{id}/commands/request-assistance` | BRANCH_MANAGER, DISPATCHER, SAFETY_OFFICER | `safety.m39-p02.request-assistance` | Per applicable risk/threshold |
| log handover | `POST /api/v1/safety/incidents/{id}/commands/log-handover` | BRANCH_MANAGER, DISPATCHER, SAFETY_OFFICER | `safety.m39-p02.log-handover` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M39-P03 — Safety inspection and corrective actions

- **Route:** `/erp/safety/audits` | **Type:** workbench | **Icon:** `siren`
- **Query:** `GET /api/v1/safety/audits` | **Read permission:** `safety.m39-p03.read`
- **Roles:** SAFETY_OFFICER, FLEET_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** inspection type (`inspection_type`, domain_enum_or_reference), vehicle/terminal (`vehicle_terminal`, authorized_reference_or_display), findings (`findings`, bounded_text_or_domain_specific_value), severity (`severity`, domain_enum_or_reference), owner (`owner`, authorized_reference_or_display), due date (`due_date`, date_or_time_or_range_by_context), verification (`verification`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Inspect | `POST /api/v1/safety/audits/commands/inspect` | FLEET_MANAGER, SAFETY_OFFICER | `safety.m39-p03.inspect` | Per applicable risk/threshold |
| block unsafe resource | `POST /api/v1/safety/audits/commands/block-unsafe-resource` | FLEET_MANAGER, SAFETY_OFFICER | `safety.m39-p03.block-unsafe-resource` | Per applicable risk/threshold |
| assign correction | `POST /api/v1/safety/audits/commands/assign-correction` | FLEET_MANAGER, SAFETY_OFFICER | `safety.m39-p03.assign-correction` | Per applicable risk/threshold |
| verify | `POST /api/v1/safety/audits/commands/verify` | FLEET_MANAGER, SAFETY_OFFICER | `safety.m39-p03.verify` | Per applicable risk/threshold |
| close | `POST /api/v1/safety/audits/commands/close` | SAFETY_OFFICER | `safety.m39-p03.close` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `safety.safety_incident` | `trip_id:uuid`, `vehicle_id:uuid`, `incident_type:enum`, `severity:enum`, `occurred_at:timestamptz`, `location:geography`, `restricted_summary:bytea`, `status:enum` |
| `safety.incident_action` | `incident_id:uuid`, `action_type:enum`, `actor_id:uuid`, `occurred_at:timestamptz`, `restricted_notes:bytea` |
| `safety.safety_inspection` | `subject_type:enum`, `subject_id:uuid`, `template_version:text`, `inspected_by:uuid`, `findings:jsonb`, `status:enum` |
| `safety.corrective_action` | `source_type:enum`, `source_id:uuid`, `owner_id:uuid`, `due_at:timestamptz`, `severity:enum`, `verification:text`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M39-W01 — Respond to incident

1. Crew reports or dispatcher detects alert
2. classify and initiate approved emergency protocol
3. prioritize human safety and contact authorities as required
4. account for passengers using restricted manifest
5. stop unsafe resource
6. preserve evidence
7. investigate and verify corrective actions
8. authorize recovery

**State model:** `REPORTED>TRIAGED>RESPONDING>STABILIZED>INVESTIGATING>RESOLVED`

**Hard rules:** ERP never replaces emergency services; no unsafe instructions while driving; do not disclose casualty details publicly; notification and authority requirements externally approved.

**Events:** `safety.incident.raised`, `safety.resource.blocked`, `safety.action.closed`

#### Required reports

- Incident trends
- critical actions overdue
- inspection compliance
- response times
- recurrence
- restricted incident export audit

#### Acceptance tests

- **M39-T01:** Critical incident blocks unsafe vehicle
- **M39-T02:** driver UI avoids interaction while moving
- **M39-T03:** unauthorized incident evidence denied
- **M39-T04:** closure requires verified corrective action

---

### M40 — Regulatory compliance and policy register

**Module key:** `compliance` | **Lucide icon:** `file-check`

Obligations, permits, licences, inspection deadlines, approved policy packs, privacy retention, reporting calendar, evidence and compliance signoff

**Eligible roles:** AUDITOR, COMPLIANCE_OFFICER, FINANCE_MANAGER, HQ_ADMIN, HR_MANAGER, SAFETY_OFFICER

**Business dependencies:** M02, M05, M23, M29, M32, M38, M45

#### Pages, features, forms and actions

##### M40-P01 — Obligation and legal register

- **Route:** `/erp/compliance/obligations` | **Type:** registry | **Icon:** `file-check`
- **Query:** `GET /api/v1/compliance/obligations` | **Read permission:** `compliance.m40-p01.read`
- **Roles:** COMPLIANCE_OFFICER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** jurisdiction (`jurisdiction`, bounded_text_or_domain_specific_value), authority (`authority`, bounded_text_or_domain_specific_value), law/source (`law_source`, bounded_text_or_domain_specific_value), applicability (`applicability`, bounded_text_or_domain_specific_value), owner (`owner`, authorized_reference_or_display), deadline (`deadline`, bounded_text_or_domain_specific_value), evidence (`evidence`, authorized_document_reference_or_display), mandatory flag (`mandatory_flag`, bounded_text_or_domain_specific_value), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Add verified obligation | `POST /api/v1/compliance/obligations/commands/add-verified-obligation` | COMPLIANCE_OFFICER | `compliance.m40-p01.add-verified-obligation` | Per applicable risk/threshold |
| assign | `POST /api/v1/compliance/obligations/commands/assign` | COMPLIANCE_OFFICER | `compliance.m40-p01.assign` | Per applicable risk/threshold |
| review | `POST /api/v1/compliance/obligations/commands/review` | COMPLIANCE_OFFICER | `compliance.m40-p01.review` | Per applicable risk/threshold |
| supersede | `POST /api/v1/compliance/obligations/commands/supersede` | COMPLIANCE_OFFICER | `compliance.m40-p01.supersede` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M40-P02 — Permits and operating licences

- **Route:** `/erp/compliance/permits` | **Type:** workbench | **Icon:** `file-check`
- **Query:** `GET /api/v1/compliance/permits` | **Read permission:** `compliance.m40-p02.read`
- **Roles:** COMPLIANCE_OFFICER, SAFETY_OFFICER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** subject (`subject`, bounded_text_or_domain_specific_value), document type (`document_type`, authorized_document_reference_or_display), issuer (`issuer`, bounded_text_or_domain_specific_value), reference (`reference`, authorized_reference_or_display), validity (`validity`, bounded_text_or_domain_specific_value), verification (`verification`, bounded_text_or_domain_specific_value), expiry impact (`expiry_impact`, date_or_time_or_range_by_context)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Upload | `POST /api/v1/compliance/permits/commands/upload` | COMPLIANCE_OFFICER, SAFETY_OFFICER | `compliance.m40-p02.upload` | Per applicable risk/threshold |
| verify | `POST /api/v1/compliance/permits/commands/verify` | COMPLIANCE_OFFICER, SAFETY_OFFICER | `compliance.m40-p02.verify` | Per applicable risk/threshold |
| approve | `POST /api/v1/compliance/permits/commands/approve` | COMPLIANCE_OFFICER, SAFETY_OFFICER | `compliance.m40-p02.approve` | Required |
| renew | `POST /api/v1/compliance/permits/commands/renew` | COMPLIANCE_OFFICER, SAFETY_OFFICER | `compliance.m40-p02.renew` | Per applicable risk/threshold |
| suspend | `POST /api/v1/compliance/permits/commands/suspend` | COMPLIANCE_OFFICER, SAFETY_OFFICER | `compliance.m40-p02.suspend` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M40-P03 — Versioned policy configuration

- **Route:** `/erp/compliance/policy-packs` | **Type:** editor | **Icon:** `file-check`
- **Query:** `GET /api/v1/compliance/policy-packs` | **Read permission:** `compliance.m40-p03.read`
- **Roles:** COMPLIANCE_OFFICER, FINANCE_MANAGER, HR_MANAGER, SAFETY_OFFICER
- **Shell:** Shared editor contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** policy kind (`policy_kind`, authorized_reference_or_display), rule version (`rule_version`, bounded_text_or_domain_specific_value), source reference (`source_reference`, authorized_reference_or_display), effective dates (`effective_dates`, date_or_time_or_range_by_context), approval (`approval`, bounded_text_or_domain_specific_value), test fixtures (`test_fixtures`, bounded_text_or_domain_specific_value), activation (`activation`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Draft | `POST /api/v1/compliance/policy-packs/commands/draft` | COMPLIANCE_OFFICER, FINANCE_MANAGER, HR_MANAGER, SAFETY_OFFICER | `compliance.m40-p03.draft` | Per applicable risk/threshold |
| validate | `POST /api/v1/compliance/policy-packs/commands/validate` | COMPLIANCE_OFFICER, FINANCE_MANAGER, HR_MANAGER, SAFETY_OFFICER | `compliance.m40-p03.validate` | Per applicable risk/threshold |
| run scenario tests | `POST /api/v1/compliance/policy-packs/commands/run-scenario-tests` | COMPLIANCE_OFFICER, FINANCE_MANAGER, HR_MANAGER, SAFETY_OFFICER | `compliance.m40-p03.run-scenario-tests` | Per applicable risk/threshold |
| approve | `POST /api/v1/compliance/policy-packs/commands/approve` | COMPLIANCE_OFFICER, FINANCE_MANAGER, HR_MANAGER, SAFETY_OFFICER | `compliance.m40-p03.approve` | Required |
| activate | `POST /api/v1/compliance/policy-packs/commands/activate` | COMPLIANCE_OFFICER, FINANCE_MANAGER, HR_MANAGER, SAFETY_OFFICER | `compliance.m40-p03.activate` | Per applicable risk/threshold |
| roll forward | `POST /api/v1/compliance/policy-packs/commands/roll-forward` | COMPLIANCE_OFFICER, FINANCE_MANAGER, HR_MANAGER, SAFETY_OFFICER | `compliance.m40-p03.roll-forward` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M40-P04 — Reporting calendar and evidence

- **Route:** `/erp/compliance/filings` | **Type:** workbench | **Icon:** `file-check`
- **Query:** `GET /api/v1/compliance/filings` | **Read permission:** `compliance.m40-p04.read`
- **Roles:** COMPLIANCE_OFFICER, FINANCE_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** obligation (`obligation`, bounded_text_or_domain_specific_value), reporting period (`reporting_period`, date_or_time_or_range_by_context), deadline (`deadline`, bounded_text_or_domain_specific_value), report artifact (`report_artifact`, bounded_text_or_domain_specific_value), reviewer (`reviewer`, bounded_text_or_domain_specific_value), submission evidence (`submission_evidence`, authorized_document_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Generate draft | `POST /api/v1/compliance/filings/commands/generate-draft` | COMPLIANCE_OFFICER, FINANCE_MANAGER | `compliance.m40-p04.generate-draft` | Per applicable risk/threshold |
| review | `POST /api/v1/compliance/filings/commands/review` | COMPLIANCE_OFFICER, FINANCE_MANAGER | `compliance.m40-p04.review` | Per applicable risk/threshold |
| export | `GET /api/v1/compliance/filings/queries/export` | COMPLIANCE_OFFICER, FINANCE_MANAGER | `compliance.m40-p04.export` | Per applicable risk/threshold |
| record submission | `POST /api/v1/compliance/filings/commands/record-submission` | COMPLIANCE_OFFICER, FINANCE_MANAGER | `compliance.m40-p04.record-submission` | Per applicable risk/threshold |
| close | `POST /api/v1/compliance/filings/commands/close` | COMPLIANCE_OFFICER, FINANCE_MANAGER | `compliance.m40-p04.close` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `compliance.compliance_obligation` | `code:text`, `jurisdiction:text`, `authority:text`, `source_uri:text`, `applicability:text`, `owner_id:uuid`, `mandatory:bool`, `status:enum` |
| `compliance.permit` | `subject_type:enum`, `subject_id:uuid`, `permit_type:enum`, `issuer:text`, `reference:text`, `valid_from:date`, `valid_to:date`, `object_id:uuid`, `verified_at:timestamptz`, `status:enum` |
| `compliance.policy_pack` | `kind:enum`, `version:text`, `source_ref:text`, `configuration:jsonb`, `effective_from:timestamptz`, `approved_by:uuid`, `status:enum` |
| `compliance.filing` | `obligation_id:uuid`, `period_start:date`, `period_end:date`, `due_on:date`, `artifact_id:uuid`, `submission_proof_id:uuid`, `status:enum` |
| `compliance.policy_approval` | `policy_pack_id:uuid`, `reviewer_id:uuid`, `review_role:enum`, `decision:enum`, `decided_at:timestamptz`, `fixture_digest:text` |
| `compliance.retention_policy` | `classification:enum`, `purpose:text`, `rule_version:text`, `retention_expression:text`, `legal_basis:text`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M40-W01 — Approve and enforce legal rule

1. Identify verified applicable requirement
2. assign owner and evidence
3. draft effective-dated policy with test cases
4. competent operator/legal/finance/safety reviewer approves
5. activate
6. enforce hard blockers and monitor due dates
7. record actual submission proof

**State model:** `DRAFT>REVIEWED>APPROVED>ACTIVE>SUPERSEDED; filing DUE>PREPARED>REVIEWED>SUBMITTED>ACKNOWLEDGED`

**Hard rules:** Never fabricate permits, tax rules, statutory formats or authority integrations; mandatory missing or expired configuration blocks impacted production operation; draft exports not official submissions.

**Events:** `compliance.policy.activated`, `compliance.obligation.overdue`

#### Required reports

- Expiry calendar
- compliance matrix
- policy versions
- filing status
- missing evidence
- reviewer signoffs

#### Acceptance tests

- **M40-T01:** Unapproved policy cannot activate
- **M40-T02:** expired mandatory permit blocks operation
- **M40-T03:** draft report not labeled submitted
- **M40-T04:** historical transaction retains rule version

---

### M41 — Customer support, refunds and disputes

**Module key:** `support` | **Lucide icon:** `headset`

Omnichannel cases, complaints, lost property, ticket changes, refund requests, parcel claims, SLA, escalation, evidence and satisfaction

**Eligible roles:** BRANCH_MANAGER, CUSTOMER, CUSTOMER_SUPPORT, FINANCE_MANAGER, PARCEL_OFFICER

**Business dependencies:** M07, M08, M12, M16, M18

#### Pages, features, forms and actions

##### M41-P01 — Support inbox

- **Route:** `/erp/support/cases` | **Type:** workbench | **Icon:** `headset`
- **Query:** `GET /api/v1/support/cases` | **Read permission:** `support.m41-p01.read`
- **Roles:** CUSTOMER_SUPPORT, BRANCH_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** case number (`case_number`, bounded_text_or_domain_specific_value), channel (`channel`, domain_enum_or_reference), customer verification (`customer_verification`, authorized_reference_or_display), category (`category`, domain_enum_or_reference), priority (`priority`, domain_enum_or_reference), branch (`branch`, authorized_reference_or_display), assigned agent (`assigned_agent`, authorized_reference_or_display), SLA (`sla`, bounded_text_or_domain_specific_value), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create | `POST /api/v1/support/cases/commands/create` | BRANCH_MANAGER, CUSTOMER_SUPPORT | `support.m41-p01.create` | Per applicable risk/threshold |
| verify | `POST /api/v1/support/cases/commands/verify` | BRANCH_MANAGER, CUSTOMER_SUPPORT | `support.m41-p01.verify` | Per applicable risk/threshold |
| assign | `POST /api/v1/support/cases/commands/assign` | BRANCH_MANAGER, CUSTOMER_SUPPORT | `support.m41-p01.assign` | Per applicable risk/threshold |
| escalate | `POST /api/v1/support/cases/commands/escalate` | BRANCH_MANAGER, CUSTOMER_SUPPORT | `support.m41-p01.escalate` | Per applicable risk/threshold |
| merge duplicates | `POST /api/v1/support/cases/commands/merge-duplicates` | BRANCH_MANAGER, CUSTOMER_SUPPORT | `support.m41-p01.merge-duplicates` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M41-P02 — Case detail

- **Route:** `/erp/support/cases/:id` | **Type:** detail | **Icon:** `headset`
- **Query:** `GET /api/v1/support/cases/{id}` | **Read permission:** `support.m41-p02.read`
- **Roles:** CUSTOMER_SUPPORT, BRANCH_MANAGER, FINANCE_MANAGER
- **Shell:** Shared detail contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** source booking/parcel (`source_booking_parcel`, authorized_reference_or_display), conversation (`conversation`, bounded_text_or_domain_specific_value), evidence (`evidence`, authorized_document_reference_or_display), requested resolution (`requested_resolution`, bounded_text_or_domain_specific_value), policy (`policy`, authorized_reference_or_display), decision (`decision`, domain_enum_or_reference), approval (`approval`, bounded_text_or_domain_specific_value), customer notice (`customer_notice`, authorized_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Respond | `POST /api/v1/support/cases/{id}/commands/respond` | BRANCH_MANAGER, CUSTOMER_SUPPORT, FINANCE_MANAGER | `support.m41-p02.respond` | Per applicable risk/threshold |
| request proof | `POST /api/v1/support/cases/{id}/commands/request-proof` | BRANCH_MANAGER, CUSTOMER_SUPPORT, FINANCE_MANAGER | `support.m41-p02.request-proof` | Per applicable risk/threshold |
| refer refund/claim | `POST /api/v1/support/cases/{id}/commands/refer-refund-claim` | BRANCH_MANAGER, CUSTOMER_SUPPORT, FINANCE_MANAGER | `support.m41-p02.refer-refund-claim` | Per applicable risk/threshold |
| resolve | `POST /api/v1/support/cases/{id}/commands/resolve` | BRANCH_MANAGER, CUSTOMER_SUPPORT, FINANCE_MANAGER | `support.m41-p02.resolve` | Per applicable risk/threshold |
| reopen | `POST /api/v1/support/cases/{id}/commands/reopen` | BRANCH_MANAGER, CUSTOMER_SUPPORT, FINANCE_MANAGER | `support.m41-p02.reopen` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M41-P03 — Customer help centre

- **Route:** `/erp/support/my-requests` | **Type:** workbench | **Icon:** `headset`
- **Query:** `GET /api/v1/support/my-requests` | **Read permission:** `support.m41-p03.read`
- **Roles:** CUSTOMER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** request type (`request_type`, domain_enum_or_reference), booking/parcel reference (`booking_parcel_reference`, authorized_reference_or_display), description (`description`, bounded_text_or_domain_specific_value), attachments (`attachments`, authorized_document_reference_or_display), contact (`contact`, bounded_text_or_domain_specific_value), case status (`case_status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Submit | `POST /api/v1/support/my-requests/commands/submit` | CUSTOMER | `support.m41-p03.submit` | Per applicable risk/threshold |
| track own | `GET /api/v1/support/my-requests/queries/track-own` | CUSTOMER | `support.m41-p03.track-own` | Per applicable risk/threshold |
| reply | `POST /api/v1/support/my-requests/commands/reply` | CUSTOMER | `support.m41-p03.reply` | Per applicable risk/threshold |
| appeal | `POST /api/v1/support/my-requests/commands/appeal` | CUSTOMER | `support.m41-p03.appeal` | Per applicable risk/threshold |
| rate resolution | `POST /api/v1/support/my-requests/commands/rate-resolution` | CUSTOMER | `support.m41-p03.rate-resolution` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M41-P04 — Knowledge base and templates

- **Route:** `/erp/support/knowledge` | **Type:** editor | **Icon:** `headset`
- **Query:** `GET /api/v1/support/knowledge` | **Read permission:** `support.m41-p04.read`
- **Roles:** CUSTOMER_SUPPORT, BRANCH_MANAGER
- **Shell:** Shared editor contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** category (`category`, domain_enum_or_reference), title (`title`, bounded_text_or_domain_specific_value), locale (`locale`, domain_enum_or_reference), article (`article`, bounded_text_or_domain_specific_value), policy version (`policy_version`, authorized_reference_or_display), visibility (`visibility`, bounded_text_or_domain_specific_value), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Draft | `POST /api/v1/support/knowledge/commands/draft` | BRANCH_MANAGER, CUSTOMER_SUPPORT | `support.m41-p04.draft` | Per applicable risk/threshold |
| review | `POST /api/v1/support/knowledge/commands/review` | BRANCH_MANAGER, CUSTOMER_SUPPORT | `support.m41-p04.review` | Per applicable risk/threshold |
| publish | `POST /api/v1/support/knowledge/commands/publish` | BRANCH_MANAGER, CUSTOMER_SUPPORT | `support.m41-p04.publish` | Per applicable risk/threshold |
| retire | `POST /api/v1/support/knowledge/commands/retire` | BRANCH_MANAGER, CUSTOMER_SUPPORT | `support.m41-p04.retire` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `support.support_case` | `case_no:text`, `customer_id:uuid`, `branch_id:uuid`, `source_type:enum`, `source_id:uuid`, `category:enum`, `priority:enum`, `assignee_id:uuid`, `due_at:timestamptz`, `status:enum` |
| `support.case_message` | `case_id:uuid`, `author_id:uuid`, `visibility:enum`, `body_encrypted:bytea`, `object_id:uuid`, `created_at:timestamptz` |
| `support.case_resolution` | `case_id:uuid`, `outcome:enum`, `action_ref:uuid`, `reason:text`, `approved_by:uuid`, `status:enum` |
| `support.knowledge_article` | `slug:text`, `locale:text`, `title:text`, `body:text`, `version:int`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M41-W01 — Resolve customer case

1. Verify customer and entitled source
2. classify and assign SLA
3. investigate authorized records
4. request corrective command in owning module
5. independent approval where monetary action
6. communicate resolution
7. close or reopen

**State model:** `OPEN>ASSIGNED>INVESTIGATING>WAITING_CUSTOMER/WAITING_INTERNAL>RESOLVED>CLOSED; REOPENED`

**Hard rules:** Support cannot edit ticket/payment state directly; sensitive notes internal; refund follows M08; attachment malware scan.

**Events:** `support.case.opened`, `support.case.resolved`

#### Required reports

- Case volume
- SLA breach
- resolution time
- refund reasons
- customer satisfaction
- repeat complaints

#### Acceptance tests

- **M41-T01:** Customer cannot access another case
- **M41-T02:** support agent cannot directly alter ledger
- **M41-T03:** internal notes not returned in customer DTO
- **M41-T04:** reopened case retains full history

---

### M42 — Marketing, promotions and communications

**Module key:** `marketing` | **Lucide icon:** `megaphone`

Campaigns, consent-based audience segments, vouchers, discount caps, bilingual templates, delivery analytics, opt-out and website announcements

**Eligible roles:** CUSTOMER_SUPPORT, FINANCE_MANAGER, HQ_EXEC, MARKETING_MANAGER

**Business dependencies:** M09, M12, M14, M45

#### Pages, features, forms and actions

##### M42-P01 — Campaign manager

- **Route:** `/erp/marketing/campaigns` | **Type:** editor | **Icon:** `megaphone`
- **Query:** `GET /api/v1/marketing/campaigns` | **Read permission:** `marketing.m42-p01.read`
- **Roles:** MARKETING_MANAGER
- **Shell:** Shared editor contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** campaign name (`campaign_name`, bounded_text_or_domain_specific_value), objective (`objective`, bounded_text_or_domain_specific_value), audience filter (`audience_filter`, bounded_text_or_domain_specific_value), channel (`channel`, domain_enum_or_reference), locale (`locale`, domain_enum_or_reference), template (`template`, bounded_text_or_domain_specific_value), start (`start`, bounded_text_or_domain_specific_value), end (`end`, bounded_text_or_domain_specific_value), budget (`budget`, money_or_quantity_by_context), consent requirement (`consent_requirement`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Draft | `POST /api/v1/marketing/campaigns/commands/draft` | MARKETING_MANAGER | `marketing.m42-p01.draft` | Per applicable risk/threshold |
| preview | `GET /api/v1/marketing/campaigns/queries/preview` | MARKETING_MANAGER | `marketing.m42-p01.preview` | Per applicable risk/threshold |
| approve | `POST /api/v1/marketing/campaigns/commands/approve` | MARKETING_MANAGER | `marketing.m42-p01.approve` | Required |
| schedule | `POST /api/v1/marketing/campaigns/commands/schedule` | MARKETING_MANAGER | `marketing.m42-p01.schedule` | Per applicable risk/threshold |
| pause | `POST /api/v1/marketing/campaigns/commands/pause` | MARKETING_MANAGER | `marketing.m42-p01.pause` | Per applicable risk/threshold |
| stop | `POST /api/v1/marketing/campaigns/commands/stop` | MARKETING_MANAGER | `marketing.m42-p01.stop` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M42-P02 — Voucher management

- **Route:** `/erp/marketing/vouchers` | **Type:** workbench | **Icon:** `megaphone`
- **Query:** `GET /api/v1/marketing/vouchers` | **Read permission:** `marketing.m42-p02.read`
- **Roles:** MARKETING_MANAGER, FINANCE_MANAGER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** code (`code`, bounded_text_or_domain_specific_value), eligibility (`eligibility`, bounded_text_or_domain_specific_value), discount (`discount`, decimal_or_integer_with_unit), usage cap (`usage_cap`, bounded_text_or_domain_specific_value), customer cap (`customer_cap`, authorized_reference_or_display), validity (`validity`, bounded_text_or_domain_specific_value), stacking (`stacking`, bounded_text_or_domain_specific_value), approval (`approval`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Generate | `POST /api/v1/marketing/vouchers/commands/generate` | FINANCE_MANAGER, MARKETING_MANAGER | `marketing.m42-p02.generate` | Per applicable risk/threshold |
| validate | `POST /api/v1/marketing/vouchers/commands/validate` | FINANCE_MANAGER, MARKETING_MANAGER | `marketing.m42-p02.validate` | Per applicable risk/threshold |
| activate | `POST /api/v1/marketing/vouchers/commands/activate` | FINANCE_MANAGER, MARKETING_MANAGER | `marketing.m42-p02.activate` | Per applicable risk/threshold |
| revoke | `POST /api/v1/marketing/vouchers/commands/revoke` | FINANCE_MANAGER, MARKETING_MANAGER | `marketing.m42-p02.revoke` | Per applicable risk/threshold |
| review redemption | `POST /api/v1/marketing/vouchers/commands/review-redemption` | FINANCE_MANAGER, MARKETING_MANAGER | `marketing.m42-p02.review-redemption` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M42-P03 — Announcements and message templates

- **Route:** `/erp/marketing/templates` | **Type:** editor | **Icon:** `megaphone`
- **Query:** `GET /api/v1/marketing/templates` | **Read permission:** `marketing.m42-p03.read`
- **Roles:** MARKETING_MANAGER, CUSTOMER_SUPPORT
- **Shell:** Shared editor contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** template key (`template_key`, bounded_text_or_domain_specific_value), locale (`locale`, domain_enum_or_reference), subject (`subject`, bounded_text_or_domain_specific_value), body (`body`, bounded_text_or_domain_specific_value), variables (`variables`, bounded_text_or_domain_specific_value), service/marketing classification (`service_marketing_classification`, domain_enum_or_reference), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Edit | `POST /api/v1/marketing/templates/commands/edit` | CUSTOMER_SUPPORT, MARKETING_MANAGER | `marketing.m42-p03.edit` | Per applicable risk/threshold |
| preview | `GET /api/v1/marketing/templates/queries/preview` | CUSTOMER_SUPPORT, MARKETING_MANAGER | `marketing.m42-p03.preview` | Per applicable risk/threshold |
| review | `POST /api/v1/marketing/templates/commands/review` | CUSTOMER_SUPPORT, MARKETING_MANAGER | `marketing.m42-p03.review` | Per applicable risk/threshold |
| publish | `POST /api/v1/marketing/templates/commands/publish` | CUSTOMER_SUPPORT, MARKETING_MANAGER | `marketing.m42-p03.publish` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M42-P04 — Campaign analytics

- **Route:** `/erp/marketing/analytics` | **Type:** report | **Icon:** `megaphone`
- **Query:** `GET /api/v1/marketing/analytics` | **Read permission:** `marketing.m42-p04.read`
- **Roles:** MARKETING_MANAGER, HQ_EXEC
- **Shell:** Shared report contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** campaign (`campaign`, bounded_text_or_domain_specific_value), deliveries (`deliveries`, bounded_text_or_domain_specific_value), bounces (`bounces`, bounded_text_or_domain_specific_value), opt-outs (`opt_outs`, bounded_text_or_domain_specific_value), clicks (`clicks`, bounded_text_or_domain_specific_value), redemptions (`redemptions`, bounded_text_or_domain_specific_value), cost (`cost`, money_or_quantity_by_context)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| View aggregate | `GET /api/v1/marketing/analytics/queries/view-aggregate` | HQ_EXEC, MARKETING_MANAGER | `marketing.m42-p04.view-aggregate` | Per applicable risk/threshold |
| compare | `GET /api/v1/marketing/analytics/queries/compare` | HQ_EXEC, MARKETING_MANAGER | `marketing.m42-p04.compare` | Per applicable risk/threshold |
| export non-PII metrics | `GET /api/v1/marketing/analytics/queries/export-non-pii-metrics` | HQ_EXEC, MARKETING_MANAGER | `marketing.m42-p04.export-non-pii-metrics` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `marketing.campaign` | `name:text`, `audience_rule:jsonb`, `channel:enum`, `template_id:uuid`, `scheduled_at:timestamptz`, `status:enum` |
| `marketing.voucher` | `code_hash:text`, `pricing_rule_id:uuid`, `max_uses:int`, `max_per_customer:int`, `valid_from:timestamptz`, `valid_to:timestamptz`, `status:enum` |
| `marketing.voucher_redemption` | `voucher_id:uuid`, `customer_id:uuid`, `booking_id:uuid`, `status:enum` |
| `marketing.message_template` | `template_key:text`, `locale:text`, `version:int`, `classification:enum`, `body:text`, `status:enum` |
| `marketing.campaign_delivery` | `campaign_id:uuid`, `customer_id:uuid`, `notification_id:uuid`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M42-W01 — Run campaign and voucher

1. Draft bilingual content and eligible consenting segment
2. approve budget and promotion rules
3. validate and publish
4. queue per-recipient messages with current consent check
5. reserve voucher usage at checkout
6. consume on confirmed booking
7. measure aggregate outcomes

**State model:** `DRAFT>APPROVED>SCHEDULED>RUNNING>COMPLETED; PAUSED/CANCELLED`

**Hard rules:** Marketing opt-out effective before send; service-critical notices separate; no scraped contact lists; capped vouchers concurrency-safe.

**Events:** `campaign.started`, `voucher.redeemed`, `campaign.completed`

#### Required reports

- Campaign reach
- delivery and opt-out
- voucher usage
- discount cost
- conversion attribution limitations

#### Acceptance tests

- **M42-T01:** Opted-out recipient excluded even after scheduling
- **M42-T02:** voucher cap enforced under concurrency
- **M42-T03:** invalid template variable fails validation
- **M42-T04:** marketing cannot access unrestricted customer export

---

### M43 — Document management and records

**Module key:** `documents` | **Lucide icon:** `folder-open`

Versioned secure document storage, metadata, access classification, malware scanning, signed links, expiry, retention, legal holds and controlled exports

**Eligible roles:** AUDITOR, BRANCH_MANAGER, COMPLIANCE_OFFICER, FINANCE_MANAGER, HQ_ADMIN, HR_MANAGER, PRIVACY_OFFICER

**Business dependencies:** M45

#### Pages, features, forms and actions

##### M43-P01 — Document library

- **Route:** `/erp/documents/library` | **Type:** registry | **Icon:** `folder-open`
- **Query:** `GET /api/v1/documents/library` | **Read permission:** `documents.m43-p01.read`
- **Roles:** HQ_ADMIN, COMPLIANCE_OFFICER, HR_MANAGER, FINANCE_MANAGER, BRANCH_MANAGER
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** document type (`document_type`, authorized_document_reference_or_display), subject reference (`subject_reference`, authorized_reference_or_display), branch (`branch`, authorized_reference_or_display), classification (`classification`, domain_enum_or_reference), version (`version`, bounded_text_or_domain_specific_value), owner (`owner`, authorized_reference_or_display), expiry (`expiry`, date_or_time_or_range_by_context), status (`status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Upload | `POST /api/v1/documents/library/commands/upload` | BRANCH_MANAGER, COMPLIANCE_OFFICER, FINANCE_MANAGER, HQ_ADMIN, HR_MANAGER | `documents.m43-p01.upload` | Per applicable risk/threshold |
| classify | `POST /api/v1/documents/library/commands/classify` | BRANCH_MANAGER, COMPLIANCE_OFFICER, FINANCE_MANAGER, HQ_ADMIN, HR_MANAGER | `documents.m43-p01.classify` | Per applicable risk/threshold |
| request access | `POST /api/v1/documents/library/commands/request-access` | BRANCH_MANAGER, COMPLIANCE_OFFICER, FINANCE_MANAGER, HQ_ADMIN, HR_MANAGER | `documents.m43-p01.request-access` | Per applicable risk/threshold |
| create new version | `POST /api/v1/documents/library/commands/create-new-version` | BRANCH_MANAGER, COMPLIANCE_OFFICER, FINANCE_MANAGER, HQ_ADMIN, HR_MANAGER | `documents.m43-p01.create-new-version` | Per applicable risk/threshold |
| archive | `POST /api/v1/documents/library/commands/archive` | BRANCH_MANAGER, COMPLIANCE_OFFICER, FINANCE_MANAGER, HQ_ADMIN, HR_MANAGER | `documents.m43-p01.archive` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M43-P02 — Document detail

- **Route:** `/erp/documents/documents/:id` | **Type:** detail | **Icon:** `folder-open`
- **Query:** `GET /api/v1/documents/documents/{id}` | **Read permission:** `documents.m43-p02.read`
- **Roles:** HQ_ADMIN, COMPLIANCE_OFFICER, HR_MANAGER, FINANCE_MANAGER
- **Shell:** Shared detail contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** name (`name`, bounded_text_or_domain_specific_value), hash (`hash`, bounded_text_or_domain_specific_value), size (`size`, decimal_or_integer_with_unit), media type (`media_type`, domain_enum_or_reference), version (`version`, bounded_text_or_domain_specific_value), scan status (`scan_status`, domain_enum_or_reference), access grants (`access_grants`, bounded_text_or_domain_specific_value), retention policy (`retention_policy`, authorized_reference_or_display), legal hold (`legal_hold`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Preview safe file | `GET /api/v1/documents/documents/{id}/queries/preview-safe-file` | COMPLIANCE_OFFICER, FINANCE_MANAGER, HQ_ADMIN, HR_MANAGER | `documents.m43-p02.preview-safe-file` | Per applicable risk/threshold |
| download with permission | `GET /api/v1/documents/documents/{id}/queries/download-with-permission` | COMPLIANCE_OFFICER, FINANCE_MANAGER, HQ_ADMIN, HR_MANAGER | `documents.m43-p02.download-with-permission` | Per applicable risk/threshold |
| supersede | `POST /api/v1/documents/documents/{id}/commands/supersede` | COMPLIANCE_OFFICER, FINANCE_MANAGER, HQ_ADMIN, HR_MANAGER | `documents.m43-p02.supersede` | Per applicable risk/threshold |
| grant scoped access | `POST /api/v1/documents/documents/{id}/commands/grant-scoped-access` | COMPLIANCE_OFFICER, FINANCE_MANAGER, HQ_ADMIN, HR_MANAGER | `documents.m43-p02.grant-scoped-access` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M43-P03 — Retention and legal hold

- **Route:** `/erp/documents/retention` | **Type:** workbench | **Icon:** `folder-open`
- **Query:** `GET /api/v1/documents/retention` | **Read permission:** `documents.m43-p03.read`
- **Roles:** COMPLIANCE_OFFICER, PRIVACY_OFFICER
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** classification (`classification`, domain_enum_or_reference), retention rule (`retention_rule`, bounded_text_or_domain_specific_value), eligible date (`eligible_date`, date_or_time_or_range_by_context), legal hold (`legal_hold`, bounded_text_or_domain_specific_value), disposition (`disposition`, bounded_text_or_domain_specific_value), approval (`approval`, bounded_text_or_domain_specific_value), evidence (`evidence`, authorized_document_reference_or_display)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Apply hold | `POST /api/v1/documents/retention/commands/apply-hold` | COMPLIANCE_OFFICER, PRIVACY_OFFICER | `documents.m43-p03.apply-hold` | Per applicable risk/threshold |
| review deletion | `POST /api/v1/documents/retention/commands/review-deletion` | COMPLIANCE_OFFICER, PRIVACY_OFFICER | `documents.m43-p03.review-deletion` | Per applicable risk/threshold |
| approve permissible purge | `POST /api/v1/documents/retention/commands/approve-permissible-purge` | COMPLIANCE_OFFICER, PRIVACY_OFFICER | `documents.m43-p03.approve-permissible-purge` | Required |
| record certificate | `POST /api/v1/documents/retention/commands/record-certificate` | COMPLIANCE_OFFICER, PRIVACY_OFFICER | `documents.m43-p03.record-certificate` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `documents.document_object` | `object_key:text`, `sha256:text`, `media_type:text`, `size_bytes:bigint`, `scan_status:enum`, `classification:enum`, `status:enum` |
| `documents.document_record` | `subject_type:enum`, `subject_id:uuid`, `branch_id:uuid`, `owner_id:uuid`, `document_type:text`, `retention_policy_id:uuid`, `status:enum` |
| `documents.document_version` | `record_id:uuid`, `object_id:uuid`, `version:int`, `created_by:uuid`, `expires_on:date`, `status:enum` |
| `documents.legal_hold` | `record_id:uuid`, `reason:text`, `placed_by:uuid`, `released_by:uuid`, `status:enum` |
| `documents.document_access_log` | `record_id:uuid`, `actor_id:uuid`, `action:enum`, `occurred_at:timestamptz` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M43-W01 — Store and retain records

1. Upload to quarantine
2. verify size, extension, MIME and hash
3. scan
4. classify and authorize
5. store immutable version with restricted signed access
6. supersede version
7. evaluate retention and legal holds
8. approve permissible purge and retain minimal disposition audit

**State model:** `UPLOADED>QUARANTINED>SCANNED>AVAILABLE>SUPERSEDED/ARCHIVED>PURGED; REJECTED`

**Hard rules:** No public storage bucket; object key not access control; deny download until clean; legal hold overrides scheduled deletion.

**Events:** `document.available`, `document.quarantined`, `document.purged`

#### Required reports

- Document expiry
- access logs
- quarantine queue
- retention due
- legal holds
- version history

#### Acceptance tests

- **M43-T01:** Malicious upload rejected/quarantined
- **M43-T02:** expired link denied
- **M43-T03:** cross-branch restricted document inaccessible
- **M43-T04:** legal hold blocks purge

---

### M44 — Business intelligence, reports and exports

**Module key:** `analytics` | **Lucide icon:** `chart-no-axes-combined`

Versioned metric definitions, operational dashboards, filtered reports, scheduled exports, dimensional models, data quality and privacy-safe aggregates

**Eligible roles:** AUDITOR, BRANCH_MANAGER, FINANCE_MANAGER, HQ_EXEC, OPERATIONS_MANAGER, REPORT_ANALYST

**Business dependencies:** M01, M02, M32, M45

#### Pages, features, forms and actions

##### M44-P01 — Report catalogue

- **Route:** `/erp/analytics/catalogue` | **Type:** registry | **Icon:** `chart-no-axes-combined`
- **Query:** `GET /api/v1/analytics/catalogue` | **Read permission:** `analytics.m44-p01.read`
- **Roles:** REPORT_ANALYST, HQ_EXEC, FINANCE_MANAGER, OPERATIONS_MANAGER, BRANCH_MANAGER, AUDITOR
- **Shell:** Shared registry contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** report name (`report_name`, bounded_text_or_domain_specific_value), category (`category`, domain_enum_or_reference), owner (`owner`, authorized_reference_or_display), required scope (`required_scope`, bounded_text_or_domain_specific_value), definition version (`definition_version`, bounded_text_or_domain_specific_value), freshness (`freshness`, bounded_text_or_domain_specific_value), export format (`export_format`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Find | `GET /api/v1/analytics/catalogue/queries/find` | AUDITOR, BRANCH_MANAGER, FINANCE_MANAGER, HQ_EXEC, OPERATIONS_MANAGER, REPORT_ANALYST | `analytics.m44-p01.find` | Per applicable risk/threshold |
| run | `POST /api/v1/analytics/catalogue/commands/run` | BRANCH_MANAGER, FINANCE_MANAGER, OPERATIONS_MANAGER, REPORT_ANALYST | `analytics.m44-p01.run` | Per applicable risk/threshold |
| favorite | `GET /api/v1/analytics/catalogue/queries/favorite` | AUDITOR, BRANCH_MANAGER, FINANCE_MANAGER, HQ_EXEC, OPERATIONS_MANAGER, REPORT_ANALYST | `analytics.m44-p01.favorite` | Per applicable risk/threshold |
| schedule allowed report | `POST /api/v1/analytics/catalogue/commands/schedule-allowed-report` | BRANCH_MANAGER, FINANCE_MANAGER, OPERATIONS_MANAGER, REPORT_ANALYST | `analytics.m44-p01.schedule-allowed-report` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M44-P02 — Report explorer

- **Route:** `/erp/analytics/explorer` | **Type:** report | **Icon:** `chart-no-axes-combined`
- **Query:** `GET /api/v1/analytics/explorer` | **Read permission:** `analytics.m44-p02.read`
- **Roles:** REPORT_ANALYST, FINANCE_MANAGER, OPERATIONS_MANAGER, BRANCH_MANAGER, AUDITOR
- **Shell:** Shared report contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** report (`report`, bounded_text_or_domain_specific_value), period (`period`, date_or_time_or_range_by_context), branch (`branch`, authorized_reference_or_display), route (`route`, authorized_reference_or_display), vehicle (`vehicle`, authorized_reference_or_display), trip (`trip`, authorized_reference_or_display), grouping (`grouping`, bounded_text_or_domain_specific_value), filters (`filters`, bounded_text_or_domain_specific_value), as-of timestamp (`as_of_timestamp`, date_or_time_or_range_by_context)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Run | `POST /api/v1/analytics/explorer/commands/run` | BRANCH_MANAGER, FINANCE_MANAGER, OPERATIONS_MANAGER, REPORT_ANALYST | `analytics.m44-p02.run` | Per applicable risk/threshold |
| drill down | `GET /api/v1/analytics/explorer/queries/drill-down` | AUDITOR, BRANCH_MANAGER, FINANCE_MANAGER, OPERATIONS_MANAGER, REPORT_ANALYST | `analytics.m44-p02.drill-down` | Per applicable risk/threshold |
| compare | `GET /api/v1/analytics/explorer/queries/compare` | AUDITOR, BRANCH_MANAGER, FINANCE_MANAGER, OPERATIONS_MANAGER, REPORT_ANALYST | `analytics.m44-p02.compare` | Per applicable risk/threshold |
| paginate | `POST /api/v1/analytics/explorer/commands/paginate` | BRANCH_MANAGER, FINANCE_MANAGER, OPERATIONS_MANAGER, REPORT_ANALYST | `analytics.m44-p02.paginate` | Per applicable risk/threshold |
| export authorized result | `GET /api/v1/analytics/explorer/queries/export-authorized-result` | AUDITOR, BRANCH_MANAGER, FINANCE_MANAGER, OPERATIONS_MANAGER, REPORT_ANALYST | `analytics.m44-p02.export-authorized-result` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M44-P03 — Metric and data quality register

- **Route:** `/erp/analytics/definitions` | **Type:** editor | **Icon:** `chart-no-axes-combined`
- **Query:** `GET /api/v1/analytics/definitions` | **Read permission:** `analytics.m44-p03.read`
- **Roles:** REPORT_ANALYST, FINANCE_MANAGER
- **Shell:** Shared editor contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** metric code (`metric_code`, bounded_text_or_domain_specific_value), numerator (`numerator`, bounded_text_or_domain_specific_value), denominator (`denominator`, bounded_text_or_domain_specific_value), grain (`grain`, bounded_text_or_domain_specific_value), source (`source`, bounded_text_or_domain_specific_value), exclusion (`exclusion`, bounded_text_or_domain_specific_value), refresh SLA (`refresh_sla`, bounded_text_or_domain_specific_value), version (`version`, bounded_text_or_domain_specific_value), validation (`validation`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Draft | `POST /api/v1/analytics/definitions/commands/draft` | FINANCE_MANAGER, REPORT_ANALYST | `analytics.m44-p03.draft` | Per applicable risk/threshold |
| validate against source | `POST /api/v1/analytics/definitions/commands/validate-against-source` | FINANCE_MANAGER, REPORT_ANALYST | `analytics.m44-p03.validate-against-source` | Per applicable risk/threshold |
| approve | `POST /api/v1/analytics/definitions/commands/approve` | FINANCE_MANAGER, REPORT_ANALYST | `analytics.m44-p03.approve` | Required |
| publish | `POST /api/v1/analytics/definitions/commands/publish` | FINANCE_MANAGER, REPORT_ANALYST | `analytics.m44-p03.publish` | Per applicable risk/threshold |
| retire | `POST /api/v1/analytics/definitions/commands/retire` | FINANCE_MANAGER, REPORT_ANALYST | `analytics.m44-p03.retire` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M44-P04 — Scheduled export and audit

- **Route:** `/erp/analytics/exports` | **Type:** workbench | **Icon:** `chart-no-axes-combined`
- **Query:** `GET /api/v1/analytics/exports` | **Read permission:** `analytics.m44-p04.read`
- **Roles:** REPORT_ANALYST, FINANCE_MANAGER, AUDITOR
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** report (`report`, bounded_text_or_domain_specific_value), schedule (`schedule`, bounded_text_or_domain_specific_value), recipient authorization (`recipient_authorization`, bounded_text_or_domain_specific_value), format (`format`, bounded_text_or_domain_specific_value), expiry (`expiry`, date_or_time_or_range_by_context), job status (`job_status`, domain_enum_or_reference), rows (`rows`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Schedule | `POST /api/v1/analytics/exports/commands/schedule` | FINANCE_MANAGER, REPORT_ANALYST | `analytics.m44-p04.schedule` | Per applicable risk/threshold |
| cancel | `POST /api/v1/analytics/exports/commands/cancel` | FINANCE_MANAGER, REPORT_ANALYST | `analytics.m44-p04.cancel` | Per applicable risk/threshold |
| download signed file | `GET /api/v1/analytics/exports/queries/download-signed-file` | AUDITOR, FINANCE_MANAGER, REPORT_ANALYST | `analytics.m44-p04.download-signed-file` | Per applicable risk/threshold |
| review failures | `POST /api/v1/analytics/exports/commands/review-failures` | FINANCE_MANAGER, REPORT_ANALYST | `analytics.m44-p04.review-failures` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `analytics.report_definition` | `code:text`, `version:int`, `name:text`, `query_ref:text`, `allowed_scope:jsonb`, `definition:jsonb`, `status:enum` |
| `analytics.report_job` | `report_id:uuid`, `requester_id:uuid`, `filters:jsonb`, `as_of:timestamptz`, `object_id:uuid`, `row_count:bigint`, `status:enum` |
| `analytics.report_schedule` | `report_id:uuid`, `owner_id:uuid`, `cron_expr:text`, `authorized_recipient_ref:uuid`, `status:enum` |
| `analytics.data_quality_issue` | `source_type:text`, `source_id:uuid`, `rule_code:text`, `detected_at:timestamptz`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M44-W01 — Generate governed report

1. Choose approved metric version and filters
2. authorize scope at query and export
3. execute bounded query/projection
4. include freshness, definitions and currency
5. generate protected file
6. reauthorize download
7. audit and expire artifact

**State model:** `REQUESTED>QUEUED>RUNNING>READY>EXPIRED; FAILED/CANCELLED`

**Hard rules:** Never use unbounded arbitrary SQL from UI; cash collected and earned revenue distinguished; suppress sensitive small-group outputs where needed; formula injection neutralized.

**Events:** `report.generated`, `report.export.downloaded`, `dataquality.issue.detected`

#### Required reports

- Occupancy by segment
- revenue earned vs collected
- trip contribution
- route/branch performance
- delivery SLA
- fleet uptime
- GL reconciliation
- data quality

#### Acceptance tests

- **M44-T01:** Report totals equal authoritative source
- **M44-T02:** scope cannot expand via export
- **M44-T03:** empty denominator shown N/A
- **M44-T04:** large export paginated and async
- **M44-T05:** spreadsheet formula injection escaped

---

### M45 — Administration, security and integrations

**Module key:** `administration` | **Lucide icon:** `settings`

Identity, RBAC/ABAC, branch scope, MFA, service accounts, device enrollment, integrations, notifications, audit, configuration, outbox, offline sync, backups and system health

**Eligible roles:** AUDITOR, COMPLIANCE_OFFICER, CUSTOMER_SUPPORT, HQ_ADMIN, INTEGRATION_ADMIN, PRIVACY_OFFICER, SECURITY_ADMIN

**Business dependencies:** None (foundation)

#### Pages, features, forms and actions

##### M45-P01 — Users and access

- **Route:** `/erp/administration/users` | **Type:** workbench | **Icon:** `settings`
- **Query:** `GET /api/v1/administration/users` | **Read permission:** `administration.m45-p01.read`
- **Roles:** HQ_ADMIN, SECURITY_ADMIN
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** user (`user`, bounded_text_or_domain_specific_value), linked employee/customer (`linked_employee_customer`, authorized_reference_or_display), role (`role`, authorized_reference_or_display), branch scope (`branch_scope`, authorized_reference_or_display), MFA status (`mfa_status`, domain_enum_or_reference), session state (`session_state`, bounded_text_or_domain_specific_value), validity (`validity`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Invite | `POST /api/v1/administration/users/commands/invite` | HQ_ADMIN, SECURITY_ADMIN | `administration.m45-p01.invite` | Per applicable risk/threshold |
| provision | `POST /api/v1/administration/users/commands/provision` | HQ_ADMIN, SECURITY_ADMIN | `administration.m45-p01.provision` | Per applicable risk/threshold |
| assign approved roles | `POST /api/v1/administration/users/commands/assign-approved-roles` | HQ_ADMIN, SECURITY_ADMIN | `administration.m45-p01.assign-approved-roles` | Required |
| revoke | `POST /api/v1/administration/users/commands/revoke` | HQ_ADMIN, SECURITY_ADMIN | `administration.m45-p01.revoke` | Per applicable risk/threshold |
| disable | `POST /api/v1/administration/users/commands/disable` | HQ_ADMIN, SECURITY_ADMIN | `administration.m45-p01.disable` | Per applicable risk/threshold |
| terminate sessions | `POST /api/v1/administration/users/commands/terminate-sessions` | HQ_ADMIN, SECURITY_ADMIN | `administration.m45-p01.terminate-sessions` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M45-P02 — Roles and permissions

- **Route:** `/erp/administration/roles` | **Type:** editor | **Icon:** `settings`
- **Query:** `GET /api/v1/administration/roles` | **Read permission:** `administration.m45-p02.read`
- **Roles:** SECURITY_ADMIN, HQ_ADMIN
- **Shell:** Shared editor contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** role code (`role_code`, authorized_reference_or_display), permission key (`permission_key`, bounded_text_or_domain_specific_value), scope type (`scope_type`, domain_enum_or_reference), approval limit (`approval_limit`, money_or_quantity_by_context), segregation conflict (`segregation_conflict`, bounded_text_or_domain_specific_value), version (`version`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Create constrained role | `POST /api/v1/administration/roles/commands/create-constrained-role` | HQ_ADMIN, SECURITY_ADMIN | `administration.m45-p02.create-constrained-role` | Per applicable risk/threshold |
| simulate access | `POST /api/v1/administration/roles/commands/simulate-access` | HQ_ADMIN, SECURITY_ADMIN | `administration.m45-p02.simulate-access` | Per applicable risk/threshold |
| approve | `POST /api/v1/administration/roles/commands/approve` | HQ_ADMIN, SECURITY_ADMIN | `administration.m45-p02.approve` | Required |
| publish | `POST /api/v1/administration/roles/commands/publish` | HQ_ADMIN, SECURITY_ADMIN | `administration.m45-p02.publish` | Per applicable risk/threshold |
| revoke | `POST /api/v1/administration/roles/commands/revoke` | HQ_ADMIN, SECURITY_ADMIN | `administration.m45-p02.revoke` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M45-P03 — Device and edge enrollment

- **Route:** `/erp/administration/devices` | **Type:** workbench | **Icon:** `settings`
- **Query:** `GET /api/v1/administration/devices` | **Read permission:** `administration.m45-p03.read`
- **Roles:** SECURITY_ADMIN, HQ_ADMIN
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** device ID (`device_id`, authorized_reference_or_display), branch (`branch`, authorized_reference_or_display), device type (`device_type`, domain_enum_or_reference), key fingerprint (`key_fingerprint`, bounded_text_or_domain_specific_value), certificate validity (`certificate_validity`, authorized_document_reference_or_display), edge health (`edge_health`, bounded_text_or_domain_specific_value), sync status (`sync_status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Enroll | `POST /api/v1/administration/devices/commands/enroll` | HQ_ADMIN, SECURITY_ADMIN | `administration.m45-p03.enroll` | Per applicable risk/threshold |
| attest | `POST /api/v1/administration/devices/commands/attest` | HQ_ADMIN, SECURITY_ADMIN | `administration.m45-p03.attest` | Per applicable risk/threshold |
| rotate | `POST /api/v1/administration/devices/commands/rotate` | HQ_ADMIN, SECURITY_ADMIN | `administration.m45-p03.rotate` | Per applicable risk/threshold |
| quarantine | `POST /api/v1/administration/devices/commands/quarantine` | HQ_ADMIN, SECURITY_ADMIN | `administration.m45-p03.quarantine` | Per applicable risk/threshold |
| revoke | `POST /api/v1/administration/devices/commands/revoke` | HQ_ADMIN, SECURITY_ADMIN | `administration.m45-p03.revoke` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M45-P04 — Integration and credential configuration

- **Route:** `/erp/administration/integrations` | **Type:** workbench | **Icon:** `settings`
- **Query:** `GET /api/v1/administration/integrations` | **Read permission:** `administration.m45-p04.read`
- **Roles:** INTEGRATION_ADMIN, SECURITY_ADMIN
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** provider (`provider`, bounded_text_or_domain_specific_value), adapter type (`adapter_type`, domain_enum_or_reference), endpoint (`endpoint`, bounded_text_or_domain_specific_value), secret reference (`secret_reference`, authorized_reference_or_display), sandbox/production (`sandbox_production`, bounded_text_or_domain_specific_value), health (`health`, bounded_text_or_domain_specific_value), webhook key version (`webhook_key_version`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Configure | `POST /api/v1/administration/integrations/commands/configure` | INTEGRATION_ADMIN, SECURITY_ADMIN | `administration.m45-p04.configure` | Per applicable risk/threshold |
| test sandbox | `POST /api/v1/administration/integrations/commands/test-sandbox` | INTEGRATION_ADMIN, SECURITY_ADMIN | `administration.m45-p04.test-sandbox` | Per applicable risk/threshold |
| enable with approval | `POST /api/v1/administration/integrations/commands/enable-with-approval` | INTEGRATION_ADMIN, SECURITY_ADMIN | `administration.m45-p04.enable-with-approval` | Per applicable risk/threshold |
| rotate | `POST /api/v1/administration/integrations/commands/rotate` | INTEGRATION_ADMIN, SECURITY_ADMIN | `administration.m45-p04.rotate` | Per applicable risk/threshold |
| disable | `POST /api/v1/administration/integrations/commands/disable` | INTEGRATION_ADMIN, SECURITY_ADMIN | `administration.m45-p04.disable` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M45-P05 — Notification operations

- **Route:** `/erp/administration/notifications` | **Type:** workbench | **Icon:** `settings`
- **Query:** `GET /api/v1/administration/notifications` | **Read permission:** `administration.m45-p05.read`
- **Roles:** INTEGRATION_ADMIN, CUSTOMER_SUPPORT
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** channel (`channel`, domain_enum_or_reference), template version (`template_version`, bounded_text_or_domain_specific_value), recipient reference (`recipient_reference`, authorized_reference_or_display), source event (`source_event`, bounded_text_or_domain_specific_value), delivery status (`delivery_status`, domain_enum_or_reference), retry count (`retry_count`, decimal_or_integer_with_unit)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Preview | `GET /api/v1/administration/notifications/queries/preview` | CUSTOMER_SUPPORT, INTEGRATION_ADMIN | `administration.m45-p05.preview` | Per applicable risk/threshold |
| retry safe delivery | `POST /api/v1/administration/notifications/commands/retry-safe-delivery` | CUSTOMER_SUPPORT, INTEGRATION_ADMIN | `administration.m45-p05.retry-safe-delivery` | Per applicable risk/threshold |
| cancel pending | `POST /api/v1/administration/notifications/commands/cancel-pending` | CUSTOMER_SUPPORT, INTEGRATION_ADMIN | `administration.m45-p05.cancel-pending` | Per applicable risk/threshold |
| inspect dead letter | `GET /api/v1/administration/notifications/queries/inspect-dead-letter` | CUSTOMER_SUPPORT, INTEGRATION_ADMIN | `administration.m45-p05.inspect-dead-letter` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M45-P06 — Audit and security events

- **Route:** `/erp/administration/audit` | **Type:** report | **Icon:** `settings`
- **Query:** `GET /api/v1/administration/audit` | **Read permission:** `administration.m45-p06.read`
- **Roles:** AUDITOR, SECURITY_ADMIN, COMPLIANCE_OFFICER
- **Shell:** Shared report contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** actor (`actor`, bounded_text_or_domain_specific_value), action (`action`, bounded_text_or_domain_specific_value), resource (`resource`, bounded_text_or_domain_specific_value), branch (`branch`, authorized_reference_or_display), correlation ID (`correlation_id`, bounded_text_or_domain_specific_value), time (`time`, date_or_time_or_range_by_context), outcome (`outcome`, bounded_text_or_domain_specific_value), integrity status (`integrity_status`, domain_enum_or_reference)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Search scoped events | `GET /api/v1/administration/audit/queries/search-scoped-events` | AUDITOR, COMPLIANCE_OFFICER, SECURITY_ADMIN | `administration.m45-p06.search-scoped-events` | Per applicable risk/threshold |
| export redacted | `GET /api/v1/administration/audit/queries/export-redacted` | AUDITOR, COMPLIANCE_OFFICER, SECURITY_ADMIN | `administration.m45-p06.export-redacted` | Per applicable risk/threshold |
| investigate | `POST /api/v1/administration/audit/commands/investigate` | COMPLIANCE_OFFICER, SECURITY_ADMIN | `administration.m45-p06.investigate` | Per applicable risk/threshold |
| verify chain | `POST /api/v1/administration/audit/commands/verify-chain` | COMPLIANCE_OFFICER, SECURITY_ADMIN | `administration.m45-p06.verify-chain` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M45-P07 — Offline synchronization and recovery

- **Route:** `/erp/administration/sync` | **Type:** workbench | **Icon:** `settings`
- **Query:** `GET /api/v1/administration/sync` | **Read permission:** `administration.m45-p07.read`
- **Roles:** HQ_ADMIN, INTEGRATION_ADMIN, SECURITY_ADMIN
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** edge ID (`edge_id`, bounded_text_or_domain_specific_value), counter range (`counter_range`, decimal_or_integer_with_unit), outbox/inbox watermark (`outbox_inbox_watermark`, bounded_text_or_domain_specific_value), lease status (`lease_status`, domain_enum_or_reference), conflict reason (`conflict_reason`, bounded_text_or_domain_specific_value), signature (`signature`, bounded_text_or_domain_specific_value), clock drift (`clock_drift`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| Replay idempotently | `POST /api/v1/administration/sync/commands/replay-idempotently` | HQ_ADMIN, INTEGRATION_ADMIN, SECURITY_ADMIN | `administration.m45-p07.replay-idempotently` | Per applicable risk/threshold |
| quarantine | `POST /api/v1/administration/sync/commands/quarantine` | HQ_ADMIN, INTEGRATION_ADMIN, SECURITY_ADMIN | `administration.m45-p07.quarantine` | Per applicable risk/threshold |
| reconcile | `POST /api/v1/administration/sync/commands/reconcile` | HQ_ADMIN, INTEGRATION_ADMIN, SECURITY_ADMIN | `administration.m45-p07.reconcile` | Per applicable risk/threshold |
| revoke edge | `POST /api/v1/administration/sync/commands/revoke-edge` | HQ_ADMIN, INTEGRATION_ADMIN, SECURITY_ADMIN | `administration.m45-p07.revoke-edge` | Per applicable risk/threshold |
| release only verified lease | `POST /api/v1/administration/sync/commands/release-only-verified-lease` | HQ_ADMIN, INTEGRATION_ADMIN, SECURITY_ADMIN | `administration.m45-p07.release-only-verified-lease` | Required |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

##### M45-P08 — System health and backup operations

- **Route:** `/erp/administration/health` | **Type:** workbench | **Icon:** `settings`
- **Query:** `GET /api/v1/administration/health` | **Read permission:** `administration.m45-p08.read`
- **Roles:** HQ_ADMIN, SECURITY_ADMIN, INTEGRATION_ADMIN
- **Shell:** Shared workbench contract; branch/assignment/self scope from server, not UI.
- **Field inventory:** component (`component`, bounded_text_or_domain_specific_value), version (`version`, bounded_text_or_domain_specific_value), health (`health`, bounded_text_or_domain_specific_value), queue lag (`queue_lag`, bounded_text_or_domain_specific_value), backup date (`backup_date`, date_or_time_or_range_by_context), restore test (`restore_test`, bounded_text_or_domain_specific_value), incident (`incident`, bounded_text_or_domain_specific_value), alert (`alert`, bounded_text_or_domain_specific_value)
- **Field rule:** Use owning entity or command schema; display derived fields read-only; never trust client-supplied totals, identity or status.

| Action | HTTP endpoint | Eligible roles | Permission | Independent reviewer |
|---|---|---|---|---|
| View | `GET /api/v1/administration/health/queries/view` | HQ_ADMIN, INTEGRATION_ADMIN, SECURITY_ADMIN | `administration.m45-p08.view` | Per applicable risk/threshold |
| acknowledge | `POST /api/v1/administration/health/commands/acknowledge` | HQ_ADMIN, INTEGRATION_ADMIN, SECURITY_ADMIN | `administration.m45-p08.acknowledge` | Per applicable risk/threshold |
| run documented restore drill in isolated environment | `POST /api/v1/administration/health/commands/run-documented-restore-drill-in-isolated-environment` | HQ_ADMIN, INTEGRATION_ADMIN, SECURITY_ADMIN | `administration.m45-p08.run-documented-restore-drill-in-isolated-environment` | Per applicable risk/threshold |
| escalate | `POST /api/v1/administration/health/commands/escalate` | HQ_ADMIN, INTEGRATION_ADMIN, SECURITY_ADMIN | `administration.m45-p08.escalate` | Per applicable risk/threshold |

Action access: read scope and field projection; audit print/export. All POST commands require explicit permission, object/branch/assignment scope, permitted state transition, owning service validation and approved role mapping. Deny ungranted commands. Independent reviewer for maker-checker actions; no self-approval; approval digest and limits required. Never force authoritative state from client.

#### Logical data entities

| Schema.table | Business columns (minimum; types) |
|---|---|
| `administration.app_user` | `oidc_subject:text`, `employee_id:uuid`, `customer_id:uuid`, `status:enum` |
| `administration.role_definition` | `code:text`, `version:int`, `scope_type:enum`, `status:enum` |
| `administration.permission_definition` | `key:text`, `description:text`, `risk_level:enum` |
| `administration.role_permission` | `role_id:uuid`, `permission_id:uuid`, `conditions:jsonb` |
| `administration.access_grant` | `user_id:uuid`, `role_id:uuid`, `branch_id:uuid`, `valid_from:timestamptz`, `valid_to:timestamptz`, `status:enum` |
| `administration.device_registration` | `device_id:text`, `branch_id:uuid`, `device_kind:enum`, `key_fingerprint:text`, `certificate_expires_at:timestamptz`, `status:enum` |
| `administration.integration_config` | `adapter_type:enum`, `provider:text`, `endpoint:text`, `secret_ref:text`, `environment:enum`, `status:enum` |
| `administration.notification` | `source_event_id:uuid`, `recipient_ref:uuid`, `template_id:uuid`, `channel:enum`, `status:enum`, `attempts:int`, `next_attempt_at:timestamptz` |
| `administration.outbox_event` | `event_id:uuid`, `aggregate_type:text`, `aggregate_id:uuid`, `event_type:text`, `schema_version:int`, `payload:jsonb`, `occurred_at:timestamptz`, `published_at:timestamptz`, `status:enum` |
| `administration.inbox_event` | `consumer:text`, `event_id:uuid`, `payload_digest:text`, `processed_at:timestamptz`, `status:enum` |
| `administration.idempotency_record` | `principal_scope:text`, `operation:text`, `key:text`, `request_hash:text`, `response_ref:text`, `expires_at:timestamptz`, `status:enum` |
| `administration.audit_event` | `actor_id:uuid`, `branch_id:uuid`, `action:text`, `resource_type:text`, `resource_id:uuid`, `occurred_at:timestamptz`, `correlation_id:uuid`, `outcome:enum`, `before_digest:text`, `after_digest:text`, `previous_hash:text`, `event_hash:text` |
| `administration.sync_envelope` | `device_id:uuid`, `local_sequence:bigint`, `event_id:uuid`, `payload_digest:text`, `signature:text`, `received_at:timestamptz`, `status:enum` |
| `administration.approval_request` | `resource_type:text`, `resource_id:uuid`, `command_key:text`, `maker_id:uuid`, `request_digest:text`, `amount_minor:bigint`, `currency:char3`, `expires_at:timestamptz`, `status:enum` |
| `administration.approval_decision` | `request_id:uuid`, `reviewer_id:uuid`, `decision:enum`, `reason:text`, `decided_at:timestamptz` |
| `administration.sync_conflict` | `device_id:uuid`, `envelope_id:uuid`, `conflict_code:text`, `evidence_ref:uuid`, `resolution_ref:uuid`, `status:enum` |
| `administration.notification_attempt` | `notification_id:uuid`, `attempt_no:int`, `provider_ref:text`, `outcome:enum`, `attempted_at:timestamptz` |
| `administration.configuration_version` | `config_key:text`, `version:int`, `value:jsonb`, `effective_from:timestamptz`, `approved_by:uuid`, `status:enum` |
| `administration.number_sequence` | `sequence_key:text`, `branch_id:uuid`, `period_key:text`, `next_value:bigint`, `status:enum` |
| `administration.resource_ref` | `resource_type:text`, `resource_id:uuid`, `owning_module:text`, `branch_id:uuid`, `status:enum` |

**Shared PK:** id UUID NOT NULL PRIMARY KEY (server-generated UUIDv7 or UUIDv4; offline IDs signed, collisions rejected)

**Common fields:** created_at timestamptz, created_by uuid where actor exists, version bigint for mutable aggregate, updated_at timestamptz for mutable rows; immutable event/history rows use occurred_at/recorded_at; no generic soft-delete of financial or custody records.

**Constraints:** Non-null business-required fields; explicit FK to owner for references; bounded varchar/text, enum CHECK or lookup; numeric precision and nonnegative quantities as applicable; unique source and business keys; index FK and scoped query paths. See invariants and module tests. Do not infer requiredness from UI hints.

#### Workflows, state models and events

##### M45-W01 — Grant and revoke access

1. Provision identity in Keycloak
2. link approved employee/customer
3. assign least privilege role and scope
4. require MFA for staff and sensitive actions
5. log access and approval
6. revoke grant and sessions immediately on offboarding
7. periodic recertification

**State model:** `INVITED>ACTIVE>SUSPENDED>REVOKED`

**Hard rules:** Deny by default, no admin bypass of audit or finance approval; scope enforced on every object; customer owns only own records; break-glass time-limited and audited.

**Events:** `access.granted`, `access.revoked`, `security.session.revoked`

##### M45-W02 — Deliver integrations and sync

1. Persist business change and outbox in one transaction
2. relay at least once
3. deduplicate consumer inbox
4. validate signed provider/edge envelopes
5. process ordered per aggregate
6. retry with backoff
7. dead-letter and operator reconciliation
8. recover without duplicate effects

**State model:** `PENDING>PROCESSING>PROCESSED; RETRY/DEAD_LETTER/QUARANTINED`

**Hard rules:** Never mark external success without evidence; secrets references only; no destructive last-write-wins on money/seats/custody; audit is append-only.

**Events:** `integration.failed`, `sync.conflict.quarantined`, `notification.delivered`

#### Required reports

- Access grants
- privilege review
- security events
- device inventory
- webhook failures
- outbox lag
- notification delivery
- backup and restore evidence

#### Acceptance tests

- **M45-T01:** IDOR denied across branch/customer
- **M45-T02:** revoked staff cannot mutate via stale token
- **M45-T03:** invalid webhook/edge signature rejected
- **M45-T04:** replayed events idempotent
- **M45-T05:** logs contain no secrets
- **M45-T06:** restore drill proves recoverability

---

