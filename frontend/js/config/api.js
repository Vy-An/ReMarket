/**
 * =============================================================================
 * REMARKET - CLIENT API CONFIGURATION
 * Cấu hình kết nối API tập trung cho Frontend độc lập
 * =============================================================================
 */

window.APP_CONFIG = {
  // Địa chỉ gốc của Backend REST API
  API_BASE_URL: (window.location.origin && window.location.origin.includes(':3000'))
    ? '/api'
    : 'http://localhost:3000/api',
  REQUEST_TIMEOUT: 15000
};
