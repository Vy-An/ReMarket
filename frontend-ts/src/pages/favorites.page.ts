import { favoriteApi } from '../api/favorite.api';
import { bindDashboardSidebarEvents, renderDashboardSidebar } from '../components/DashboardSidebar';
import { renderListingCard } from '../components/ListingCard';
import { showToast } from '../components/Toast';
import type { Listing } from '../types/listing';
import { escapeHtml } from '../utils/dom';
import { requireAuthGuard } from '../utils/guards';

export async function favoritesPage(container: HTMLElement): Promise<void> {
  if (!requireAuthGuard()) return;

  container.innerHTML = `
    <main class="container" style="max-width: 1380px; padding: 20px 16px;">
      <div class="dashboard-page-layout">
        ${renderDashboardSidebar('favorites')}

        <div class="dash-main-content">
          <div class="section-head" style="margin-bottom: 20px;">
            <div>
              <span class="section-subtitle"><i class="fa-regular fa-heart"></i> Bộ sưu tập cá nhân</span>
              <h1 class="section-title" style="font-size: 1.6rem; margin-top: 4px;">Tin đã yêu thích</h1>
              <p class="text-muted" style="font-size: 0.88rem;">Các món đồ còn mới bạn đã lưu để hẹn gặp trao đổi.</p>
            </div>
            <a href="/explore" data-link class="btn btn-outline">Khám phá thêm</a>
          </div>

          <div class="product-grid" id="favGrid">
            <div class="empty-state-box" style="grid-column:1/-1;">Đang tải tin đã lưu...</div>
          </div>
        </div>
      </div>
    </main>
  `;

  bindDashboardSidebarEvents(container);

  const grid = container.querySelector<HTMLElement>('#favGrid');
  if (!grid) return;

  let items: Listing[] = [];

  function render(): void {
    if (!grid) return;
    if (!items.length) {
      grid.innerHTML = `
        <div class="empty-state-box" style="grid-column:1/-1;">
          <p>Bạn chưa yêu thích món đồ nào.</p>
          <a href="/explore" data-link class="btn btn-primary" style="margin-top:10px;">Đi khám phá ngay</a>
        </div>
      `;
      return;
    }

    grid.innerHTML = items.map((item) => renderListingCard(item, true)).join('');

    grid.querySelectorAll<HTMLButtonElement>('button[data-fav-toggle]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const postId = btn.getAttribute('data-fav-toggle');
        if (!postId) return;
        try {
          await favoriteApi.toggle(postId);
          items = items.filter((it) => it.id !== postId);
          showToast('Đã bỏ khỏi danh sách yêu thích.', 'success');
          render();
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Lỗi bỏ lưu tin.', 'error');
        }
      });
    });
  }

  try {
    const res = await favoriteApi.list();
    items = res.data || [];
    render();
  } catch (err) {
    grid.innerHTML = `<div class="empty-state-box" style="grid-column:1/-1;">${escapeHtml(err instanceof Error ? err.message : 'Không tải được tin yêu thích.')}</div>`;
  }
}
