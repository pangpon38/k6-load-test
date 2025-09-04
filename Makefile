.PHONY: help start stop restart status logs clean dashboard

# Default target
help:
	@echo "K6 Load Testing with Docker Compose"
	@echo "=================================="
	@echo ""
	@echo "Available commands:"
	@echo "  start       - Start InfluxDB and Grafana services"
	@echo "  stop        - Stop all services"
	@echo "  restart     - Restart all services"
	@echo "  status      - Show status of all services"
	@echo "  logs        - Show logs from all services"
	@echo "  clean       - Stop services and remove volumes"
	@echo "  dashboard   - Open Grafana dashboard in browser"
	@echo ""
	@echo "Test Commands (use shell scripts):"
	@echo "  ./scripts/run-smoke-test.sh      - Run smoke test (2 minutes)"
	@echo "  ./scripts/run-15min-test.sh      - Run 15-minute endurance test"
	@echo "  ./scripts/run-load-test.sh       - Run full load test (23 minutes)"
	@echo ""
	@echo "Note: Test commands now use shell scripts for better k6 integration"
	@echo "      and environment variable support via command line or export"
	@echo ""

# Start services
start:
	@echo "🚀 Starting k6 load testing infrastructure..."
	docker compose up -d influxdb grafana
	@echo "⏳ Waiting for services to be ready..."
	@sleep 10
	@echo "✅ Services started successfully!"
	@echo "📊 Grafana: http://localhost:3000 (admin/admin123)"
	@echo "📈 InfluxDB: http://localhost:8086"

# Stop services
stop:
	@echo "🛑 Stopping services..."
	docker compose stop
	@echo "✅ Services stopped"

# Restart services
restart: stop start

# Show service status
status:
	@echo "📊 Service Status:"
	docker compose ps

# Show logs
logs:
	docker compose logs -f

# Clean up everything
clean:
	@echo "🧹 Cleaning up..."
	docker compose down -v
	@echo "✅ Cleanup completed"

# Open dashboard in browser
dashboard:
	@echo "🌐 Opening Grafana dashboard..."
	@if command -v open >/dev/null 2>&1; then \
		open http://localhost:3000; \
	elif command -v xdg-open >/dev/null 2>&1; then \
		xdg-open http://localhost:3000; \
	else \
		echo "Please open http://localhost:3000 in your browser"; \
	fi

# Health check
health:
	@echo "🏥 Checking service health..."
	@curl -s http://localhost:3000/api/health > /dev/null && echo "✅ Grafana is healthy" || echo "❌ Grafana is not responding"
	@curl -s http://localhost:8086/ping > /dev/null && echo "✅ InfluxDB is healthy" || echo "❌ InfluxDB is not responding"
