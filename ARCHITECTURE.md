# WhatsApp CRM - System Architecture

## High-Level Architecture

```
┌──────────────────────────────────────────────────────────────────────────┐
│                           CUSTOMER SIDE                                   │
│                                                                            │
│  ┌──────────────────┐                                                     │
│  │  Customer Device │                                                     │
│  │  (WhatsApp App)  │                                                     │
│  └────────┬─────────┘                                                     │
│           │                                                                │
│           │ Messages                                                       │
│           ▼                                                                │
└───────────┼────────────────────────────────────────────────────────────────┘
            │
            │
            ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                       META / FACEBOOK CLOUD                                │
│                                                                            │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │              WhatsApp Business Cloud API (v19.0)                    │ │
│  │                                                                      │ │
│  │  • Message Processing                                               │ │
│  │  • Media Handling                                                   │ │
│  │  • Status Updates                                                   │ │
│  │  • Webhook Delivery                                                 │ │
│  └──────────────────────┬──────────────────────────────────────────────┘ │
│                         │                                                  │
└─────────────────────────┼──────────────────────────────────────────────────┘
                          │
                          │ HTTPS
                          │ POST /webhook/whatsapp
                          ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                         YOUR BACKEND SERVER                                │
│                                                                            │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │                     Webhook Handler (Hono.js)                        │ │
│  │                                                                      │ │
│  │  GET /webhook/whatsapp  → Verify webhook                            │ │
│  │  POST /webhook/whatsapp → Receive messages                          │ │
│  │                                                                      │ │
│  │  Process:                                                            │ │
│  │  1. Validate payload                                                │ │
│  │  2. Find user by phoneNumberId                                      │ │
│  │  3. Create/update contact                                           │ │
│  │  4. Create/update conversation                                      │ │
│  │  5. Save message                                                    │ │
│  │  6. Return 200 < 1 second                                           │ │
│  └──────────────────────┬──────────────────────────────────────────────┘ │
│                         │                                                  │
│  ┌─────────────────────┼──────────────────────────────────────────────┐ │
│  │             Hono RPC API Routes                                     │ │
│  │                     │                                                │ │
│  │  /api/auth/**       │  → better-auth                                │ │
│  │  /api/onboarding/** │  → Onboarding flow                            │ │
│  │  /api/whatsapp/**   │  → Messages, contacts, conversations          │ │
│  └─────────────────────┼──────────────────────────────────────────────┘ │
│                         │                                                  │
│  ┌─────────────────────┼──────────────────────────────────────────────┐ │
│  │             Authentication Layer (better-auth)                      │ │
│  │                     │                                                │ │
│  │  • Session Management                                               │ │
│  │  • Password Hashing                                                 │ │
│  │  • Cookie Handling                                                  │ │
│  └─────────────────────┼──────────────────────────────────────────────┘ │
│                         │                                                  │
│  ┌─────────────────────┼──────────────────────────────────────────────┐ │
│  │           Database Access Layer (Drizzle ORM)                       │ │
│  │                     │                                                │ │
│  │  • Type-safe queries                                                │ │
│  │  • Migrations                                                       │ │
│  │  • Relations                                                        │ │
│  └─────────────────────┼──────────────────────────────────────────────┘ │
│                         │                                                  │
└─────────────────────────┼──────────────────────────────────────────────────┘
                          │
                          │ SQL
                          ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                          DATABASE (PostgreSQL)                             │
│                                                                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                   │
│  │    users     │  │   sessions   │  │   accounts   │                   │
│  └──────┬───────┘  └──────────────┘  └──────────────┘                   │
│         │                                                                  │
│         │ 1:1                                                              │
│  ┌──────▼───────────────┐                                                │
│  │ whatsappCredentials  │                                                │
│  └──────────────────────┘                                                │
│         │                                                                  │
│         │ 1:many                                                           │
│  ┌──────▼───────┐                                                         │
│  │   contacts   │                                                         │
│  └──────┬───────┘                                                         │
│         │ 1:many                                                           │
│  ┌──────▼──────────┐                                                      │
│  │  conversations  │                                                      │
│  └──────┬──────────┘                                                      │
│         │ 1:many                                                           │
│  ┌──────▼──────┐  ┌────────────────┐                                     │
│  │   messages  │  │  webhookLogs   │                                     │
│  └─────────────┘  └────────────────┘                                     │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
                          ▲
                          │ HTTP/JSON
                          │ REST API calls
                          │
┌─────────────────────────┼──────────────────────────────────────────────────┐
│                     FRONTEND WEB APP                                       │
│                         │                                                   │
│  ┌─────────────────────┼──────────────────────────────────────────────┐  │
│  │             React Application (Vite + TypeScript)                   │  │
│  │                     │                                                │  │
│  │  ┌──────────────────▼──────────────────┐                            │  │
│  │  │   TanStack Router (File-based)      │                            │  │
│  │  │                                      │                            │  │
│  │  │  /login                              │                            │  │
│  │  │  /register                           │                            │  │
│  │  │  /onboarding/*                       │                            │  │
│  │  │  /inbox                              │                            │  │
│  │  │  /chat/:conversationId               │                            │  │
│  │  └──────────────────┬──────────────────┘                            │  │
│  │                     │                                                │  │
│  │  ┌──────────────────▼──────────────────┐                            │  │
│  │  │    TanStack Query (Data Layer)      │                            │  │
│  │  │                                      │                            │  │
│  │  │  • Query caching                     │                            │  │
│  │  │  • Polling (3-5 seconds)             │                            │  │
│  │  │  • Optimistic updates                │                            │  │
│  │  │  • Error handling                    │                            │  │
│  │  └──────────────────┬──────────────────┘                            │  │
│  │                     │                                                │  │
│  │  ┌──────────────────▼──────────────────┐                            │  │
│  │  │       API Client (Hono RPC)          │                            │  │
│  │  │                                      │                            │  │
│  │  │  • onboardingApi                     │                            │  │
│  │  │  • whatsappApi                       │                            │  │
│  │  │  • Type-safe calls                   │                            │  │
│  │  └──────────────────┬──────────────────┘                            │  │
│  │                     │                                                │  │
│  │  ┌──────────────────▼──────────────────┐                            │  │
│  │  │   better-auth Client                 │                            │  │
│  │  │                                      │                            │  │
│  │  │  • useSession()                      │                            │  │
│  │  │  • signIn()                          │                            │  │
│  │  │  • signUp()                          │                            │  │
│  │  └──────────────────────────────────────┘                            │  │
│  │                                                                      │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐│
│  │                    UI Components (Tailwind CSS)                        ││
│  │                                                                        ││
│  │  Onboarding:                       Chat Interface:                    ││
│  │  • Stepper                         • ConversationList                ││
│  │  • WelcomeStep                     • MessageBubbles                  ││
│  │  • ConnectStep                     • MessageInput                    ││
│  │  • WebhookStep                     • ContactInfo                     ││
│  │  • FinishStep                      • StatusIndicators                ││
│  └───────────────────────────────────────────────────────────────────────┘│
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘


┌──────────────────────────────────────────────────────────────────────────┐
│                         USER (Browser)                                    │
│                                                                            │
│  Views web app at: http://localhost:5173 (dev)                           │
│                    https://your-domain.com (prod)                         │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## Message Flow Detail

### Incoming Message (Customer → User)

```
┌────────────┐
│  Customer  │
│  sends msg │
└─────┬──────┘
      │
      ▼
