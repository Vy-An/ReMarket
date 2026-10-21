/**
 * Market & Products Controller
 */
import { ProductService } from '../services/product.service.js';
export class MarketController {
    static async init() {
        console.log('[MarketController] Khởi tạo Sàn Chợ ReMarket...');
        await this.loadCategories();
        await this.loadProducts();
        this.bindEvents();
    }
    /**
     * Load danh mục
     */
    static async loadCategories() {
        const listContainer = document.getElementById('marketCategoryList');
        if (!listContainer)
            return;
        const categories = await ProductService.getCategories();
        listContainer.innerHTML = `
      <li class="category-item active" data-cat="">
        <i class="fas fa-th-large"></i> Tất cả danh mục
      </li>
      ${categories.map(c => `
        <li class="category-item" data-cat="${c.id}">
          <i class="${c.icon}"></i> ${c.name}
          <span style="font-size: 11px; color: #008844; margin-left: auto;">-${c.co2_saved_kg}kg CO2</span>
        </li>
      `).join('')}
    `;
        listContainer.querySelectorAll('.category-item').forEach(item => {
            item.addEventListener('click', async (e) => {
                listContainer.querySelectorAll('.category-item').forEach(i => i.classList.remove('active'));
                e.currentTarget.classList.add('active');
                const catId = e.currentTarget.getAttribute('data-cat') || undefined;
                this.currentFilter.category_id = catId;
                await this.loadProducts();
            });
        });
    }
    /**
     * Load danh sách sản phẩm
     */
    static async loadProducts() {
        const grid = document.getElementById('marketProductGrid');
        if (!grid)
            return;
        const products = await ProductService.getProducts(this.currentFilter);
        const countEl = document.getElementById('marketProductCount');
        if (countEl)
            countEl.textContent = `${products.length}`;
        if (products.length === 0) {
            grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 48px; color: #718096;">
          <i class="fas fa-search" style="font-size: 36px; margin-bottom: 12px; display: block; opacity: 0.5;"></i>
          Không tìm thấy sản phẩm nào phù hợp với bộ lọc.
        </div>
      `;
            return;
        }
        grid.innerHTML = products.map(p => `
      <div class="product-card" style="background: #fff; border-radius: 16px; border: 1.5px solid #e2e8f0; overflow: hidden; display: flex; flex-direction: column;">
        <div style="position: relative; height: 200px;">
          <img src="${p.image}" alt="${p.name}" style="width: 100%; height: 100%; object-fit: cover;">
          ${p.is_vip ? '<span class="badge-vip" style="position: absolute; top: 10px; left: 10px; background: #e53e3e; color: #fff; font-size: 11px; font-weight: 800; padding: 4px 8px; border-radius: 4px;"><i class="fas fa-crown"></i> VIP</span>' : ''}
          <span style="position: absolute; bottom: 10px; left: 10px; background: rgba(0,136,68,0.9); color: #fff; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 6px;">
            <i class="fas fa-leaf"></i> -${p.co2_saved_kg}kg CO2
          </span>
        </div>
        <div style="padding: 16px; flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <h4 style="font-size: 15px; font-weight: 700; color: #2d3748; margin-bottom: 6px; line-height: 1.3;">${p.name}</h4>
            <div style="display: flex; align-items: baseline; gap: 8px; margin-bottom: 8px;">
              <span style="color: #008844; font-size: 17px; font-weight: 800;">${new Intl.NumberFormat('vi-VN').format(p.price)} đ</span>
              ${p.original_price ? `<span style="text-decoration: line-through; font-size: 12px; color: #a0aec0;">${new Intl.NumberFormat('vi-VN').format(p.original_price)} đ</span>` : ''}
            </div>
            <div style="font-size: 12px; color: #718096; display: flex; justify-content: space-between; margin-bottom: 12px;">
              <span><i class="fas fa-map-marker-alt"></i> ${p.location.split(',')[0]}</span>
              <span>Độ mới: ${p.condition}</span>
            </div>
          </div>
          <a href="product-detail.html?id=${p.id}" class="btn btn-primary w-100" style="border-radius: 8px; font-size: 13px; text-align: center; text-decoration: none; display: block; font-weight: 600;">Xem Chi Tiết</a>
        </div>
      </div>
    `).join('');
    }
    static bindEvents() {
        const searchInput = document.getElementById('marketSearchInput');
        if (searchInput) {
            searchInput.addEventListener('input', async () => {
                this.currentFilter.keyword = searchInput.value.trim();
                await this.loadProducts();
            });
        }
        const sortSelect = document.getElementById('marketSortSelect');
        if (sortSelect) {
            sortSelect.addEventListener('change', async () => {
                this.currentFilter.sort_by = sortSelect.value;
                await this.loadProducts();
            });
        }
    }
}
MarketController.currentFilter = {};
//# sourceMappingURL=market.controller.js.map