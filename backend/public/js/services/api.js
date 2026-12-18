/**
 * =============================================================================
 * REMARKET - UNIFIED HTTP API CLIENT SERVICE
 * Cung cấp cơ chế gọi API tập trung qua JavaScript fetch()
 * Hỗ trợ GET, POST, PUT, PATCH, DELETE, credentials: "include", JSON & FormData
 * =============================================================================
 */

(function (window) {
  'use strict';

  const ApiClient = {
    /**
     * Lấy URL đầy đủ dựa trên endpoint
     */
    buildUrl(endpoint, params) {
      if (typeof endpoint === 'string' && (endpoint.startsWith('http://') || endpoint.startsWith('https://'))) {
        let fullUrl = endpoint.replace(/\/api\/api\//g, '/api/');
        if (params && typeof params === 'object') {
          const queryParams = new URLSearchParams();
          Object.entries(params).forEach(([key, val]) => {
            if (val !== undefined && val !== null && val !== '') {
              queryParams.append(key, String(val));
            }
          });
          const qs = queryParams.toString();
          if (qs) {
            fullUrl += (fullUrl.includes('?') ? '&' : '?') + qs;
          }
        }
        return fullUrl;
      }

      let baseUrl = (window.APP_CONFIG && window.APP_CONFIG.API_BASE_URL) || 'http://localhost:3000/api';
      baseUrl = baseUrl.replace(/\/+$/, '');

      // Chuẩn hóa endpoint bắt đầu bằng /
      let cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

      // Xử lý chống trùng lặp /api (ví dụ: baseUrl = ".../api" và endpoint = "/api/posts")
      if (baseUrl.endsWith('/api') && cleanEndpoint.startsWith('/api/')) {
        cleanEndpoint = cleanEndpoint.substring(4);
      } else if (baseUrl.endsWith('/api') && cleanEndpoint === '/api') {
        cleanEndpoint = '';
      }

      // Đảm bảo luôn có tiền tố /api nếu baseUrl chưa có và endpoint chưa có
      if (!baseUrl.endsWith('/api') && !cleanEndpoint.startsWith('/api/') && cleanEndpoint !== '/api') {
        cleanEndpoint = `/api${cleanEndpoint}`;
      }

      let fullUrl = `${baseUrl}${cleanEndpoint}`;

      if (params && typeof params === 'object') {
        const queryParams = new URLSearchParams();
        Object.entries(params).forEach(([key, val]) => {
          if (val !== undefined && val !== null && val !== '') {
            queryParams.append(key, String(val));
          }
        });
        const qs = queryParams.toString();
        if (qs) {
          fullUrl += (fullUrl.includes('?') ? '&' : '?') + qs;
        }
      }

      return fullUrl;
    },

    /**
     * Phương thức thực thi fetch chung
     */
    async request(method, endpoint, data = null, options = {}) {
      const isGet = method.toUpperCase() === 'GET';
      const url = this.buildUrl(endpoint, isGet ? data : options.params);

      // Tự động đính kèm JWT Bearer Token theo chuẩn WEB503
      let token = null;
      try {
        token = localStorage.getItem('access_token') ||
                localStorage.getItem('auth_token') ||
                localStorage.getItem('token') ||
                sessionStorage.getItem('access_token');
        if (!token) {
          const rawUser = localStorage.getItem('remarket_current_user_v2');
          if (rawUser && rawUser !== 'guest') {
            const parsed = JSON.parse(rawUser);
            token = parsed && (parsed.access_token || parsed.token);
          }
        }
      } catch (e) {}

      const fetchOptions = {
        method: method.toUpperCase(),
        headers: {
          'Accept': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
          ...(options.headers || {})
        }
      };

      // Xử lý Body dữ liệu
      if (!isGet && data !== null && data !== undefined) {
        if (typeof FormData !== 'undefined' && data instanceof FormData) {
          // Không thêm Content-Type: application/json khi gửi FormData
          fetchOptions.body = data;
        } else {
          fetchOptions.headers['Content-Type'] = 'application/json';
          fetchOptions.body = JSON.stringify(data);
        }
      }

      try {
        const response = await fetch(url, fetchOptions);

        // Kiểm tra Content-Type của response
        const contentType = response.headers.get('content-type') || '';
        let resultData = null;

        if (contentType.includes('application/json')) {
          resultData = await response.json();
        } else {
          resultData = await response.text();
        }

        // Kiểm tra HTTP status code
        if (!response.ok) {
          const errorMessage = (resultData && resultData.message)
            ? resultData.message
            : `Lỗi kết nối máy chủ (HTTP ${response.status}: ${response.statusText})`;
          const error = new Error(errorMessage);
          error.status = response.status;
          error.data = resultData;
          throw error;
        }

        return resultData;
      } catch (err) {
        // Xử lý lỗi mạng hoặc lỗi phản hồi
        if (err.name === 'TypeError' && err.message.includes('fetch')) {
          console.warn(`[ApiClient ${method} ${endpoint}] Không thể kết nối đến Backend tại ${url}. Kiểm tra kết nối máy chủ.`);
        }
        throw err;
      }
    },

    // HTTP GET
    get(endpoint, params = null, options = {}) {
      return this.request('GET', endpoint, params, options);
    },

    // HTTP POST
    post(endpoint, data = null, options = {}) {
      return this.request('POST', endpoint, data, options);
    },

    // HTTP PUT
    put(endpoint, data = null, options = {}) {
      return this.request('PUT', endpoint, data, options);
    },

    // HTTP PATCH
    patch(endpoint, data = null, options = {}) {
      return this.request('PATCH', endpoint, data, options);
    },

    // HTTP DELETE
    delete(endpoint, data = null, options = {}) {
      return this.request('DELETE', endpoint, data, options);
    },

    // JWT Token Management Helpers
    getToken() {
      return localStorage.getItem('auth_token') || localStorage.getItem('token');
    },

    setToken(token) {
      if (token) {
        localStorage.setItem('auth_token', token);
        localStorage.setItem('token', token);
      }
    },

    removeToken() {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('token');
    }
  };

  window.ApiClient = ApiClient;
})(window);