┌────────────────────┐
│ WhatsApp Cloud API │
│ processes message  │
└─────┬──────────────┘
      │
      ▼ POST /webhook/whatsapp
┌─────────────────────────────────┐
│ Backend Webhook Handler         │
│                                 │
│ 1. Parse payload               │
│ 2. Find user by phoneNumberId  │
│ 3. Find/create contact         │
│ 4. Find/create conversation    │
│ 5. Check duplicate message     │
│ 6. Save message (inbound)      │
│ 7. Update conversation         │
│ 8. Return 200                  │
└─────┬───────────────────────────┘
      │
      ▼
┌──────────────┐
│  Database    │
│  message     │
│  saved       │
└─────┬────────┘
      │
      ▼ (polling every 3-5 sec)
┌──────────────────────┐
│ Frontend             │
│ GET /conversations   │
│ GET /messages        │
└─────┬────────────────┘
      │
      ▼
┌──────────────┐
│ Message      │
│ appears in   │
│ UI           │
└──────────────┘
```

### Outgoing Message (User → Customer)

```
┌──────────────┐
│ User types   │
│ & clicks send│
└─────┬────────┘
      │
      ▼ POST /api/whatsapp/send-message
┌─────────────────────────────────┐
│ Backend API Handler             │
│                                 │
│ 1. Get WhatsApp credentials    │
│ 2. Call WhatsApp API           │
│ 3. Find/create contact         │
│ 4. Find/create conversation    │
│ 5. Save message (outbound)     │
│ 6. Return success              │
└─────┬───────────────────────────┘
      │
      ▼ POST to WhatsApp Cloud API
┌────────────────────┐
│ WhatsApp Cloud API │
│ sends message to   │
│ customer           │
└─────┬──────────────┘
      │
      ▼
┌──────────────┐
│  Customer    │
│  receives    │
│  message     │
└──────────────┘
      │
      └──> Status updates via webhook
           (delivered, read)
