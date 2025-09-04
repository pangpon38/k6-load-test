import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';
import { buildUrl } from './utils/url.js';

// Custom metrics for better monitoring
const errorRate = new Rate('api_errors');
const responseTimeTrend = new Trend('api_response_time');
const requestCounter = new Counter('api_requests_total');
const successCounter = new Counter('api_success_total');

// Test configuration for 15-minute single client test
export const options = {
  // Single user for 15 minutes with realistic load patterns
  stages: [
    // Warm-up phase
    { duration: '2m', target: 1 },
    // Sustained load
    { duration: '10m', target: 1 },
    // Cool down
    { duration: '3m', target: 1 },
  ],
  
  // Performance thresholds for single client scenario
  thresholds: {
    // Response time thresholds
    'http_req_duration': [
      'p(50)<1000',   // 50% of requests must complete below 1s
      'p(90)<2000',   // 90% of requests must complete below 2s
      'p(95)<3000',   // 95% of requests must complete below 3s
      'p(99)<5000',   // 99% of requests must complete below 5s
    ],
    
    // Error rate thresholds
    'http_req_failed': ['rate<0.05'],     // Error rate must be below 5%
    'api_errors': ['rate<0.05'],          // Custom error rate threshold
    
    // Request rate thresholds
    'http_reqs': ['rate>0.1'],            // Must maintain at least 0.1 req/s (6 req/min)
    
    // Custom metric thresholds
    'api_response_time': ['p(95)<3000'],  // 95% of API calls below 3s
  },
  
  // Test execution settings
  vus: 1,  // Single virtual user
};

// Environment variables and configuration
const config = {
  baseUrl: __ENV.BASE_URL,
  endpoint: '/load-test/single-client',
  defaultParams: {
    brand: 'pz',
    customerId: '4000005013919267',
    loop: '5000',
  },
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'User-Agent': 'k6-single-client-15min-test/1.0.0',
    'x-secret-key': '7eae886d-9a74-4f3f-8ff9-71326c2e247c',
  },
  timeout: '30s',
  thinkTime: {
    min: 2,    // Increased think time for single client scenario
    max: 5,
  },
};



// Helper function to generate random think time
function getRandomThinkTime() {
  return Math.random() * (config.thinkTime.max - config.thinkTime.min) + config.thinkTime.min;
}

// Helper function to validate response
function validateResponse(response) {
  const checks = {
    'status_is_200': response.status === 200,
    'response_has_body': response.body && response.body.length > 0,
    'response_time_acceptable': response.timings.duration < 5000,
    'content_type_json': response.headers['Content-Type'] && 
                        response.headers['Content-Type'].includes('application/json'),
  };
  
  return checks;
}

// Main test function
export default function () {
  // Build the target URL
  const url = buildUrl(config.baseUrl, config.endpoint, config.defaultParams);
  
  // Make HTTP request
  const response = http.get(url, {
    headers: config.headers,
    timeout: config.timeout,
    tags: {
      endpoint: 'single-client',
      brand: config.defaultParams.brand,
      customerId: config.defaultParams.customerId,
      testType: '15min-single-client',
    },
  });
  
  // Increment request counter
  requestCounter.add(1);
  
  // Validate response
  const validation = validateResponse(response);
  
  // Perform checks
  const checks = check(response, {
    '✅ Status is 200': (r) => r.status === 200,
    '✅ Response time < 5s': (r) => r.timings.duration < 5000,
    '✅ Response has body': (r) => r.body && r.body.length > 0,
    '✅ Content-Type is JSON': (r) => r.headers['Content-Type'] && 
                                     r.headers['Content-Type'].includes('application/json'),
    '✅ Response size > 0': (r) => r.body && r.body.length > 0,
  });
  
  // Track custom metrics
  if (checks) {
    successCounter.add(1);
    responseTimeTrend.add(response.timings.duration);
  } else {
    errorRate.add(1);
  }
  
  // Add think time between requests (realistic user behavior)
  sleep(getRandomThinkTime());
}

// Setup function - runs once before the test
export function setup() {
  console.log('🚀 Starting Single Client 15-Minute Load Test');
  console.log(`📡 Target: ${config.baseUrl}${config.endpoint}`);
  console.log(`🔧 Parameters: ${JSON.stringify(config.defaultParams, null, 2)}`);
  console.log(`⏱️  Test Duration: 15 minutes`);
  console.log(`👤 Virtual Users: 1`);
  console.log('📊 Metrics will be sent to InfluxDB');
  console.log('📈 View results in Grafana at http://localhost:3000');
  console.log('🎯 Purpose: Single client endurance testing for 15 minutes');
}

// Teardown function - runs once after the test
export function teardown(data) {
  console.log('✅ Single Client 15-Minute Load Test completed!');
  console.log('📊 Check Grafana dashboard for detailed metrics');
  console.log('📈 Review performance thresholds and error rates');
  console.log('🎯 This test focused on single client endurance over 15 minutes');
}

// Import summary utilities
import { createComprehensiveSummary } from './utils/summary.js';

// Custom summary output using utility
export function handleSummary(data) {
  return createComprehensiveSummary(data, 'single-client-15min-test');
}
