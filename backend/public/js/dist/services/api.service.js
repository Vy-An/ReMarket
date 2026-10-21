/**
 * Core HTTP Client & API Service Layer
 * Cung cấp các hàm Fetch HTTP chuẩn (GET, POST, PUT, PATCH, DELETE) có kiểm soát kiểu (Generic Types)
 */
import { getBaseApiUrl } from '../config/app.config.js';
export class ApiService {
    /**
     * Tạo full URL theo endpoint
     */
    static getFullUrl(endpoint) {
        const base = getBaseApiUrl();
        const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
        return `${base}${cleanEndpoint}`;
    }
    /**
     * HTTP GET
     */
    static async get(endpoint, params) {
        let url = this.getFullUrl(endpoint);
        if (params) {
            const query = new URLSearchParams();
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== '') {
                    query.append(key, String(value));
                }
            });
            const queryString = query.toString();
            if (queryString)
                url += `?${queryString}`;
        }
        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });
            if (!response.ok) {
                throw new Error(`HTTP Error ${response.status}: ${response.statusText}`);
            }
            return (await response.json());
        }
        catch (error) {
            console.warn(`[ApiService GET ${endpoint}] Lỗi kết nối API:`, error);
            throw error;
        }
    }
    /**
     * HTTP POST
     */
    static async post(endpoint, data) {
        const url = this.getFullUrl(endpoint);
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(data)
            });
            if (!response.ok) {
                throw new Error(`HTTP Error ${response.status}: ${response.statusText}`);
            }
            return (await response.json());
        }
        catch (error) {
            console.warn(`[ApiService POST ${endpoint}] Lỗi gửi dữ liệu:`, error);
            throw error;
        }
    }
    /**
     * HTTP PUT
     */
    static async put(endpoint, data) {
        const url = this.getFullUrl(endpoint);
        try {
            const response = await fetch(url, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(data)
            });
            if (!response.ok) {
                throw new Error(`HTTP Error ${response.status}: ${response.statusText}`);
            }
            return (await response.json());
        }
        catch (error) {
            console.warn(`[ApiService PUT ${endpoint}] Lỗi cập nhật dữ liệu:`, error);
            throw error;
        }
    }
    /**
     * HTTP PATCH
     */
    static async patch(endpoint, data) {
        const url = this.getFullUrl(endpoint);
        try {
            const response = await fetch(url, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(data)
            });
            if (!response.ok) {
                throw new Error(`HTTP Error ${response.status}: ${response.statusText}`);
            }
            return (await response.json());
        }
        catch (error) {
            console.warn(`[ApiService PATCH ${endpoint}] Lỗi sửa dữ liệu:`, error);
            throw error;
        }
    }
    /**
     * HTTP DELETE
     */
    static async delete(endpoint) {
        const url = this.getFullUrl(endpoint);
        try {
            const response = await fetch(url, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });
            if (!response.ok) {
                throw new Error(`HTTP Error ${response.status}: ${response.statusText}`);
            }
            return (await response.json());
        }
        catch (error) {
            console.warn(`[ApiService DELETE ${endpoint}] Lỗi xóa dữ liệu:`, error);
            throw error;
        }
    }
}
//# sourceMappingURL=api.service.js.map