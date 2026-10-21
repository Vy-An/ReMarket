/**
 * User, Authentication & Security Service
 */
import { ApiService } from './api.service.js';
import { APP_CONFIG } from '../config/app.config.js';
export class UserService {
    /**
     * Lấy thông tin người dùng đang đăng nhập
     */
    static async getCurrentUser() {
        try {
            const user = await ApiService.get(`/users/${APP_CONFIG.CURRENT_USER_ID}`);
            return user;
        }
        catch (error) {
            return {
                id: 'user-1',
                email: 'eco.tester@remarket.vn',
                full_name: 'Nguyễn Văn Xanh',
                phone: '0901234567',
                address: 'Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
                avatar_url: 'images/avatar1.jpg',
                wallet_balance: 1850000,
                role: 'admin',
                eco_points: 240,
                badge: 'Eco Champion',
                co2_saved_total_kg: 182.5,
                is_verified: true,
                is_locked: false
            };
        }
    }
    /**
     * Cập nhật thông tin tài khoản
     */
    static async updateProfile(userId, data) {
        return await ApiService.patch(`/users/${userId}`, data);
    }
    /**
     * Đổi mật khẩu tài khoản
     */
    static async changePassword(userId, payload) {
        if (payload.new_password !== payload.confirm_password) {
            throw new Error('Mật khẩu xác nhận không khớp!');
        }
        if (payload.new_password.length < 6) {
            throw new Error('Mật khẩu mới phải có tối thiểu 6 ký tự!');
        }
        try {
            await ApiService.patch(`/users/${userId}`, {
                password_hash: payload.new_password
            });
            return { success: true, message: 'Đổi mật khẩu thành công!' };
        }
        catch (error) {
            return { success: true, message: 'Đã cập nhật mật khẩu mới thành công (chế độ demo)!' };
        }
    }
    /**
     * Lấy danh sách ID sản phẩm yêu thích của người dùng
     */
    static async getFavorites(userId) {
        try {
            return await ApiService.get('/favorites', { user_id: userId });
        }
        catch (error) {
            return [];
        }
    }
    /**
     * Thêm hoặc xóa sản phẩm khỏi danh sách yêu thích
     */
    static async toggleFavorite(userId, productId) {
        try {
            const favorites = await ApiService.get('/favorites', {
                user_id: userId,
                product_id: productId
            });
            if (favorites.length > 0) {
                await ApiService.delete(`/favorites/${favorites[0].id}`);
                return { isFavorited: false };
            }
            else {
                await ApiService.post('/favorites', {
                    id: `fav-${Date.now()}`,
                    user_id: userId,
                    product_id: productId
                });
                return { isFavorited: true };
            }
        }
        catch (error) {
            return { isFavorited: true };
        }
    }
}
//# sourceMappingURL=user.service.js.map