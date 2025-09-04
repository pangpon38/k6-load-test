# k6 Load Testing Project

This project contains load testing scripts using k6, a modern load testing tool, with Docker Compose setup for monitoring and visualization.

## Prerequisites

- Docker and Docker Compose installed
- k6 installed locally (✅ Already installed - version 1.2.3) - Optional for local testing

## Project Structure

```
k6-load-test/
├── scripts/           # k6 test scripts
│   ├── single-client-smoke-test.js
│   ├── single-client-load-test.js
│   ├── single-client-15min-test.js
│   └── utils/         # Utility functions
│       └── summary.js
├── results/           # Test results and reports
├── grafana/           # Grafana configuration
│   └── datasources/   # Data source configurations
├── docker-compose.yml # Docker services configuration
├── Makefile          # Convenient commands
└── README.md
```

## Quick Start

### 🐳 Docker Setup (Recommended)

```bash
# Start the monitoring infrastructure
make start

# Run a quick smoke test (2 minutes)
make test-quick

# Run your custom 15-minute single client test
make test-single-client-15min

# Run full load test (16 minutes)
make test

# View Grafana dashboard
make dashboard

# Check service status
make status

# Stop services
make stop
```

**Access URLs:**
- **Grafana Dashboard**: http://localhost:3000 (admin/admin123)
- **InfluxDB**: http://localhost:8086

### 🖥️ Local k6 Testing

```bash
# Run a basic load test
k6 run scripts/single-client-15min-test.js

# Run with custom options
k6 run --vus 20 --duration 30s scripts/single-client-15min-test.js

# Run with custom environment variables
k6 run -e BASE_URL=https://api.example.com scripts/single-client-15min-test.js
```

## Test Scripts

### single-client-smoke-test.js
A quick smoke test that:
- Validates endpoint functionality in 2 minutes
- Ramps up to 10 virtual users
- Perfect for CI/CD pipelines and quick validation
- Generates JSON results via handleSummary

### single-client-load-test.js
A comprehensive load test that:
- Uses realistic load patterns over 16 minutes
- Ramps up to 50 virtual users with multiple stages
- Sends metrics to InfluxDB for real-time monitoring
- Includes custom error tracking and performance thresholds
- Generates both JSON and CSV results

### single-client-15min-test.js
A focused single client test that:
- Runs for exactly 15 minutes
- Uses 1 virtual user (configurable)
- Optimized for single client endurance testing
- Includes realistic think times between requests
- Perfect for understanding long-term single user performance

## 📊 Creating Grafana Dashboard

Since you prefer to generate the dashboard manually in Grafana, here's how to set it up:

### 1. Start Services
```bash
make start
```

### 2. Access Grafana
- Open http://localhost:3000 in your browser
- Login with `admin/admin123`

### 3. Create Dashboard
1. Click **"+"** → **"Dashboard"**
2. Click **"Add new panel"**
3. Select **"InfluxDB"** as data source
4. Use these queries for key metrics:

#### HTTP Request Rate
```sql
SELECT mean("value") FROM "http_reqs" WHERE $timeFilter GROUP BY time($__interval)
```

#### Response Time (95th percentile)
```sql
SELECT percentile("value", 95) FROM "http_req_duration" WHERE $timeFilter GROUP BY time($__interval)
```

#### Virtual Users
```sql
SELECT mean("value") FROM "vus" WHERE $timeFilter GROUP BY time($__interval)
```

#### Error Rate
```sql
SELECT mean("value") FROM "http_req_failed" WHERE $timeFilter GROUP BY time($__interval)
```

#### Data Received
```sql
SELECT mean("value") FROM "data_received" WHERE $timeFilter GROUP BY time($__interval)
```

#### Data Sent
```sql
SELECT mean("value") FROM "data_sent" WHERE $timeFilter GROUP BY time($__interval)
```

### 4. Save Dashboard
- Give it a name like "K6 Load Testing"
- Save it for future use

## Common k6 Commands

### Docker Commands
```bash
# Start monitoring infrastructure
make start

# Run load tests
make test                    # Full test (16 minutes)
make test-quick             # Quick test (2 minutes)
make test-single-client-15min  # Single client test (15 minutes)

# Manage services
make status        # Check service status
make logs          # View service logs
make stop          # Stop services
make clean         # Clean up everything
make health        # Check service health
```

### Local k6 Commands
```bash
# Check k6 version
k6 version

# Run a test
k6 run <script.js>

# Run with specific virtual users and duration
k6 run --vus <number> --duration <time> <script.js>

# Run with stages (defined in script)
k6 run <script.js>

# Output results to different formats
k6 run --out json=results.json <script.js>
k6 run --out influxdb=http://localhost:8086/k6 <script.js>
```

## Performance Thresholds

Each test script includes appropriate thresholds:

- **Smoke Test**: Basic validation thresholds
- **Single Client**: Relaxed thresholds for single user scenario
- **Full Load Test**: Comprehensive thresholds for multi-user scenarios

## Next Steps

1. **Start with Docker setup**: Run `make start` to launch the monitoring infrastructure
2. **Run your first test**: Use `make test-quick` for a quick 2-minute test
3. **Test single client performance**: Use `make test-single-client-15min` for your 15-minute test
4. **View real-time metrics**: Open Grafana at http://localhost:3000 to see live results
5. **Customize test scripts**: Modify the scripts to target your specific APIs
6. **Add complex scenarios**: Implement login flows, data creation, and business logic
7. **Set up CI/CD**: Integrate load testing into your deployment pipeline
8. **Monitor trends**: Use Grafana to track performance over time

## Resources

- [k6 Documentation](https://k6.io/docs/)
- [k6 Examples](https://github.com/grafana/k6-examples)
- [k6 JavaScript API](https://k6.io/docs/javascript-api/)
