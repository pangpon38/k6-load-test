.env #!/bin/bash

# K6 Smoke Test Runner
# This script runs the smoke test with proper environment variable support

set -e  # Exit on any error

# Default configuration
DEFAULT_BASE_URL="https://bk-api-uat.minordigital.com"
DEFAULT_DURATION="2m"
DEFAULT_VUS="10"

# Use environment variables or defaults
BASE_URL="${BASE_URL:-$DEFAULT_BASE_URL}"
DURATION="${DURATION:-$DEFAULT_DURATION}"
VUS="${VUS:-$DEFAULT_VUS}"

echo "🚀 Starting K6 Smoke Test"
echo "========================="
echo "📡 Base URL: $BASE_URL"
echo "⏱️  Duration: $DURATION"
echo "👥 Virtual Users: $VUS"
echo "📊 Metrics will be sent to InfluxDB"
echo "📈 View results in Grafana at http://localhost:3000"
echo ""

# Check if services are running
echo "🏥 Checking service health..."
if ! curl -s http://localhost:3000/api/health > /dev/null; then
    echo "❌ Grafana is not running. Please start services first with: make start"
    exit 1
fi

if ! curl -s http://localhost:8086/ping > /dev/null; then
    echo "❌ InfluxDB is not running. Please start services first with: make start"
    exit 1
fi

echo "✅ Services are healthy"
echo ""

# Run the test
echo "🧪 Running smoke test..."
docker compose --profile run-tests run --rm k6 run \
    -e BASE_URL="$BASE_URL" \
    -e DURATION="$DURATION" \
    -e VUS="$VUS" \
    --duration "$DURATION" \
    --vus "$VUS" \
    /scripts/single-client-smoke-test.js

echo ""
echo "✅ Smoke test completed!"
echo "📊 Check Grafana dashboard for detailed metrics"
