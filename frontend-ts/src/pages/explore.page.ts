import { listingApi } from '../api/listing.api';
import { renderListingCard } from '../components/ListingCard';
import type { ConditionGrade, TradeType } from '../types/listing';
import { escapeHtml } from '../utils/dom';
import { bindFavoriteHeartButtons, loadFavoriteIdSet } from '../utils/favorites';

export async function explorePage(container: HTMLElement): Promise<void> {
  const urlParams = new URLSearchParams(window.location.search);
  let selectedCategory = urlParams.get('category') || 'all';
  let selectedTradeType = (urlParams.get('trade_type') as TradeType | 'all') || 'all';
  let selectedGrade = (urlParams.get('condition_grade') as ConditionGrade | 'all') || 'all';
  let searchTerm = urlParams.get('search') || '';
  let areaTerm = urlParams.get('area') || '';

  container.innerHTML = `
    <main class="container catalog-page-container">
      <div class="breadcrumb-bar">
        <a href="/" data-link><i class="fa-solid fa-house"></i> Trang chủ</a>
        <i class="fa-solid fa-chevron-right"></i>
        <span class="current-crumb">Tất cả sản phẩm còn mới</span>
      </div>

      <div class="catalog-layout">
        <aside class="filter-sidebar" id="filterSidebar">
          <div class="filter-sidebar-head">
            <div class="filter-sidebar-title">
              <i class="fa-solid fa-filter text-primary"></i> Bộ lọc tìm kiếm
            </div>
            <button type="button" class="btn-reset-filters" id="btnResetCatalogFilters">
              <i class="fa-solid fa-rotate-left"></i> Đặt lại
            </button>
          </div>

          <div class="filter-group">
            <div class="filter-group-title"><span>Danh mục sản phẩm</span></div>
            <div class="filter-options-list">
              ${[
                { v: 'all', label: 'Tất cả danh mục' },
                { v: 'do-dien-tu', label: 'Đồ điện tử & Công nghệ' },
                { v: 'thoi-trang', label: 'Thời trang & Phụ kiện' },
                { v: 'noi-that', label: 'Nội thất & Gia dụng' },
                { v: 'sach-truyen', label: 'Sách & Văn phòng phẩm' },
                { v: 'me-va-be', label: 'Mẹ & Bé / Đồ chơi' },
                { v: 'the-thao', label: 'Thể thao & Dã ngoại' },
                { v: 'khac', label: 'Danh mục khác' }
              ]
                .map(
                  (opt) => `
                    <label class="filter-checkbox-label">
                      <input type="radio" name="catFilter" value="${opt.v}" ${selectedCategory === opt.v ? 'checked' : ''} />
                      <span>${escapeHtml(opt.label)}</span>
                    </label>
                  `
                )
                .join('')}
            </div>
          </div>

          <div class="filter-group">
            <div class="filter-group-title"><span>Hình thức trao đổi</span></div>
            <div class="filter-options-list">
              ${[
                { v: 'all', label: 'Tất cả hình thức' },
                { v: 'give', label: '🎁 Cho tặng 0đ' },
                { v: 'trade', label: '🔄 Cần trao đổi đồ' },
                { v: 'sell', label: '🟢 Bán lại đồ còn mới' }
              ]
                .map(
                  (opt) => `
                    <label class="filter-checkbox-label">
                      <input type="radio" name="tradeTypeFilter" value="${opt.v}" ${selectedTradeType === opt.v ? 'checked' : ''} />
                      <span>${escapeHtml(opt.label)}</span>
                    </label>
                  `
                )
                .join('')}
            </div>
          </div>

          <div class="filter-group">
            <div class="filter-group-title"><span>Độ mới của đồ</span></div>
            <div class="filter-options-list">
              ${[
                { v: 'all', label: 'Mọi độ mới (80–99%)' },
                { v: 'like_new', label: '💎 Như mới (95–99%)' },
                { v: 'very_good', label: '✨ Rất mới (85–94%)' },
                { v: 'good', label: '👍 Còn dùng tốt (80–84%)' }
              ]
                .map(
                  (opt) => `
                    <label class="filter-checkbox-label">
                      <input type="radio" name="gradeFilter" value="${opt.v}" ${selectedGrade === opt.v ? 'checked' : ''} />
                      <span>${escapeHtml(opt.label)}</span>
                    </label>
                  `
                )
                .join('')}
            </div>
          </div>

          <div class="filter-group">
            <div class="filter-group-title"><span>Khu vực hẹn gặp</span></div>
            <input type="text" class="form-input" id="catalogAreaInput" value="${escapeHtml(areaTerm)}" placeholder="VD: Quận 1, Hà Nội..." style="height:38px; font-size:0.86rem;" />
          </div>
        </aside>

        <section>
          <div class="catalog-toolbar" style="display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:16px; flex-wrap:wrap; background:#fff; padding:14px 18px; border-radius:var(--radius-md); border:1px solid var(--border-color);">
            <div style="font-size:0.92rem; color:var(--text-body);">
              Tìm thấy <strong id="catalogTotalCount" class="text-primary">0</strong> món đồ phù hợp
            </div>
            <form id="catalogSearchForm" style="display:flex; gap:8px; flex:1; max-width:420px;">
              <input type="search" class="form-input" id="catalogSearchInput" value="${escapeHtml(searchTerm)}" placeholder="Tìm tên đồ, từ khóa..." style="height:38px; font-size:0.88rem;" />
              <button type="submit" class="btn btn-primary" style="height:38px; padding:0 16px;">Lọc</button>
            </form>
          </div>

          <div class="product-grid" id="catalogProductGrid">
            <div class="empty-state-box" style="grid-column:1/-1;">Đang tải danh sách sản phẩm...</div>
          </div>
        </section>
      </div>
    </main>
  `;

  const grid = container.querySelector<HTMLElement>('#catalogProductGrid');
  const totalEl = container.querySelector<HTMLElement>('#catalogTotalCount');
  const areaInput = container.querySelector<HTMLInputElement>('#catalogAreaInput');
  const searchInput = container.querySelector<HTMLInputElement>('#catalogSearchInput');

  async function load(): Promise<void> {
    if (!grid) return;
    grid.innerHTML = `<div class="empty-state-box" style="grid-column:1/-1;">Đang lọc dữ liệu...</div>`;
    try {
      const [res, favSet] = await Promise.all([
        listingApi.list({
          category: selectedCategory === 'all' ? undefined : selectedCategory,
          trade_type: selectedTradeType,
          condition_grade: selectedGrade,
          area: areaTerm.trim() || undefined,
          search: searchTerm.trim() || undefined
        }),
        loadFavoriteIdSet()
      ]);

      const items = res.data || [];
      if (totalEl) totalEl.textContent = String(items.length);

      if (!items.length) {
        grid.innerHTML = `<div class="empty-state-box" style="grid-column:1/-1;">Không tìm thấy món đồ nào khớp bộ lọc. Hãy thử đặt lại bộ lọc!</div>`;
        return;
      }

      grid.innerHTML = items.map((item) => renderListingCard(item, favSet.has(item.id))).join('');
      bindFavoriteHeartButtons(grid);
    } catch (err) {
      grid.innerHTML = `<div class="empty-state-box" style="grid-column:1/-1;">${escapeHtml(err instanceof Error ? err.message : 'Lỗi tải danh sách sản phẩm.')}</div>`;
    }
  }

  container.querySelectorAll<HTMLInputElement>('input[name="catFilter"]').forEach((r) => {
    r.addEventListener('change', () => {
      selectedCategory = r.value;
      void load();
    });
  });
  container.querySelectorAll<HTMLInputElement>('input[name="tradeTypeFilter"]').forEach((r) => {
    r.addEventListener('change', () => {
      selectedTradeType = r.value as TradeType | 'all';
      void load();
    });
  });
  container.querySelectorAll<HTMLInputElement>('input[name="gradeFilter"]').forEach((r) => {
    r.addEventListener('change', () => {
      selectedGrade = r.value as ConditionGrade | 'all';
      void load();
    });
  });

  container.querySelector('#catalogSearchForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    searchTerm = searchInput?.value || '';
    areaTerm = areaInput?.value || '';
    void load();
  });

  container.querySelector('#btnResetCatalogFilters')?.addEventListener('click', () => {
    selectedCategory = 'all';
    selectedTradeType = 'all';
    selectedGrade = 'all';
    searchTerm = '';
    areaTerm = '';
    if (searchInput) searchInput.value = '';
    if (areaInput) areaInput.value = '';
    container.querySelector<HTMLInputElement>('input[name="catFilter"][value="all"]')?.click();
    container.querySelector<HTMLInputElement>('input[name="tradeTypeFilter"][value="all"]')?.click();
    container.querySelector<HTMLInputElement>('input[name="gradeFilter"][value="all"]')?.click();
    void load();
  });

  await load();
}
