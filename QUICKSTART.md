# Quick Start Guide

## Prerequisites
- Node.js 20+
- pnpm
- PostgreSQL 16
- WhatsApp Business account with Cloud API access

## Development Setup (5 minutes)

### 1. Database Setup
```bash
# Start PostgreSQL (if using Docker)
docker run -d \
  --name postgres \
  -e POSTGRES_DB=whatsapp_crm \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  postgres:16-alpine
```

### 2. Backend Setup
```bash
cd server

# Install dependencies
pnpm install

# Copy and configure environment
cp .env.example .env
# Edit .env with your settings

# Generate and run migrations
pnpm run db:generate
pnpm run db:migrate

# Start server
pnpm run dev
```

Backend will be available at: http://localhost:3000

### 3. Frontend Setup
```bash
cd client

# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env

# Start development server
pnpm run dev
```

Frontend will be available at: http://localhost:5173

### 4. Expose Webhook (Development Only)
```bash
# Install ngrok
brew install ngrok  # macOS
# or download from https://ngrok.com

# Expose port 3000
ngrok http 3000
```

Copy the ngrok URL (e.g., https://abc123.ngrok.io) for webhook configuration.

### 5. Configure WhatsApp

1. Go to [Meta Developer Console](https://developers.facebook.com/apps)
2. Create or select your WhatsApp app
3. Get your:
   - Phone Number ID
   - Access Token (temporary or system user)
4. Configure webhook (during onboarding):
   - Callback URL: `https://your-ngrok-url.ngrok.io/webhook/whatsapp`
   - Verify Token: (generated during onboarding)
   - Subscribe to: `messages`

### 6. Test Application

1. Open http://localhost:5173
2. Register a new account
3. Complete onboarding wizard:
   - Step 1: Welcome
   - Step 2: Enter WhatsApp credentials
   - Step 3: Configure webhook in Meta Console
   - Step 4: Done!
4. Go to inbox and start messaging

## Production Deployment

### Using Docker Compose
```bash
# Configure environment
cp .env.docker .env.docker.local
# Edit with production values

# Deploy
chmod +x deploy.sh
./deploy.sh
```

### Manual Deployment
```bash
# Build backend
cd server
pnpm install --prod
pnpm run build

# Run migrations
pnpm run db:migrate

# Start server
NODE_ENV=production pnpm start
```

## Common Issues

### Database Connection Failed
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env
- Verify credentials

### Webhook Not Receiving Messages
- Check ngrok is running
- Verify webhook URL in Meta Console
- Check verify token matches
- Review webhook logs in database

### Authentication Not Working
- Check BETTER_AUTH_SECRET is set (min 32 chars)
- Clear browser cookies
- Verify sessions table exists

## Need Help?

Check the full [README.md](./README.md) for detailed documentation.
