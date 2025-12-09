# Installation Checklist

Use this checklist to ensure your WhatsApp CRM is properly set up and running.

## ☑️ Pre-Installation

### System Requirements
- [ ] Node.js 20 or higher installed (`node --version`)
- [ ] pnpm installed (`pnpm --version`) or npm
- [ ] PostgreSQL 16 running (local or Docker)
- [ ] Docker & Docker Compose (for deployment)
- [ ] Git installed

### WhatsApp Business Prerequisites
- [ ] Meta Developer account created
- [ ] WhatsApp Business app created in Meta Console
- [ ] Phone Number added to WhatsApp Business
- [ ] Access Token generated (temporary or system user)
- [ ] Phone Number ID obtained

---

## ☑️ Backend Setup

### Database
- [ ] PostgreSQL running on port 5432
- [ ] Database `whatsapp_crm` created
- [ ] Connection string verified

### Environment Variables
- [ ] `.env` file created in `server/` directory
- [ ] `DATABASE_URL` set correctly
- [ ] `BETTER_AUTH_SECRET` set (min 32 chars)
- [ ] `WHATSAPP_VERIFY_TOKEN` set
- [ ] `FRONTEND_URL` set to frontend URL

### Installation
```bash
cd server
```
- [ ] Dependencies installed (`pnpm install`)
- [ ] Migrations generated (`pnpm run db:generate`)
- [ ] Migrations applied (`pnpm run db:migrate`)
- [ ] Server starts successfully (`pnpm run dev`)
- [ ] Health check passes: `curl http://localhost:3000`

### Verify Backend Routes
- [ ] `http://localhost:3000/` returns `{"status":"ok"}`
- [ ] `http://localhost:3000/api/auth/` accessible
- [ ] Webhook endpoint accessible (GET request returns 403)

---

## ☑️ Frontend Setup

### Environment Variables
- [ ] `.env` file created in `client/` directory
- [ ] `VITE_API_URL=http://localhost:3000` set

### Installation
```bash
cd client
```
- [ ] Dependencies installed (`pnpm install`)
- [ ] Server starts successfully (`pnpm run dev`)
- [ ] Frontend accessible at `http://localhost:5173`

### Verify Frontend Routes
- [ ] Home page loads (`/`)
- [ ] Login page accessible (`/login`)
- [ ] Register page accessible (`/register`)
- [ ] No console errors in browser DevTools

---

## ☑️ Webhook Setup (Development)

### Ngrok (or alternative tunnel)
- [ ] ngrok installed (`brew install ngrok` or download)
- [ ] ngrok running (`ngrok http 3000`)
- [ ] HTTPS URL obtained (e.g., `https://abc123.ngrok.io`)
- [ ] Webhook accessible: `https://your-ngrok-url.ngrok.io/webhook/whatsapp`

### Alternative: Production Server
- [ ] Backend deployed to production server
- [ ] HTTPS enabled (required by Meta)
- [ ] Webhook URL: `https://your-domain.com/webhook/whatsapp`

---

## ☑️ WhatsApp Integration

### Meta Developer Console
- [ ] Logged into https://developers.facebook.com/apps
- [ ] WhatsApp app selected
- [ ] Access Token copied
- [ ] Phone Number ID copied

### Webhook Configuration
- [ ] Navigate to WhatsApp → Configuration → Webhook
- [ ] Callback URL field found
- [ ] Verify Token field found
- [ ] Subscribe to webhook fields option found

---

## ☑️ First User Registration

### Create Account
- [ ] Navigate to `http://localhost:5173/register`
- [ ] Fill in: Name, Email, Password
- [ ] Click "Create account"
- [ ] Registration successful (redirects to onboarding)

### Verify Database
- [ ] User exists in `users` table
- [ ] Session exists in `sessions` table
- [ ] Account exists in `accounts` table

---

## ☑️ Onboarding Process

### Step 1: Welcome
- [ ] Welcome page displays correctly
- [ ] Features listed (Unified Inbox, Contact Management, Real-time)
- [ ] "Start Setup" button visible
- [ ] Clicking button navigates to `/onboarding/connect`

### Step 2: Connect Meta App
- [ ] Phone Number ID input field displayed
- [ ] Access Token input field displayed
- [ ] "Verify Connection" button visible
- [ ] Enter your WhatsApp credentials
- [ ] Click "Verify Connection"
- [ ] Verification successful message shown
- [ ] Auto-redirects to `/onboarding/webhook`

