/**
 * Favorites Controller (Trang Tin Đã Lưu & Yêu Thích)
 */
import { UserService } from '../services/user.service.js';
import { ProductService } from '../services/product.service.js';
import { APP_CONFIG } from '../config/app.config.js';
export class FavoritesController {
    static async init() {
        console.log('[FavoritesController] Khởi tạo module Tin Yêu Thích...');
        await this.renderFavorites();
    }
    static async renderFavorites() {
        const container = document.getElementById('favoritesGridContainer');
        if (!container)
            return;
        const favorites = await UserService.getFavorites(APP_CONFIG.CURRENT_USER_ID);
        const allProducts = await ProductService.getProducts();
        const favProductIds = new Set(favorites.map(f => f.product_id));
        const favProducts = allProducts.filter(p => favProductIds.has(p.id));
        const countEl = document.getElementById('favoritesCountBadge');
        if (countEl)
            countEl.textContent = `${favProducts.length}`;
        if (favProducts.length === 0) {
            container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 48px; background: #fff; border-radius: 16px; border: 1px dashed #cbd5e0;">
          <i class="fas fa-heart-broken" style="font-size: 36px; color: #cbd5e0; margin-bottom: 12px; display: block;"></i>
          <h4 style="color: #4a5568; font-weight: 700;">Bạn chưa lưu sản phẩm nào</h4>
          <p style="color: #718096; font-size: 14px; margin-bottom: 16px;">Khám phá các sản phẩm sống xanh chất lượng và nhấn biểu tượng tim để lưu lại nhé!</p>
          <a href="market.html" class="btn btn-primary" style="border-radius: 10px; font-weight: 600;">Khám Phá Sàn Chợ</a>
        </div>
      `;
            return;
        }
        container.innerHTML = favProducts.map((p) => `
      <div class="product-card" style="background: #fff; border-radius: 16px; border: 1.5px solid #e2e8f0; overflow: hidden; display: flex; flex-direction: column;">
        <div style="position: relative; height: 190px;">
          <img src="${p.image}" alt="${p.name}" style="width: 100%; height: 100%; object-fit: cover;">
          <button class="btn-remove-fav" data-id="${p.id}" title="Bỏ lưu" style="position: absolute; top: 10px; right: 10px; background: rgba(255,255,255,0.9); border: none; width: 34px; height: 34px; border-radius: 50%; color: #e53e3e; cursor: pointer; display: flex; align-items: center; justify-content: center;">
            <i class="fas fa-trash-alt"></i>
          </button>
          <span style="position: absolute; bottom: 10px; left: 10px; background: rgba(0,136,68,0.9); color: #fff; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 6px;">
            <i class="fas fa-leaf"></i> Giảm ${p.co2_saved_kg}kg CO2
          </span>
        </div>
        <div style="padding: 14px; flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <h4 style="font-size: 14px; font-weight: 700; color: #2d3748; margin-bottom: 6px; line-height: 1.3;">${p.name}</h4>
            <div style="color: #008844; font-size: 16px; font-weight: 800; margin-bottom: 8px;">
              ${new Intl.NumberFormat('vi-VN').format(p.price)} đ
            </div>
          </div>
          <div style="display: flex; gap: 8px;">
            <a href="product-detail.html?id=${p.id}" class="btn btn-primary" style="flex: 1; border-radius: 8px; font-size: 13px; text-align: center; text-decoration: none;">Xem Chi Tiết</a>
          </div>
        </div>
      </div>
    `).join('');
        container.querySelectorAll('.btn-remove-fav').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const prodId = e.currentTarget.getAttribute('data-id');
                if (!prodId)
                    return;
                await UserService.toggleFavorite(APP_CONFIG.CURRENT_USER_ID, prodId);
                await this.renderFavorites();
            });
        });
    }
}
//# sourceMappingURL=favorites.controller.js.map