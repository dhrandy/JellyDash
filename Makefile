.PHONY: help setup start stop restart logs clean demo build test

# Default target
help:
	@echo "Media Server Dashboard - Available Commands"
	@echo ""
	@echo "Setup & Start:"
	@echo "  make setup          - Run automated setup"
	@echo "  make start          - Start all services"
	@echo "  make demo           - Start with demo Jellyfin/Sonarr/Radarr"
	@echo ""
	@echo "Management:"
	@echo "  make stop           - Stop all services"
	@echo "  make restart        - Restart all services"
	@echo "  make logs           - View logs (Ctrl+C to exit)"
	@echo "  make status         - Show service status"
	@echo ""
	@echo "Development:"
	@echo "  make build          - Rebuild containers"
	@echo "  make clean          - Stop and remove all containers/volumes"
	@echo "  make test           - Run tests"
	@echo ""
	@echo "Quick Start:"
	@echo "  make setup && make start"

# Run the setup script
setup:
	@chmod +x setup.sh
	@./setup.sh

# Start services
start:
	@echo "Starting Media Server Dashboard..."
	@docker-compose up -d
	@echo ""
	@echo "Services started!"
	@echo "Dashboard: http://localhost:3000"
	@echo "API: http://localhost:3001"
	@echo ""
	@echo "Run 'make logs' to view logs"

# Start with demo services
demo:
	@echo "Starting with demo services..."
	@docker-compose -f docker-compose-complete.yml --profile demo up -d
	@echo ""
	@echo "All services started!"
	@echo "Dashboard: http://localhost:3000"
	@echo "Jellyfin: http://localhost:8096"
	@echo "Sonarr: http://localhost:8989"
	@echo "Radarr: http://localhost:7878"

# Stop services
stop:
	@echo "Stopping services..."
	@docker-compose down
	@echo "Services stopped"

# Restart services
restart:
	@echo "Restarting services..."
	@docker-compose restart
	@echo "Services restarted"

# View logs
logs:
	@docker-compose logs -f

# Show status
status:
	@docker-compose ps

# Rebuild containers
build:
	@echo "Rebuilding containers..."
	@docker-compose build --no-cache
	@echo "Rebuild complete"

# Clean everything
clean:
	@echo "Stopping and removing containers, volumes, and networks..."
	@docker-compose down -v
	@echo "Cleaned"

# Run tests
test:
	@echo "Running tests..."
	@npm test