### Step 3: Configure Webhook
- [ ] Webhook URL displayed
- [ ] Verify Token displayed
- [ ] Copy buttons work for both fields
- [ ] Instructions clearly listed (6 steps)
- [ ] Links to Meta Console work

### Configure in Meta Console
- [ ] Paste Webhook URL in Callback URL field
- [ ] Paste Verify Token in Verify Token field
- [ ] Click "Verify and Save"
- [ ] Success message shown in Meta Console
- [ ] Webhook fields section visible
- [ ] "messages" field subscribed

### Verify Webhook Configuration
- [ ] Frontend shows "Waiting for webhook verification..."
- [ ] After ~3 seconds, shows "Webhook configured successfully!"
- [ ] Auto-redirects to `/onboarding/finish`
- [ ] Database: `webhookConfigured = true` in `whatsappCredentials` table

### Step 4: Finish
- [ ] Success confirmation displayed
- [ ] All 3 checkmarks shown (Connected, Webhook, Ready)
- [ ] "Go to Inbox" button visible
- [ ] Clicking button navigates to `/inbox`

---

## ☑️ Testing Message Flow

### Incoming Message (Customer → You)
- [ ] Send a WhatsApp message to your business number from your personal phone
- [ ] Check backend logs for webhook POST
- [ ] Check `webhookLogs` table for entry
- [ ] Check `contacts` table - new contact created
- [ ] Check `conversations` table - new conversation created
- [ ] Check `messages` table - message saved with `direction: 'inbound'`
- [ ] Refresh inbox (`/inbox`) - conversation appears
- [ ] Click conversation - opens chat view
- [ ] Message visible in chat interface

### Outgoing Message (You → Customer)
- [ ] Navigate to chat with existing conversation
- [ ] Type a message in input field
- [ ] Press "Send" button (or Enter key)
- [ ] Loading state shows briefly
- [ ] Message appears immediately in chat (blue bubble, right side)
- [ ] Check `messages` table - message saved with `direction: 'outbound'`
- [ ] Check your personal WhatsApp - message received
- [ ] Status indicator updates (✓ sent → ✓✓ delivered → ✓✓ read)

### Status Updates
- [ ] Read message on your personal phone
- [ ] Backend receives status webhook
- [ ] Message status updates in database
- [ ] Frontend shows updated status (✓✓)

---

## ☑️ Frontend Features

### Inbox Page
- [ ] Conversation list displays
- [ ] Conversations sorted by last message time
- [ ] Unread count badges visible
- [ ] Search bar present
- [ ] Settings icon clickable
- [ ] User profile section at bottom
- [ ] Clicking conversation navigates to chat
- [ ] Empty state shown when no conversations

### Chat Interface
- [ ] Messages load correctly
- [ ] Inbound messages (white bubble, left)
- [ ] Outbound messages (blue bubble, right)
- [ ] Message timestamps formatted
- [ ] Status indicators on outbound messages
- [ ] Message input field works
- [ ] Send button enabled when text present
- [ ] Enter key sends message
- [ ] Auto-scroll to latest message
- [ ] Contact info visible (desktop)
- [ ] Back button works (mobile)

### Real-time Updates
- [ ] Conversations list auto-refreshes every 5 seconds
- [ ] Messages auto-refresh every 3 seconds (when chat open)
- [ ] New messages appear automatically
- [ ] No page refresh needed

---

## ☑️ Database Verification

### Tables Exist
```sql
SELECT tablename FROM pg_tables WHERE schemaname = 'public';
```
- [ ] users
- [ ] sessions
- [ ] accounts
- [ ] whatsappCredentials
- [ ] contacts
- [ ] conversations
- [ ] messages
- [ ] webhookLogs

### Sample Queries
```sql
-- Check users
SELECT * FROM users;

-- Check WhatsApp credentials
SELECT * FROM whatsappCredentials;

-- Check contacts
SELECT * FROM contacts;

-- Check conversations
SELECT * FROM conversations;

-- Check messages
SELECT * FROM messages ORDER BY timestamp DESC LIMIT 10;

-- Check webhook logs
SELECT * FROM webhookLogs ORDER BY createdAt DESC LIMIT 10;
```

---

