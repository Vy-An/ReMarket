import { listingApi } from '../api/listing.api';
import { store } from '../app/store';
import { bindDashboardSidebarEvents, renderDashboardSidebar } from '../components/DashboardSidebar';
import { showToast } from '../components/Toast';
import type { Listing, ListingStatus } from '../types/listing';
import { escapeHtml, sanitizeUrl } from '../utils/dom';
import { formatReferenceValue, getConditionGradeLabel, getTradeTypeLabel } from '../utils/format';
import { requireAuthGuard } from '../utils/guards';

const TABS: Array<{ key: string; label: string }> = [
  { key: 'all', label: 'Tất cả' },
  { key: 'active', label: '🟢 Đang hiển thị' },
  { key: 'reserved', label: '🤝 Đang giữ hẹn' },
  { key: 'exchanged', label: '✅ Đã trao đổi' },
  { key: 'hidden', label: '⚪ Đã tạm ẩn' }
];

export async function myListingsPage(container: HTMLElement): Promise<void> {
  if (!requireAuthGuard()) return;
  const user = store.getState().user;
  if (!user) return;

  let activeTab = 'all';
  let allItems: Listing[] = [];

  container.innerHTML = `
    <main class="container" style="max-width: 1380px; padding: 20px 16px;">
      <div class="dashboard-page-layout">
        ${renderDashboardSidebar('listings')}

        <div class="dash-main-content">
          <div class="section-head" style="margin-bottom: 20px;">
            <div>
              <span class="section-subtitle"><i class="fa-solid fa-leaf"></i> Quản lý tin đăng cá nhân</span>
              <h1 class="section-title" style="font-size: 1.6rem; margin-top: 4px;">Bài viết của tôi</h1>
              <p class="text-muted" style="font-size: 0.88rem;">Theo dõi các món đồ bạn đang tặng 0đ, đổi đồ hoặc bán lại còn mới.</p>
            </div>
            <a href="/listings/new" data-link class="btn btn-primary" style="height: 42px; font-weight: 700;">
              <i class="fa-solid fa-plus"></i> Đăng tin mới
            </a>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; margin-bottom: 18px;" id="myPostsKpis"></div>

          <div style="background:#fff; padding:14px 16px; border-radius:var(--radius-md); border:1px solid var(--border-color); margin-bottom:16px;">
            <div class="filter-tabs-bar" id="myPostsTabs" style="margin-bottom:0;"></div>
          </div>

          <div id="myPostsList" style="display:flex; flex-direction:column; gap:12px;">
            <div class="empty-state-box">Đang tải danh sách tin đăng...</div>
          </div>
        </div>
      </div>
    </main>
  `;

  bindDashboardSidebarEvents(container);

  const kpisHost = container.querySelector<HTMLElement>('#myPostsKpis');
  const tabsHost = container.querySelector<HTMLElement>('#myPostsTabs');
  const listHost = container.querySelector<HTMLElement>('#myPostsList');
  if (!kpisHost || !tabsHost || !listHost) return;

  function renderKpis(): void {
    if (!kpisHost) return;
    const countActive = allItems.filter((p) => p.status === 'active').length;
    const countReserved = allItems.filter((p) => p.status === 'reserved').length;
    const countExchanged = allItems.filter((p) => p.status === 'exchanged' || p.status === 'sold').length;
    const countHidden = allItems.filter((p) => p.status === 'hidden').length;

    kpisHost.innerHTML = `
      <div class="detail-card" style="margin:0; padding:14px; text-align:center; border-top:3px solid #008844;">
        <div style="font-size:0.74rem; color:var(--text-muted); font-weight:700;">ĐANG HIỂN THỊ</div>
        <div style="font-size:1.5rem; font-weight:800; color:#008844;">${countActive}</div>
      </div>
      <div class="detail-card" style="margin:0; padding:14px; text-align:center; border-top:3px solid #0284c7;">
        <div style="font-size:0.74rem; color:var(--text-muted); font-weight:700;">ĐANG GIỮ HẸN</div>
        <div style="font-size:1.5rem; font-weight:800; color:#0284c7;">${countReserved}</div>
      </div>
      <div class="detail-card" style="margin:0; padding:14px; text-align:center; border-top:3px solid #16a34a;">
        <div style="font-size:0.74rem; color:var(--text-muted); font-weight:700;">ĐÃ TRAO ĐỔI</div>
        <div style="font-size:1.5rem; font-weight:800; color:#16a34a;">${countExchanged}</div>
      </div>
      <div class="detail-card" style="margin:0; padding:14px; text-align:center; border-top:3px solid #64748b;">
        <div style="font-size:0.74rem; color:var(--text-muted); font-weight:700;">ĐÃ TẠM ẨN</div>
        <div style="font-size:1.5rem; font-weight:800; color:#64748b;">${countHidden}</div>
      </div>
    `;
  }

  function renderTabs(): void {
    if (!tabsHost) return;
    tabsHost.innerHTML = TABS.map(
      (t) => `<button type="button" class="tab-pill ${activeTab === t.key ? 'active' : ''}" data-tab="${t.key}" style="padding:6px 14px; font-size:0.84rem;">${escapeHtml(t.label)}</button>`
    ).join('');
    tabsHost.querySelectorAll<HTMLButtonElement>('.tab-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-tab') || 'all';
        renderTabs();
        renderList();
      });
    });
  }

  function renderList(): void {
    if (!listHost) return;
    const filtered = allItems.filter((item) => {
      if (activeTab === 'all') return true;
      if (activeTab === 'exchanged') return item.status === 'exchanged' || item.status === 'sold';
      return item.status === activeTab;
    });

    if (!filtered.length) {
      listHost.innerHTML = `
        <div class="empty-state-box">
          <p>Chưa có tin đăng nào trong mục này.</p>
          <a href="/listings/new" data-link class="btn btn-primary" style="margin-top:10px;">Đăng tin ngay</a>
        </div>
      `;
      return;
    }

    listHost.innerHTML = filtered
      .map((item) => {
        const thumb = sanitizeUrl(item.image, '/images/iphone.jpg');
        const tagClass = item.trade_type === 'give' ? 'tag-giveaway' : item.trade_type === 'trade' ? 'tag-exchange' : 'tag-sale';
        return `
          <div class="detail-card" style="margin:0; padding:16px; display:flex; align-items:center; gap:16px; flex-wrap:wrap;">
            <img src="${escapeHtml(thumb)}" alt="${escapeHtml(item.title)}" style="width:96px; height:76px; object-fit:cover; border-radius:var(--radius-sm); background:var(--bg-subtle);" />
            <div style="flex:1; min-width:220px;">
              <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
                <span class="tag-badge ${tagClass}">${escapeHtml(getTradeTypeLabel(item.trade_type))}</span>
                <span class="tag-badge tag-condition">${escapeHtml(getConditionGradeLabel(item.condition_grade))}</span>
                <span class="tag-badge tag-condition">${escapeHtml(item.status)}</span>
              </div>
              <a href="/listings/${encodeURIComponent(item.id)}" data-link style="font-weight:800; font-size:1.02rem; color:var(--text-title);">
                ${escapeHtml(item.title)}
              </a>
              <div style="font-size:0.84rem; color:var(--text-muted); margin-top:4px;">
                ${escapeHtml(formatReferenceValue(item.trade_type, item.reference_price, item.trade_wish))} • ${escapeHtml(item.area || item.location)}
              </div>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <a href="/listings/${encodeURIComponent(item.id)}/edit" data-link class="btn btn-outline" style="height:36px; font-size:0.82rem;">Sửa</a>
              ${
                item.status === 'active'
                  ? `<button type="button" class="btn btn-outline" data-status="exchanged" data-id="${escapeHtml(item.id)}" style="height:36px; font-size:0.82rem;">Đã trao đổi</button>`
                  : ''
              }
              <button type="button" class="btn btn-outline" data-status="${item.status === 'hidden' ? 'active' : 'hidden'}" data-id="${escapeHtml(item.id)}" style="height:36px; font-size:0.82rem; ${item.status === 'hidden' ? '' : 'color:var(--accent-coral); border-color:#fca5a5;'}">
                ${item.status === 'hidden' ? 'Hiện lại' : 'Ẩn tin'}
              </button>
            </div>
          </div>
        `;
      })
      .join('');

    listHost.querySelectorAll<HTMLButtonElement>('button[data-status]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        const nextStatus = btn.getAttribute('data-status') as ListingStatus | null;
        if (!id || !nextStatus) return;
        try {
          await listingApi.updateStatus(id, nextStatus);
          allItems = allItems.map((it) => (it.id === id ? { ...it, status: nextStatus } : it));
          showToast('Đã cập nhật trạng thái tin.', 'success');
          renderKpis();
          renderList();
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Lỗi cập nhật trạng thái.', 'error');
        }
      });
    });
  }

  renderTabs();
  try {
    const res = await listingApi.list({ seller_id: user.id, status: 'all' });
    allItems = res.data || [];
    renderKpis();
    renderList();
  } catch (err) {
    listHost.innerHTML = `<div class="empty-state-box">${escapeHtml(err instanceof Error ? err.message : 'Lỗi tải danh sách tin.')}</div>`;
  }
}
