#!/bin/bash

echo "🚀 Deploying WhatsApp CRM..."

# Load environment variables
if [ -f .env.docker ]; then
    export $(cat .env.docker | xargs)
fi

# Build and start services
echo "📦 Building Docker images..."
docker-compose build

echo "🔄 Starting services..."
docker-compose up -d

# Wait for database to be ready
echo "⏳ Waiting for database..."
sleep 5

# Run migrations
echo "🗄️ Running database migrations..."
docker-compose exec backend pnpm run db:migrate

echo "✅ Deployment complete!"
echo ""
echo "Backend: http://localhost:3000"
echo "Database: postgresql://postgres:postgres@localhost:5432/whatsapp_crm"
echo ""
echo "To view logs:"
echo "  docker-compose logs -f backend"
echo ""
echo "To stop services:"
echo "  docker-compose down"
