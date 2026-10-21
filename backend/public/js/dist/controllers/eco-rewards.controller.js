/**
 * Eco Rewards Controller (Trang Điểm Eco, Cột mốc Danh hiệu & Đổi quà tặng)
 */
import { RewardService } from '../services/reward.service.js';
import { UserService } from '../services/user.service.js';
export class EcoRewardsController {
    static async init() {
        console.log('[EcoRewardsController] Khởi tạo module Điểm Eco & Đổi Quà...');
        await this.renderUserProgress();
        await this.renderRewardCatalog();
        await this.renderMilestones();
    }
    /**
     * Hiển thị điểm số & thanh tiến trình danh hiệu hiện tại
     */
    static async renderUserProgress() {
        const user = await UserService.getCurrentUser();
        if (!user)
            return;
        const pointsEl = document.getElementById('ecoPointsTotal');
        const badgeEl = document.getElementById('ecoBadgeName');
        const progressBar = document.getElementById('ecoProgressBar');
        const co2SavedEl = document.getElementById('ecoCo2Saved');
        if (pointsEl)
            pointsEl.textContent = `${user.eco_points || 0}`;
        if (badgeEl)
            badgeEl.textContent = user.badge || 'Eco Starter';
        if (co2SavedEl)
            co2SavedEl.textContent = `${user.co2_saved_total_kg || 0} kg`;
        if (progressBar) {
            const maxTarget = 300;
            const percent = Math.min(100, Math.round(((user.eco_points || 0) / maxTarget) * 100));
            progressBar.style.width = `${percent}%`;
        }
    }
    /**
     * Render danh sách quà tặng xanh có thể đổi
     */
    static async renderRewardCatalog() {
        const container = document.getElementById('rewardsGridContainer');
        if (!container)
            return;
        const rewards = await RewardService.getRewards();
        const user = await UserService.getCurrentUser();
        const currentPoints = user?.eco_points || 0;
        container.innerHTML = rewards.map(rw => {
            const canAfford = currentPoints >= rw.points_required && rw.stock > 0;
            const btnText = rw.stock <= 0 ? 'Hết quà' : (canAfford ? 'Đổi Quà Ngay' : `Cần thêm ${rw.points_required - currentPoints} điểm`);
            const btnClass = canAfford ? 'btn btn-primary' : 'btn btn-outline disabled';
            return `
        <div class="reward-card" style="background: #ffffff; border-radius: 16px; border: 1.5px solid #e2e8f0; overflow: hidden; display: flex; flex-direction: column;">
          <div style="position: relative; height: 180px; overflow: hidden;">
            <img src="${rw.image}" alt="${rw.title}" style="width: 100%; height: 100%; object-fit: cover;">
            <span style="position: absolute; top: 12px; left: 12px; background: rgba(0,136,68,0.9); color: #fff; font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 20px;">
              ${rw.category}
            </span>
          </div>
          <div style="padding: 16px; flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
            <div>
              <h4 style="font-size: 15px; font-weight: 700; color: #2d3748; margin-bottom: 8px; line-height: 1.4;">${rw.title}</h4>
              <p style="font-size: 13px; color: #718096; margin-bottom: 12px;">${rw.description}</p>
            </div>
            <div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                <span style="color: #008844; font-weight: 800; font-size: 18px;">
                  <i class="fas fa-leaf"></i> ${rw.points_required} Điểm
                </span>
                <span style="font-size: 12px; color: #718096;">Còn lại: <strong>${rw.stock}</strong></span>
              </div>
              <button class="${btnClass} w-100 btn-claim-reward" data-id="${rw.id}" ${!canAfford ? 'disabled' : ''} style="border-radius: 10px; font-weight: 700; width: 100%;">
                ${btnText}
              </button>
            </div>
          </div>
        </div>
      `;
        }).join('');
        container.querySelectorAll('.btn-claim-reward').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const target = e.currentTarget;
                const rewardId = target.getAttribute('data-id');
                if (!rewardId)
                    return;
                if (confirm('Bạn có chắc chắn muốn dùng điểm Eco để đổi món quà này?')) {
                    try {
                        await RewardService.claimReward(rewardId);
                        alert('🎉 Chúc mừng bạn đã đổi quà thành công! Quà sẽ được chuẩn bị và gửi đến địa chỉ của bạn.');
                        await this.renderUserProgress();
                        await this.renderRewardCatalog();
                    }
                    catch (err) {
                        alert('Lỗi: ' + err.message);
                    }
                }
            });
        });
    }
    /**
     * Render các mốc danh hiệu và đặc quyền
     */
    static async renderMilestones() {
        const container = document.getElementById('milestonesListContainer');
        if (!container)
            return;
        const milestones = RewardService.getMilestones();
        const user = await UserService.getCurrentUser();
        const userPoints = user?.eco_points || 0;
        container.innerHTML = milestones.map(ms => {
            const isReached = userPoints >= ms.min_points;
            return `
        <div style="border-left: 4px solid ${ms.color}; background: #f8fafc; border-radius: 8px; padding: 14px 18px; margin-bottom: 12px; opacity: ${isReached ? '1' : '0.75'};">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <strong style="color: ${ms.color}; font-size: 15px;">
              <i class="fas fa-medal"></i> ${ms.badge} (${ms.min_points} - ${ms.max_points} Điểm)
            </strong>
            ${isReached ? '<span class="status-pill status-active"><i class="fas fa-check"></i> Đã đạt</span>' : '<span style="font-size: 12px; color: #a0aec0;">Chưa đạt</span>'}
          </div>
          <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #4a5568;">
            ${ms.benefits.map(b => `<li>${b}</li>`).join('')}
          </ul>
        </div>
      `;
        }).join('');
    }
}
//# sourceMappingURL=eco-rewards.controller.js.map