```

---

## Component Interaction

```
┌────────────────────────────────────────────────────────────────────┐
│                         Component Stack                             │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │  UI Layer (React Components)                                 │  │
│  │                                                              │  │
│  │  LoginPage → RegisterPage → OnboardingWizard → Inbox → Chat │  │
│  └────┬─────────────────────────────────────────────────────────┘  │
│       │                                                             │
│       │ useQuery, useMutation                                       │
│       ▼                                                             │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │  Data Layer (TanStack Query)                                 │  │
│  │                                                              │  │
│  │  • Query cache                                               │  │
│  │  • Background refetch                                        │  │
│  │  • Optimistic updates                                        │  │
│  └────┬─────────────────────────────────────────────────────────┘  │
│       │                                                             │
│       │ fetch()                                                     │
│       ▼                                                             │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │  API Client (Hono RPC Client)                                │  │
│  │                                                              │  │
│  │  • Type-safe calls                                           │  │
│  │  • Automatic serialization                                   │  │
│  │  • Cookie handling                                           │  │
│  └────┬─────────────────────────────────────────────────────────┘  │
│       │                                                             │
│       │ HTTP/JSON                                                   │
│       ▼                                                             │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │  Backend API (Hono.js)                                       │  │
│  │                                                              │  │
│  │  • Route handlers                                            │  │
│  │  • Middleware (auth)                                         │  │
│  │  • Validation (Zod)                                          │  │
│  └────┬─────────────────────────────────────────────────────────┘  │
│       │                                                             │
│       │ Drizzle ORM                                                 │
│       ▼                                                             │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │  Database (PostgreSQL)                                       │  │
│  │                                                              │  │
│  │  • Relational data                                           │  │
│  │  • Transactions                                              │  │
│  │  • Indexes                                                   │  │
│  └─────────────────────────────────────────────────────────────┘  │
│                                                                     │
└────────────────────────────────────────────────────────────────────┘
```

---

## Deployment Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                         Docker Host                               │
│                                                                    │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Docker Network: whatsapp-crm                               │  │
│  │                                                             │  │
│  │  ┌─────────────────┐         ┌──────────────────────┐     │  │
│  │  │  Backend        │         │  PostgreSQL          │     │  │
│  │  │  Container      │◄────────┤  Container           │     │  │
│  │  │                 │         │                      │     │  │
│  │  │  Node.js 20     │         │  postgres:16-alpine  │     │  │
│  │  │  Port: 3000     │         │  Port: 5432          │     │  │
│  │  │  Health check   │         │  Volume: postgres_data│     │  │
│  │  └────────┬────────┘         └──────────────────────┘     │  │
│  │           │                                                 │  │
│  └───────────┼─────────────────────────────────────────────────┘  │
│              │                                                     │
└──────────────┼─────────────────────────────────────────────────────┘
               │
               │ Exposed on host
               ▼
         Port 3000 → Backend API
         Port 5432 → PostgreSQL

Frontend (separate deployment):
  - Vite build output
  - Served by Nginx/Caddy
  - Or Vercel/Netlify
```

---

## Security Layers

```
┌──────────────────────────────────────────────────────────────────┐
│                     Security Boundaries                           │
├──────────────────────────────────────────────────────────────────┤
│                                                                    │
│  Layer 1: Network                                                 │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  • HTTPS only (TLS/SSL)                                     │  │
│  │  • CORS restrictions                                        │  │
│  │  • Firewall rules                                           │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                    │
│  Layer 2: Authentication                                          │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  • Session tokens (HTTP-only cookies)                       │  │
│  │  • Password hashing (better-auth)                           │  │
│  │  • Session expiration (7 days)                              │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                    │
│  Layer 3: Authorization                                           │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  • Middleware on protected routes                           │  │
│  │  • User ownership checks                                    │  │
│  │  • Resource isolation                                       │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                    │
│  Layer 4: Input Validation                                        │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  • Zod schema validation                                    │  │
│  │  • SQL injection prevention (Drizzle)                       │  │
│  │  • XSS protection (React escaping)                          │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                    │
│  Layer 5: Data Protection                                         │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  • Encrypted tokens (planned)                               │  │
│  │  • Database backups                                         │  │
│  │  • Audit logs (webhookLogs)                                 │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                    │
└──────────────────────────────────────────────────────────────────┘
```

---

## State Management Flow

```
                         Frontend State
                               │
               ┌───────────────┼───────────────┐
               │               │               │
               ▼               ▼               ▼
        ┌──────────┐    ┌──────────┐    ┌──────────┐
        │ Session  │    │ Queries  │    │  Local   │
        │  State   │    │  Cache   │    │  State   │
        │          │    │          │    │          │
        │ (better- │    │ (TanStack│    │ (React   │
        │  auth)   │    │  Query)  │    │useState) │
        └──────────┘    └──────────┘    └──────────┘
             │               │               │
             │               │               │
             └───────────────┼───────────────┘
                             │
                             ▼
                      ┌──────────────┐
                      │   Components │
                      │   Re-render  │
                      └──────────────┘
```

---

This architecture provides:
- ✅ Scalability (horizontal scaling possible)
- ✅ Reliability (Docker health checks)
- ✅ Security (multiple layers)
- ✅ Maintainability (clean separation)
- ✅ Performance (caching, polling)
- ✅ Observability (logs, error tracking)
