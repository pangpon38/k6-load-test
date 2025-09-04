#!/bin/bash

# K6 Full Load Test Runner
# This script runs the comprehensive load test with realistic patterns

set -e  # Exit on any error

# Default configuration
DEFAULT_BASE_URL="https://bk-api-uat.minordigital.com"

# Use environment variables or defaults
BASE_URL="${BASE_URL:-$DEFAULT_BASE_URL}"

echo "🚀 Starting K6 Full Load Test"
echo "============================="
echo "📡 Base URL: $BASE_URL"
echo "⏱️  Duration: 23 minutes (staged load pattern)"
echo "👥 Virtual Users: 5 → 20 → 50 → 10 → 0"
echo "📊 Metrics will be sent to InfluxDB"
echo "📈 View results in Grafana at http://localhost:3000"
echo "🎯 Purpose: Comprehensive load testing with realistic patterns"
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
echo "🧪 Running comprehensive load test..."
docker compose --profile run-tests run --rm k6 run \
    -e BASE_URL="$BASE_URL" \
    /scripts/single-client-load-test.js

echo ""
echo "✅ Full load test completed!"
echo "📊 Check Grafana dashboard for detailed metrics"
echo "📈 Review performance thresholds and error rates"
echo "🎯 This test covered warm-up, sustained load, stress testing, and cool-down phases"
