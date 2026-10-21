/**
 * Eco Rewards & Gamification Service
 */
import { ApiService } from './api.service.js';
import { APP_CONFIG } from '../config/app.config.js';
export class RewardService {
    /**
     * Lấy danh sách quà tặng xanh có thể đổi
     */
    static async getRewards() {
        try {
            return await ApiService.get('/rewards');
        }
        catch (error) {
            return [];
        }
    }
    /**
     * Lấy lịch sử đổi quà của người dùng
     */
    static async getClaimedRewards(userId = APP_CONFIG.CURRENT_USER_ID) {
        try {
            return await ApiService.get('/claimed_rewards', { user_id: userId });
        }
        catch (error) {
            return [];
        }
    }
    /**
     * Đổi điểm Eco lấy quà tặng
     */
    static async claimReward(rewardId, userId = APP_CONFIG.CURRENT_USER_ID) {
        const reward = await ApiService.get(`/rewards/${rewardId}`);
        const user = await ApiService.get(`/users/${userId}`);
        if ((user.eco_points || 0) < reward.points_required) {
            throw new Error(`Bạn còn thiếu ${reward.points_required - (user.eco_points || 0)} điểm Eco để đổi quà này!`);
        }
        if (reward.stock <= 0) {
            throw new Error('Món quà này hiện đã hết hàng trong kho!');
        }
        // 1. Trừ điểm user
        await ApiService.patch(`/users/${userId}`, {
            eco_points: user.eco_points - reward.points_required
        });
        // 2. Cập nhật tồn kho quà
        await ApiService.patch(`/rewards/${rewardId}`, {
            stock: reward.stock - 1,
            claimed_count: (reward.claimed_count || 0) + 1
        });
        // 3. Ghi nhận lượt đổi quà
        const record = {
            id: `cr-${Date.now()}`,
            user_id: userId,
            reward_id: rewardId,
            reward_title: reward.title,
            points_spent: reward.points_required,
            status: 'pending',
            claimed_at: new Date().toISOString()
        };
        return await ApiService.post('/claimed_rewards', record);
    }
    /**
     * Lấy danh sách cột mốc danh hiệu Eco & đặc quyền
     */
    static getMilestones() {
        return [
            {
                badge: 'Eco Starter',
                min_points: 0,
                max_points: 50,
                color: '#718096',
                benefits: ['Tặng 50 điểm cây xanh chào mừng', 'Huy hiệu thành viên mới']
            },
            {
                badge: 'Eco Pioneer',
                min_points: 51,
                max_points: 150,
                color: '#008844',
                benefits: ['Miễn phí 1 tin đăng ưu tiên', 'Đổi voucher giảm 10% gói VIP', 'Huy hiệu Lá Xanh tiên phong']
            },
            {
                badge: 'Eco Warrior',
                min_points: 151,
                max_points: 300,
                color: '#3182ce',
                benefits: ['Gắn nhãn Người bán Xanh uy tín', 'Đổi túi vải ReMarket Canvas', 'Hỗ trợ duyệt tin nhanh 5 phút']
            },
            {
                badge: 'Eco Champion',
                min_points: 301,
                max_points: 600,
                color: '#d69e2e',
                benefits: ['Đổi bình giữ nhiệt tre cao cấp', 'Ưu tiên hiển thị Top 1 trang chủ', 'Voucher giảm 50% phí VIP']
            },
            {
                badge: 'Eco Legend',
                min_points: 601,
                max_points: 9999,
                color: '#9f7aea',
                benefits: ['Trở thành Đại sứ Xanh ReMarket', 'Đổi combo toàn bộ quà tặng xanh', 'Miễn phí VIP trọn đời']
            }
        ];
    }
}
//# sourceMappingURL=reward.service.js.map