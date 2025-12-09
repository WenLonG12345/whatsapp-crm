# WhatsApp CRM SaaS - Complete Technical Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Database Schema](#database-schema)
6. [WhatsApp Integration](#whatsapp-integration)
7. [Message Flow](#message-flow)
8. [Setup & Installation](#setup--installation)
9. [Deployment](#deployment)
10. [API Reference](#api-reference)

---

## Project Overview

A production-ready WhatsApp CRM SaaS application that allows users to connect their WhatsApp Business accounts and manage all customer conversations from a unified web dashboard.

### Core Features
- ✅ WhatsApp Business Cloud API integration
- ✅ User authentication with better-auth
- ✅ Beautiful onboarding wizard (4 steps)
- ✅ Real-time message syncing
- ✅ Contact management
- ✅ Conversation threads
- ✅ Message status tracking (sent/delivered/read)
- ✅ Webhook handler for incoming messages
- ✅ Docker deployment ready

---

## Architecture

```
┌─────────────────┐
│   Customer      │
│   WhatsApp      │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  WhatsApp Cloud API (Meta)          │
└────────┬────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  Webhook Handler                     │
│  POST /webhook/whatsapp             │
│  - Verify signature                 │
│  - Parse incoming messages          │
│  - Save to database                 │
│  - Return 200 < 1 second            │
└────────┬────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  Backend (Hono.js)                  │
│  - better-auth                      │
│  - Hono RPC                         │
│  - Drizzle ORM                      │
└────────┬────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  Database (Postgres)                │
│  - Users & Sessions                 │
│  - WhatsApp Credentials             │
│  - Contacts & Conversations         │
│  - Messages & Webhook Logs          │
└─────────────────────────────────────┘
         ▲
         │
┌────────┴────────────────────────────┐
│  Frontend (React + TanStack)        │
│  - TanStack Router                  │
│  - TanStack Query                   │
│  - better-auth client               │
│  - Tailwind CSS                     │
└─────────────────────────────────────┘
```

---

## Tech Stack

### Backend
- **Runtime**: Node.js 20
- **Framework**: Hono.js (ultra-fast web framework)
- **Authentication**: better-auth with Drizzle adapter
- **Database**: PostgreSQL 16
- **ORM**: Drizzle ORM
- **Validation**: Zod
- **API**: Hono RPC for type-safe client-server communication

### Frontend
- **Framework**: React 19
- **Language**: TypeScript
- **Router**: TanStack Router (file-based routing)
- **Data Fetching**: TanStack Query (with polling)
- **Styling**: Tailwind CSS 4
- **Build Tool**: Vite

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Database**: PostgreSQL (containerized)
- **Reverse Proxy**: (Nginx/Caddy - recommended for production)

---

## Project Structure

```
whatsapp-crm/
├── client/                          # Frontend application
│   ├── src/
│   │   ├── components/
│   │   │   ├── onboarding/
│   │   │   │   ├── Stepper.tsx
│   │   │   │   ├── WelcomeStep.tsx
│   │   │   │   ├── ConnectStep.tsx
│   │   │   │   ├── WebhookStep.tsx
│   │   │   │   └── FinishStep.tsx
│   │   │   └── Header.tsx
│   │   ├── lib/
│   │   │   ├── api.ts             # API client & helpers
│   │   │   └── auth.ts            # better-auth client
│   │   ├── routes/
│   │   │   ├── __root.tsx
│   │   │   ├── index.tsx
│   │   │   ├── login.tsx
│   │   │   ├── register.tsx
│   │   │   ├── onboarding.tsx
│   │   │   ├── onboarding/
│   │   │   │   ├── index.tsx
│   │   │   │   ├── connect.tsx
│   │   │   │   ├── webhook.tsx
│   │   │   │   └── finish.tsx
│   │   │   ├── inbox.tsx
│   │   │   └── chat.$conversationId.tsx
│   │   ├── main.tsx
│   │   └── styles.css
│   ├── package.json
│   └── vite.config.ts
│
├── server/                          # Backend application
│   ├── src/
│   │   ├── auth/
│   │   │   ├── index.ts           # better-auth config
│   │   │   └── middleware.ts      # Auth middleware
│   │   ├── db/
│   │   │   ├── schema/
│   │   │   │   └── index.ts       # Drizzle schemas
│   │   │   ├── migrations/        # Generated migrations
│   │   │   ├── index.ts           # DB connection
│   │   │   └── migrate.ts         # Migration runner
│   │   ├── lib/
│   │   │   ├── schemas.ts         # Zod schemas
│   │   │   └── utils.ts           # Helper functions
│   │   ├── routes/
│   │   │   ├── onboarding.ts      # Onboarding RPC routes
│   │   │   ├── whatsapp.ts        # WhatsApp RPC routes
│   │   │   └── webhook.ts         # Webhook handler
│   │   └── index.ts               # Main server file
│   ├── Dockerfile
│   ├── drizzle.config.ts
│   ├── package.json
│   └── tsconfig.json
│
├── docker-compose.yml
├── deploy.sh
├── .env.docker
└── README.md
```

---

## Database Schema

### Users Table
```typescript
{
  id: string (PK)
  name: string
  email: string (unique)
  emailVerified: boolean
  image?: string
  createdAt: timestamp
  updatedAt: timestamp
}
```

### Sessions Table
```typescript
{
  id: string (PK)
  userId: string (FK → users.id)
  expiresAt: timestamp
  ipAddress?: string
  userAgent?: string
  createdAt: timestamp
  updatedAt: timestamp
}
```

### Accounts Table
```typescript
{
  id: string (PK)
  userId: string (FK → users.id)
  accountId: string
  providerId: string
  accessToken?: string
  refreshToken?: string
  expiresAt?: timestamp
  password?: string (hashed)
  createdAt: timestamp
  updatedAt: timestamp
}
```

### WhatsApp Credentials Table
```typescript
{
  id: uuid (PK)
  userId: string (FK → users.id, unique)
  accessToken: string
  phoneNumberId: string
  phoneNumber?: string
  businessAccountId?: string
  verifyToken: string
  webhookConfigured: boolean
  webhookVerifiedAt?: timestamp
  createdAt: timestamp
  updatedAt: timestamp
}
```

### Contacts Table
```typescript
{
  id: uuid (PK)
  userId: string (FK → users.id)
  whatsappId: string
  phoneNumber: string
  name?: string
  profilePictureUrl?: string
  lastMessageAt?: timestamp
  createdAt: timestamp
  updatedAt: timestamp
}
```

### Conversations Table
```typescript
{
  id: uuid (PK)
  userId: string (FK → users.id)
  contactId: uuid (FK → contacts.id)
  lastMessageId?: uuid (FK → messages.id)
  lastMessageAt?: timestamp
  unreadCount: string
  archived: boolean
  createdAt: timestamp
  updatedAt: timestamp
}
```

### Messages Table
```typescript
{
  id: uuid (PK)
  conversationId: uuid (FK → conversations.id)
  whatsappMessageId: string (unique)
  direction: 'inbound' | 'outbound'
  status: 'sent' | 'delivered' | 'read' | 'failed'
  type: 'text' | 'image' | 'video' | 'document' | 'audio'
  content?: string
  mediaUrl?: string
  mimeType?: string
  timestamp: timestamp
  createdAt: timestamp
  updatedAt: timestamp
}
```

### Webhook Logs Table
```typescript
{
  id: uuid (PK)
  userId?: string (FK → users.id)
  method: 'GET' | 'POST'
  payload: string (JSON)
  status: 'success' | 'error'
  errorMessage?: string
  createdAt: timestamp
}
```

---

## WhatsApp Integration

### 1. Onboarding Flow

#### Step 1: Welcome
- Display branding and features
- Explain what WhatsApp CRM does
- "Start Setup" button → navigate to /onboarding/connect

#### Step 2: Connect Meta App
```typescript
// User inputs:
- Phone Number ID
- Access Token (temporary or system user token)

// Frontend validates and calls:
POST /api/onboarding/verify-token
{
  phoneNumberId: string,
  accessToken: string
}

// Backend verifies by calling:
GET https://graph.facebook.com/v19.0/{phoneNumberId}
Authorization: Bearer {accessToken}

// On success:
- Save credentials to whatsappCredentials table
- Generate unique verifyToken
- Return webhookUrl and verifyToken
```

#### Step 3: Configure Webhook
```typescript
// Display to user:
Callback URL: https://your-domain.com/webhook/whatsapp
Verify Token: {generated_token}

// Instructions:
1. Go to Meta Developer Console
2. Navigate to WhatsApp → Configuration → Webhook
3. Enter Callback URL
4. Enter Verify Token
5. Click "Verify and Save"
6. Subscribe to "messages" field

// Frontend polls every 3 seconds:
GET /api/onboarding/webhook-status

// When webhook is verified:
- webhookConfigured = true
- Navigate to /onboarding/finish
```

#### Step 4: Finish
- Confirmation screen
- "Go to Inbox" button → navigate to /inbox

### 2. Webhook Handler

#### GET /webhook/whatsapp (Verification)
```typescript
// Meta sends:
GET /webhook/whatsapp?hub.mode=subscribe&hub.verify_token={token}&hub.challenge={challenge}

// We verify:
if (hub.mode === 'subscribe' && hub.verify_token === process.env.WHATSAPP_VERIFY_TOKEN) {
  // Mark webhook as configured
  return hub.challenge (200)
} else {
  return 403
}
```

#### POST /webhook/whatsapp (Receive Messages)
```typescript
// Meta sends webhook payload:
{
  object: "whatsapp_business_account",
  entry: [{
    id: "...",
    changes: [{
      value: {
        messaging_product: "whatsapp",
        metadata: {
          display_phone_number: "...",
          phone_number_id: "..."
        },
        contacts: [{
          profile: { name: "..." },
          wa_id: "..."
        }],
        messages: [{
          from: "1234567890",
          id: "wamid.xxx",
          timestamp: "1234567890",
          type: "text",
          text: { body: "Hello" }
        }]
      },
      field: "messages"
    }]
  }]
}

// Processing:
1. Log webhook for debugging
2. Extract phoneNumberId
3. Find user by phoneNumberId
4. For each message:
   - Find or create contact
   - Find or create conversation
   - Check for duplicate message
   - Save message to database
   - Update conversation metadata
5. Return 200 within 1 second
```

### 3. Sending Messages

```typescript
// Frontend:
POST /api/whatsapp/send-message
{
  to: string,           // Phone number
  message: string,
  conversationId?: string
}

// Backend:
1. Get user's WhatsApp credentials
2. Call WhatsApp API:
   POST https://graph.facebook.com/v19.0/{phoneNumberId}/messages
   {
     messaging_product: "whatsapp",
     recipient_type: "individual",
     to: "1234567890",
     type: "text",
     text: { body: "Hello" }
   }
3. Find or create contact
4. Find or create conversation
5. Save outbound message to database
6. Return success
```

---

## Message Flow

### Incoming Message Flow
```
Customer sends WhatsApp message
         ↓
WhatsApp Cloud API processes message
         ↓
Meta sends webhook POST to /webhook/whatsapp
         ↓
Backend receives webhook (< 1 second response)
         ↓
Parse message payload
         ↓
Find user by phoneNumberId
         ↓
Find or create contact
         ↓
Find or create conversation
         ↓
Check for duplicate message (by whatsappMessageId)
         ↓
Save message to database (direction: inbound, status: delivered)
         ↓
Update conversation (lastMessage, lastMessageAt, unreadCount++)
         ↓
Frontend polls /api/whatsapp/conversations (every 5 seconds)
         ↓
Frontend polls /api/whatsapp/messages (every 3 seconds if chat open)
         ↓
Message appears in UI
```

### Outgoing Message Flow
```
User types message in UI
         ↓
Click "Send" button
         ↓
Frontend calls POST /api/whatsapp/send-message
         ↓
Backend gets user's WhatsApp credentials
         ↓
Backend calls WhatsApp Cloud API
         ↓
WhatsApp API returns message ID
         ↓
Backend finds or creates contact
         ↓
Backend finds or creates conversation
         ↓
Save message to database (direction: outbound, status: sent)
         ↓
Update conversation (lastMessage, lastMessageAt)
         ↓
Return success to frontend
         ↓
Frontend invalidates queries (TanStack Query)
         ↓
Message appears in UI immediately
         ↓
WhatsApp sends status updates via webhook (delivered, read)
         ↓
Backend updates message status in database
```

---

## Setup & Installation

### Prerequisites
- Node.js 20+
- pnpm (or npm)
- PostgreSQL 16
- Docker & Docker Compose (for deployment)
- WhatsApp Business App with Cloud API access

### Local Development Setup

#### 1. Clone Repository
```bash
git clone <your-repo>
cd whatsapp-crm
```

#### 2. Backend Setup
```bash
cd server

# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env

# Edit .env with your values:
# DATABASE_URL=postgresql://postgres:postgres@localhost:5432/whatsapp_crm
# BETTER_AUTH_SECRET=your-secret-min-32-chars
# WHATSAPP_VERIFY_TOKEN=your-webhook-token

# Generate Drizzle migrations
pnpm run db:generate

# Run migrations
pnpm run db:migrate

# Start development server
pnpm run dev
```

#### 3. Frontend Setup
```bash
cd client

# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env

# Edit .env:
# VITE_API_URL=http://localhost:3000

# Start development server
pnpm run dev
```

#### 4. Access Application
- Frontend: http://localhost:5173
- Backend: http://localhost:3000
- Webhook: http://localhost:3000/webhook/whatsapp

### Exposing Webhook (Development)

For local development, use ngrok to expose your webhook:

```bash
ngrok http 3000
```

Use the ngrok URL as your webhook URL in Meta Developer Console.

---

## Deployment

### Option 1: Docker Compose (Recommended)

#### 1. Configure Environment
```bash
# Edit .env.docker
BETTER_AUTH_SECRET=your-super-secret-key-min-32-chars
BETTER_AUTH_URL=https://api.your-domain.com
WHATSAPP_VERIFY_TOKEN=your-webhook-verify-token
FRONTEND_URL=https://your-domain.com
```

#### 2. Deploy
```bash
chmod +x deploy.sh
./deploy.sh
```

#### 3. Verify Deployment
```bash
# Check services
docker-compose ps

# View logs
docker-compose logs -f backend

# Test health check
curl http://localhost:3000/
```

### Option 2: Manual Deployment

#### 1. Build Backend
```bash
cd server
pnpm install
pnpm run build
```

#### 2. Run Migrations
```bash
pnpm run db:migrate
```

#### 3. Start Server
```bash
NODE_ENV=production pnpm start
```

### Production Checklist

- [ ] Set strong BETTER_AUTH_SECRET (min 32 chars)
- [ ] Use system user token for WhatsApp (not temporary)
- [ ] Enable HTTPS (required for webhooks)
- [ ] Configure CORS with actual frontend domain
- [ ] Set up database backups
- [ ] Configure logging & monitoring
- [ ] Set up reverse proxy (Nginx/Caddy)
- [ ] Enable webhook signature verification
- [ ] Set up rate limiting
- [ ] Configure environment-specific settings

---

## API Reference

### Authentication Endpoints

#### POST /api/auth/sign-up
Register a new user.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "user": { "id": "...", "email": "...", "name": "..." },
  "session": { "id": "...", "expiresAt": "..." }
}
```

#### POST /api/auth/sign-in
Login existing user.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": { "id": "...", "email": "...", "name": "..." },
  "session": { "id": "...", "expiresAt": "..." }
}
```

### Onboarding Endpoints

#### POST /api/onboarding/verify-token
Verify WhatsApp credentials.

**Headers:**
```
Cookie: session={session_token}
```

**Request:**
```json
{
  "phoneNumberId": "123456789012345",
  "accessToken": "EAAxxxxxxxxxx"
}
```

**Response:**
```json
{
  "success": true,
  "data": { /* WhatsApp API response */ }
}
```

#### POST /api/onboarding/save-credentials
Save WhatsApp credentials.

**Request:**
```json
{
  "phoneNumberId": "123456789012345",
  "accessToken": "EAAxxxxxxxxxx",
  "phoneNumber": "+1234567890",
  "businessAccountId": "12345"
}
```

**Response:**
```json
{
  "success": true,
  "webhookUrl": "https://your-domain.com/webhook/whatsapp",
  "verifyToken": "generated-token-xyz"
}
```

#### GET /api/onboarding/webhook-status
Check webhook configuration status.

**Response:**
```json
{
  "configured": true,
  "verifiedAt": "2024-01-01T00:00:00.000Z"
}
```

### WhatsApp Endpoints

#### POST /api/whatsapp/send-message
Send a message.

**Request:**
```json
{
  "to": "+1234567890",
  "message": "Hello, World!",
  "conversationId": "uuid-optional"
}
```

**Response:**
```json
{
  "success": true,
  "messageId": "uuid",
  "whatsappMessageId": "wamid.xxx"
}
```

#### GET /api/whatsapp/contacts
List all contacts.

**Response:**
```json
{
  "contacts": [
    {
      "id": "uuid",
      "whatsappId": "1234567890",
      "phoneNumber": "+1234567890",
      "name": "John Doe",
      "lastMessageAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

#### GET /api/whatsapp/conversations
List all conversations.

**Response:**
```json
{
  "conversations": [
    {
      "id": "uuid",
      "contact": { /* contact object */ },
      "lastMessage": { /* message object */ },
      "lastMessageAt": "2024-01-01T00:00:00.000Z",
      "unreadCount": "3"
    }
  ]
}
```

#### POST /api/whatsapp/messages
Get messages in a conversation.

**Request:**
```json
{
  "conversationId": "uuid",
  "limit": 50,
  "offset": 0
}
```

**Response:**
```json
{
  "messages": [
    {
      "id": "uuid",
      "direction": "inbound",
      "status": "delivered",
      "type": "text",
      "content": "Hello!",
      "timestamp": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

---

## Environment Variables

### Backend (.env)
```bash
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/whatsapp_crm

# Server
PORT=3000
NODE_ENV=development

# Better Auth
BETTER_AUTH_SECRET=your-secret-key-min-32-chars
BETTER_AUTH_URL=http://localhost:3000

# WhatsApp
WHATSAPP_VERIFY_TOKEN=your-webhook-verify-token

# Frontend URL (CORS)
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```bash
VITE_API_URL=http://localhost:3000
```

---

## Security Considerations

1. **Authentication**
   - better-auth handles session management
   - Sessions stored in database
   - 7-day expiration with 1-day update age
   - HTTP-only cookies for session tokens

2. **WhatsApp Credentials**
   - Access tokens encrypted at rest (implement in production)
   - Never expose tokens in frontend
   - Use system user tokens (permanent), not temporary

3. **Webhook Security**
   - Verify webhook signatures (implement HMAC SHA256)
   - Validate payload structure
   - Log all webhook attempts
   - Return 200 even on errors (to prevent retries)

4. **API Security**
   - Auth middleware on all protected routes
   - Zod validation on all inputs
   - Rate limiting (implement in production)
   - CORS restricted to frontend domain

---

## Performance Optimization

1. **Database**
   - Index on frequently queried columns (userId, phoneNumberId, whatsappId)
   - Connection pooling
   - Query optimization with Drizzle

2. **Frontend**
   - TanStack Query caching
   - Polling intervals:
     - Conversations: 5 seconds
     - Messages: 3 seconds (when chat open)
   - Lazy loading for routes
   - Code splitting

3. **Backend**
   - Fast JSON parsing with Hono
   - Minimal middleware
   - Efficient webhook processing
   - Background jobs for heavy operations

---

## Troubleshooting

### Webhook Not Working
- Check ngrok/tunnel is running
- Verify verify token matches
- Check Meta Developer Console webhook status
- Review webhook logs in database
- Ensure webhook returns 200 < 1 second

### Messages Not Appearing
- Check frontend polling is working
- Verify WhatsApp credentials are correct
- Check database for messages
- Review webhook logs
- Verify contact/conversation creation

### Authentication Issues
- Clear cookies
- Check BETTER_AUTH_SECRET is set
- Verify DATABASE_URL is correct
- Check sessions table

---

## Future Enhancements

- [ ] Message templates support
- [ ] Media messages (images, videos, documents)
- [ ] Group chat support
- [ ] Message search
- [ ] Contact tags/labels
- [ ] Canned responses
- [ ] Team collaboration (multiple users)
- [ ] Analytics dashboard
- [ ] Automated responses
- [ ] Message scheduling
- [ ] WhatsApp Business API migration to system user token

---

## Support & Resources

- **WhatsApp Cloud API Docs**: https://developers.facebook.com/docs/whatsapp/cloud-api
- **Hono.js Docs**: https://hono.dev
- **better-auth Docs**: https://better-auth.com
- **Drizzle ORM Docs**: https://orm.drizzle.team
- **TanStack Router**: https://tanstack.com/router
- **TanStack Query**: https://tanstack.com/query

---

## License

MIT License - See LICENSE file for details.

---

**Built with ❤️ for production use**