## ☑️ Production Deployment

### Docker Setup
- [ ] `docker-compose.yml` exists
- [ ] `.env.docker` configured with production values
- [ ] `deploy.sh` is executable (`chmod +x deploy.sh`)

### Environment Variables (Production)
- [ ] `BETTER_AUTH_SECRET` - strong random string (32+ chars)
- [ ] `BETTER_AUTH_URL` - production backend URL (https)
- [ ] `WHATSAPP_VERIFY_TOKEN` - secure random token
- [ ] `FRONTEND_URL` - production frontend URL (https)
- [ ] `DATABASE_URL` - production database connection

### Deployment
- [ ] Run `./deploy.sh`
- [ ] Backend container running (`docker ps`)
- [ ] Postgres container running (`docker ps`)
- [ ] Migrations applied automatically
- [ ] Health check passing
- [ ] Logs clean (`docker-compose logs -f backend`)

### Production Checklist
- [ ] HTTPS enabled (required for webhooks)
- [ ] Webhook URL uses production domain
- [ ] Webhook re-configured in Meta Console with production URL
- [ ] Firewall allows inbound on port 3000 (or custom)
- [ ] Database backups configured
- [ ] Monitoring set up
- [ ] Error tracking enabled
- [ ] Log rotation configured

---

## ☑️ Security Verification

### Authentication
- [ ] Login works
- [ ] Logout works
- [ ] Session persists across page reloads
- [ ] Session expires after 7 days
- [ ] Protected routes redirect to login when not authenticated
- [ ] Cannot access other users' data

### API Security
- [ ] All API routes require authentication (except auth routes)
- [ ] CORS configured correctly
- [ ] Tokens not exposed in frontend
- [ ] Password hashed in database
- [ ] No sensitive data in logs

---

## ☑️ Performance

### Frontend
- [ ] Page loads in < 3 seconds
- [ ] Images/assets load quickly
- [ ] No console errors
- [ ] TanStack Query caching works
- [ ] Polling doesn't cause UI lag

### Backend
- [ ] API responses in < 500ms
- [ ] Webhook responds in < 1 second
- [ ] Database queries optimized
- [ ] No N+1 query issues
- [ ] Connection pooling configured

---

## ☑️ Troubleshooting

If anything fails, check:

### Backend Issues
- [ ] Check `docker-compose logs -f backend`
- [ ] Verify DATABASE_URL is correct
- [ ] Check PostgreSQL is running
- [ ] Verify all environment variables set
- [ ] Check port 3000 not in use

### Frontend Issues
- [ ] Check browser console (F12)
- [ ] Verify VITE_API_URL points to backend
- [ ] Check Network tab for failed requests
- [ ] Clear browser cache & cookies
- [ ] Try incognito mode

### Webhook Issues
- [ ] Check `webhookLogs` table
- [ ] Verify ngrok/tunnel is running
- [ ] Check Meta Console webhook configuration
- [ ] Verify verify token matches
- [ ] Test webhook with curl:
  ```bash
  curl -X GET "http://localhost:3000/webhook/whatsapp?hub.mode=subscribe&hub.verify_token=your-token&hub.challenge=test"
  ```

### Database Issues
- [ ] Check connection: `psql -U postgres -d whatsapp_crm`
- [ ] Verify migrations applied: check `drizzle` schema table
- [ ] Check table structure matches schema

---

## ✅ Success Criteria

Your WhatsApp CRM is fully functional when:

✅ Users can register and login  
✅ Onboarding flow completes successfully  
✅ Webhook receives Meta verification  
✅ Incoming messages appear in inbox  
✅ Outgoing messages send successfully  
✅ Message status updates work  
✅ Real-time polling shows new messages  
✅ All UI components render correctly  
✅ No errors in logs or console  
✅ Production deployment works

---

## 🎉 Congratulations!

If all checkboxes are marked, your WhatsApp CRM is ready for production use!

**Next Steps:**
1. Add your branding (logo, colors)
2. Customize UI to match your design
3. Add more features from the roadmap
4. Set up monitoring & analytics
5. Start onboarding customers!

---

**Need Help?**
- Check [README.md](./README.md) for detailed documentation
- Review [ARCHITECTURE.md](./ARCHITECTURE.md) for system design
- Inspect database tables for data flow
- Enable debug logging for troubleshooting
