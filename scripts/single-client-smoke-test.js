import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Counter } from 'k6/metrics';
import { createDefaultSummary } from './utils/summary.js';
import { buildUrl } from './utils/url.js';

// Custom metrics
const errorRate = new Rate('api_errors');
const requestCounter = new Counter('api_requests_total');

// Smoke test configuration (2 minutes total)
export const options = {
  stages: [
    { duration: '30s', target: 5 },    // Ramp up to 5 users
    { duration: '1m', target: 10 },    // Ramp up to 10 users
    { duration: '30s', target: 0 },    // Ramp down
  ],
  
  thresholds: {
    'http_req_duration': ['p(95)<3000'],  // 95% below 3s
    'http_req_failed': ['rate<0.05'],     // Error rate below 5%
    'api_errors': ['rate<0.05'],          // Custom error rate
  },
};

// Configuration
const config = {
  baseUrl: __ENV.BASE_URL,
  endpoint: '/load-test/single-client',
  params: {
    brand: 'pz',
    customerId: '4000005013919267',
    loop: '5000',
  },
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'User-Agent': 'k6-smoke-test/1.0.0',
    'x-secret-key': '7eae886d-9a74-4f3f-8ff9-71326c2e247c',
  },
};

// Main test function
export default function () {
  // Build URL
  const url = buildUrl(config.baseUrl, config.endpoint, config.params);
  
  // Make request
  const response = http.get(url, {
    headers: config.headers,
    timeout: '10s',
    tags: {
      endpoint: 'single-client',
      brand: config.params.brand,
      customerId: config.params.customerId,
    },
  });
  
  // Track metrics
  requestCounter.add(1);
  
  // Validate response
  const checks = check(response, {
    '✅ Status is 200': (r) => r.status === 200,
    '✅ Response time < 3s': (r) => r.timings.duration < 3000,
    '✅ Response has body': (r) => r.body && r.body.length > 0,
  });
  
  // Track errors
  if (!checks) {
    errorRate.add(1);
  }
  
  // Think time
  sleep(1);
}

// Setup
export function setup() {
  console.log('🚀 Starting Single Client Smoke Test');
  console.log(`📡 Target: ${config.baseUrl}${config.endpoint}`);
  console.log('⏱️  Duration: 2 minutes');
  console.log('🎯 Purpose: Quick validation of endpoint functionality');
}

// Teardown
export function teardown() {
	console.log('✅ Single Client Smoke Test completed!');
}

// Generate results file using utility
export function handleSummary(data) {
	return createDefaultSummary(data, 'single-client-smoke-test');
}
