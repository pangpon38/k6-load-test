import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';
import { buildUrl } from './utils/url.js';

// Custom metrics for better monitoring
const errorRate = new Rate('api_errors');
const responseTimeTrend = new Trend('api_response_time');
const requestCounter = new Counter('api_requests_total');
const successCounter = new Counter('api_success_total');

// Test configuration with realistic load patterns
export const options = {
  // Test stages for realistic load simulation
  stages: [
    // Warm-up phase
    { duration: '2m', target: 5 },
    // Ramp-up to normal load
    { duration: '3m', target: 20 },
    // Sustained normal load
    { duration: '5m', target: 20 },
    // Stress test - ramp up
    { duration: '3m', target: 50 },
    // Peak load
    { duration: '5m', target: 50 },
    // Ramp down
    { duration: '3m', target: 10 },
    // Cool down
    { duration: '2m', target: 0 },
  ],
  
  // Performance thresholds
  thresholds: {
    // Response time thresholds
    'http_req_duration': [
      'p(50)<500',   // 50% of requests must complete below 500ms
      'p(90)<1000',  // 90% of requests must complete below 1s
      'p(95)<2000',  // 95% of requests must complete below 2s
      'p(99)<5000',  // 99% of requests must complete below 5s
    ],
    
    // Error rate thresholds
    'http_req_failed': ['rate<0.01'],     // Error rate must be below 1%
    'api_errors': ['rate<0.01'],          // Custom error rate threshold
    
    // Request rate thresholds
    'http_reqs': ['rate>10'],             // Must maintain at least 10 req/s
    
    // Custom metric thresholds
    'api_response_time': ['p(95)<2000'],  // 95% of API calls below 2s
  },
  
  // Test execution settings
  // Note: loadimpact distribution is removed for local Docker testing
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
    'User-Agent': 'k6-load-test/1.0.0',
    'x-secret-key': '7eae886d-9a74-4f3f-8ff9-71326c2e247c',
  },
  timeout: '30s',
  thinkTime: {
    min: 1,
    max: 3,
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
  console.log('🚀 Starting Single Client Load Test');
  console.log(`📡 Target: ${config.baseUrl}${config.endpoint}`);
  console.log(`🔧 Parameters: ${JSON.stringify(config.defaultParams, null, 2)}`);
  console.log(`⏱️  Test Duration: ${getTotalDuration()} minutes`);
  console.log('📊 Metrics will be sent to InfluxDB');
  console.log('📈 View results in Grafana at http://localhost:3000');
  console.log('🎯 Purpose: Comprehensive load testing with realistic patterns');
  
  // Verify the endpoint is accessible
  const testUrl = buildUrl(config.baseUrl, config.endpoint, config.defaultParams);
  const testResponse = http.get(testUrl, { timeout: '10s' });
  
  if (testResponse.status !== 200) {
    console.warn(`⚠️  Warning: Endpoint returned status ${testResponse.status}`);
  } else {
    console.log('✅ Endpoint is accessible');
  }
}

// Teardown function - runs once after the test
export function teardown(data) {
  console.log('✅ Single Client Load Test completed!');
  console.log('📊 Check Grafana dashboard for detailed metrics');
  console.log('📈 Review performance thresholds and error rates');
}

// Helper function to calculate total test duration
function getTotalDuration() {
  return options.stages.reduce((total, stage) => total + stage.duration, 0) / 60;
}

// Import summary utilities
import { createComprehensiveSummary } from './utils/summary.js';

// Custom summary output using utility
export function handleSummary(data) {
  return createComprehensiveSummary(data, 'single-client-load-test');
}
