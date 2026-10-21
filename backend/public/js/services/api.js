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
      const baseUrl = (window.APP_CONFIG && window.APP_CONFIG.API_BASE_URL) || 'http://localhost:3000/api';
      const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
      let fullUrl = `${baseUrl.replace(/\/+$/, '')}${cleanEndpoint}`;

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

      const fetchOptions = {
        method: method.toUpperCase(),
        credentials: 'include', // Giữ nguyên cơ chế xác thực cookie/session
        headers: {
          'Accept': 'application/json',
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
    }
  };

  window.ApiClient = ApiClient;
})(window);
