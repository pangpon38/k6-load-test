#!/bin/bash

# K6 15-Minute Test Runner
# This script runs the single client 15-minute endurance test

set -e  # Exit on any error

# Default configuration
DEFAULT_BASE_URL="https://bk-api-uat.minordigital.com"

# Use environment variables or defaults
BASE_URL="${BASE_URL:-$DEFAULT_BASE_URL}"

echo "🚀 Starting K6 Single Client 15-Minute Test"
echo "==========================================="
echo "📡 Base URL: $BASE_URL"
echo "⏱️  Duration: 15 minutes"
echo "👤 Virtual Users: 1 (single client)"
echo "📊 Metrics will be sent to InfluxDB"
echo "📈 View results in Grafana at http://localhost:3000"
echo "🎯 Purpose: Single client endurance testing for 15 minutes"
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
echo "🧪 Running 15-minute endurance test..."
docker compose --profile run-tests run --rm k6 run \
    -e BASE_URL="$BASE_URL" \
    /scripts/single-client-15min-test.js

echo ""
echo "✅ 15-minute test completed!"
echo "📊 Check Grafana dashboard for detailed metrics"
echo "📈 Review performance thresholds and error rates"
echo "🎯 This test focused on single client endurance over 15 minutes"
