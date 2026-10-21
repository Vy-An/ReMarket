/**
 * Home Controller (Trang Chủ ReMarket)
 */
import { ProductService } from '../services/product.service.js';
export class HomeController {
    static async init() {
        console.log('[HomeController] Khởi tạo Trang Chủ ReMarket...');
        await this.loadFeaturedVipProducts();
    }
    static async loadFeaturedVipProducts() {
        const container = document.getElementById('featuredVipGrid');
        if (!container)
            return;
        const vipProducts = await ProductService.getVipProducts();
        if (vipProducts.length === 0)
            return;
        container.innerHTML = vipProducts.map(p => `
      <div class="product-card" style="background: #fff; border-radius: 16px; border: 1.5px solid #008844; overflow: hidden; display: flex; flex-direction: column; position: relative;">
        <div style="position: relative; height: 180px;">
          <img src="${p.image}" alt="${p.name}" style="width: 100%; height: 100%; object-fit: cover;">
          <span style="position: absolute; top: 10px; left: 10px; background: #e53e3e; color: #fff; font-size: 11px; font-weight: 800; padding: 4px 8px; border-radius: 4px;">
            <i class="fas fa-crown"></i> VIP
          </span>
          <span style="position: absolute; bottom: 10px; left: 10px; background: rgba(0,136,68,0.9); color: #fff; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 6px;">
            <i class="fas fa-leaf"></i> -${p.co2_saved_kg}kg CO2
          </span>
        </div>
        <div style="padding: 14px; flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
          <h4 style="font-size: 14px; font-weight: 700; color: #2d3748; margin-bottom: 6px;">${p.name}</h4>
          <div style="color: #008844; font-size: 16px; font-weight: 800; margin-bottom: 8px;">
            ${new Intl.NumberFormat('vi-VN').format(p.price)} đ
          </div>
          <a href="product-detail.html?id=${p.id}" class="btn btn-primary btn-sm" style="border-radius: 6px; text-align: center; text-decoration: none;">Xem Ngay</a>
        </div>
      </div>
    `).join('');
    }
}
//# sourceMappingURL=home.controller.js.map