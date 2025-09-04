export function buildUrl(baseUrl, endpoint, params) {
  let url = baseUrl;
  if (!url.endsWith('/') && !endpoint.startsWith('/')) {
    url += '/';
  }
  url += endpoint;
  
  if (Object.keys(params).length > 0) {
    const queryParams = Object.entries(params)
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
      .join('&');
    url += (url.includes('?') ? '&' : '?') + queryParams;
  }
  
  return url;
}

export function encodeParam(value) {
  return encodeURIComponent(String(value));
}

export function buildQueryString(params) {
  if (!params || Object.keys(params).length === 0) {
    return '';
  }
  
  return Object.entries(params)
    .map(([key, value]) => `${encodeParam(key)}=${encodeParam(value)}`)
    .join('&');
}
