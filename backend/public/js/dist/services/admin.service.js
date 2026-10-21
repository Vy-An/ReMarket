/**
 * Admin Panel Service Layer
 */
import { ApiService } from './api.service.js';
export class AdminService {
    /**
     * Lấy số liệu KPI tổng quan
     */
    static async getKpis() {
        try {
            return await ApiService.get('/admin_kpis');
        }
        catch (error) {
            return {
                total_users: 1542,
                total_products: 3890,
                pending_products: 12,
                pending_withdrawals: 5,
                co2_saved_total_tons: 28.6,
                total_gmv_vnd: 845000000
            };
        }
    }
    /**
     * Lấy danh sách tin chờ duyệt
     */
    static async getPendingProducts() {
        try {
            return await ApiService.get('/products', { status: 'pending' });
        }
        catch (error) {
            return [];
        }
    }
    /**
     * Duyệt tin đăng
     */
    static async approveProduct(id) {
        return await ApiService.patch(`/products/${id}`, {
            status: 'active'
        });
    }
    /**
     * Từ chối tin đăng kèm lý do
     */
    static async rejectProduct(id, reason) {
        return await ApiService.patch(`/products/${id}`, {
            status: 'rejected',
            reject_reason: reason
        });
    }
    /**
     * Gắn hoặc hủy VIP cho tin đăng
     */
    static async toggleVip(id, isVip) {
        return await ApiService.patch(`/products/${id}`, {
            is_vip: isVip,
            vip_type: isVip ? 'vip_diamond' : 'normal'
        });
    }
    /**
     * Lấy danh sách lệnh rút tiền chờ duyệt
     */
    static async getPendingWithdrawals() {
        try {
            return await ApiService.get('/transactions', {
                type: 'withdraw',
                status: 'pending'
            });
        }
        catch (error) {
            return [];
        }
    }
    /**
     * Duyệt hoàn tất lệnh rút tiền
     */
    static async approveWithdrawal(txId) {
        return await ApiService.patch(`/transactions/${txId}`, {
            status: 'success'
        });
    }
    /**
     * Lấy danh sách toàn bộ người dùng
     */
    static async getAllUsers() {
        try {
            return await ApiService.get('/users');
        }
        catch (error) {
            return [];
        }
    }
    /**
     * Khóa hoặc mở khóa tài khoản
     */
    static async toggleUserLock(userId, isLocked) {
        return await ApiService.patch(`/users/${userId}`, {
            is_locked: isLocked
        });
    }
    /**
     * Reset mật khẩu người dùng về mặc định
     */
    static async resetUserPassword(userId) {
        return await ApiService.patch(`/users/${userId}`, {
            password_hash: '123456'
        });
    }
    /**
     * Lấy danh sách báo cáo tố cáo vi phạm
     */
    static async getReports() {
        try {
            return await ApiService.get('/reports');
        }
        catch (error) {
            return [];
        }
    }
    /**
     * Đóng/Xử lý báo cáo vi phạm
     */
    static async resolveReport(reportId) {
        return await ApiService.patch(`/reports/${reportId}`, {
            status: 'resolved'
        });
    }
}
//# sourceMappingURL=admin.service.js.map