export function generateTimestamp() {
  return new Date().toISOString().slice(0, 19).replace(/:/g, '-');
}

export function createResultFilename(testName, format = 'json') {
  const timestamp = generateTimestamp();
  return `${testName}-${timestamp}.${format}`;
}

export function generateSummary(data, options = {}) {
  const {
    testName = 'k6-test',
    outputDir = '/results',
    format = 'json',
    includeStdout = false,
    prettyPrint = true
  } = options;

  const filename = createResultFilename(testName, format);
  const filePath = `${outputDir}/${filename}`;
  
  const summary = {};
  
  // Add file output
  summary[filePath] = prettyPrint 
    ? JSON.stringify(data, null, 2)
    : JSON.stringify(data);
  
  // Optionally include stdout output
  if (includeStdout) {
    summary.stdout = JSON.stringify(data, null, 2);
  }
  
  return summary;
}

export function generateMultiFormatSummary(data, options = {}) {
  const {
    testName = 'k6-test',
    outputDir = '/results',
    formats = ['json']
  } = options;

  const summary = {};
  
  formats.forEach(format => {
    const filename = createResultFilename(testName, format);
    const filePath = `${outputDir}/${filename}`;
    
    if (format === 'json') {
      summary[filePath] = JSON.stringify(data, null, 2);
    } else if (format === 'csv') {
      // Convert k6 data to CSV format
      summary[filePath] = convertToCSV(data);
    } else {
      // For other formats, just use JSON as fallback
      summary[filePath] = JSON.stringify(data, null, 2);
    }
  });
  
  return summary;
}

function convertToCSV(data) {
  const lines = [];
  
  // Add header
  lines.push('Metric,Value,Unit');
  
  // Add HTTP metrics
  if (data.metrics && data.metrics.http_req_duration) {
    const duration = data.metrics.http_req_duration;
    lines.push(`http_req_duration_avg,${duration.avg},ms`);
    lines.push(`http_req_duration_min,${duration.min},ms`);
    lines.push(`http_req_duration_med,${duration.med},ms`);
    lines.push(`http_req_duration_max,${duration.max},ms`);
    lines.push(`http_req_duration_p90,${duration['p(90)']},ms`);
    lines.push(`http_req_duration_p95,${duration['p(95)']},ms`);
  }
  
  // Add request metrics
  if (data.metrics && data.metrics.http_reqs) {
    const reqs = data.metrics.http_reqs;
    lines.push(`http_reqs_total,${reqs.count},count`);
    lines.push(`http_reqs_rate,${reqs.rate},req/s`);
  }
  
  // Add error metrics
  if (data.metrics && data.metrics.http_req_failed) {
    const failed = data.metrics.http_req_failed;
    lines.push(`http_req_failed_rate,${failed.rate},percent`);
  }
  
  // Add custom metrics
  if (data.metrics && data.metrics.api_errors) {
    const errors = data.metrics.api_errors;
    lines.push(`api_errors_rate,${errors.rate},percent`);
  }
  
  return lines.join('\n');
}

export function createDefaultSummary(data, testName) {
  return generateSummary(data, {
    testName,
    outputDir: '/results',
    format: 'json',
    includeStdout: false,
    prettyPrint: true
  });
}

export function createComprehensiveSummary(data, testName) {
  return generateMultiFormatSummary(data, {
    testName,
    outputDir: '/results',
    formats: ['json', 'csv']
  });
}
