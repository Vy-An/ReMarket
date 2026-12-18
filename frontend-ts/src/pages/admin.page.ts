import { adminApi } from '../api/admin.api';
import { authApi } from '../api/auth.api';
import { listingApi } from '../api/listing.api';
import { reportApi } from '../api/report.api';
import { navigate } from '../app/router';
import { store } from '../app/store';
import { showToast } from '../components/Toast';
import type { Category, Listing, ListingStatus } from '../types/listing';
import type { Report } from '../types/message';
import type { AuthUser } from '../types/user';
import { escapeHtml, sanitizeUrl } from '../utils/dom';
import { getConditionGradeLabel, getTradeTypeLabel } from '../utils/format';
import { requireAdminGuard } from '../utils/guards';

type AdminTab = 'home' | 'moderation' | 'reports' | 'users' | 'categories';

const VIOLATION_LABELS: Record<string, string> = {
  scam_deposit: 'Đòi cọc / lừa đảo',
  wrong_condition: 'Sai độ mới mô tả',
  no_show: 'Không đến hẹn',
  prohibited_item: 'Hàng cấm',
  spam: 'Spam',
  rules: 'Khác'
};

export async function adminPage(container: HTMLElement): Promise<void> {
  if (!requireAdminGuard()) return;
  const currentUser = store.getState().user;
  const adminAvatar = sanitizeUrl(currentUser?.avatar_url, '/images/avatar2.jpg');

  let activeTab: AdminTab = 'home';
  let searchQuery = '';
  let posts: Listing[] = [];
  let reports: Report[] = [];
  let categories: Category[] = [];
  let users: AuthUser[] = [];

  container.innerHTML = `
    <div class="admin-app-layout">
      <!-- LEFT SIDEBAR (LEGACY GREEN ADMIN PORTAL) -->
      <aside class="admin-sidebar">
        <div>
          <div class="admin-brand-header">
            <div class="admin-brand-icon"><i class="fa-solid fa-leaf"></i></div>
            <div>
              <div class="admin-brand-title">ReMarket</div>
              <div style="font-size: 0.72rem; color: #008844; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">Quản Trị Cộng Đồng</div>
            </div>
          </div>

          <nav class="admin-sidebar-nav" id="adminSidebarNav">
            <button type="button" class="admin-nav-item active" data-tab="home">
              <i class="fa-solid fa-house"></i>
              <span>Tổng quan sàn</span>
            </button>
            <button type="button" class="admin-nav-item" data-tab="moderation">
              <i class="fa-solid fa-box-open"></i>
              <span>Kiểm duyệt tin đăng</span>
              <span id="badgeAdminPosts" style="margin-left:auto; background:#e8f8ef; color:#008844; font-size:0.7rem; font-weight:800; padding:2px 7px; border-radius:999px;">0</span>
            </button>
            <button type="button" class="admin-nav-item" data-tab="reports">
              <i class="fa-solid fa-triangle-exclamation"></i>
              <span>Báo cáo &amp; No-show</span>
              <span id="badgeAdminReports" style="margin-left:auto; background:#fef3c7; color:#b45309; font-size:0.7rem; font-weight:800; padding:2px 7px; border-radius:999px;">0</span>
            </button>
            <button type="button" class="admin-nav-item" data-tab="users">
              <i class="fa-solid fa-users-gear"></i>
              <span>Quản lý thành viên</span>
            </button>
            <button type="button" class="admin-nav-item" data-tab="categories">
              <i class="fa-solid fa-tags"></i>
              <span>Danh mục &amp; CO₂</span>
            </button>
          </nav>
        </div>

        <div>
          <div class="admin-sidebar-user">
            <img src="${escapeHtml(adminAvatar)}" alt="Admin" class="admin-sidebar-avatar" />
            <div class="admin-sidebar-user-info">
              <div class="admin-sidebar-user-name">${escapeHtml(currentUser?.full_name || 'Ban Quản Trị')}</div>
              <div class="admin-sidebar-user-role"><i class="fa-solid fa-shield-halved text-primary"></i> Admin</div>
            </div>
          </div>
          <div style="margin-top: 10px; display: flex; gap: 8px;">
            <a href="/" data-link class="btn btn-outline" style="flex: 1; padding: 6px 10px; font-size: 0.78rem; justify-content: center; height: 34px; border-color: #d1e7dd; background: #ffffff;">
              <i class="fa-solid fa-store"></i> Về Trang Chủ
            </a>
            <button type="button" id="btnAdminLogout" class="btn btn-outline" title="Đăng xuất" style="padding: 6px 10px; font-size: 0.78rem; border-color: #fed7d7; color: #dc2626; background: #ffffff;">
              <i class="fa-solid fa-arrow-right-from-bracket"></i>
            </button>
          </div>
        </div>
      </aside>

      <!-- RIGHT MAIN CONTENT -->
      <main class="admin-main-wrapper">
        <header class="admin-top-bar">
          <div class="admin-search-wrapper">
            <i class="fa-solid fa-magnifying-glass admin-search-icon"></i>
            <input type="text" class="admin-search-input" id="adminGlobalSearch" placeholder="Tìm nhanh tin đăng, thành viên, báo cáo..." />
          </div>
          <div class="admin-top-actions">
            <button type="button" class="header-icon-btn" id="btnAdminRefresh" title="Làm mới dữ liệu">
              <i class="fa-solid fa-rotate-right"></i>
            </button>
          </div>
        </header>

        <div id="adminMainBody">
          <div class="empty-state-box">Đang tải dữ liệu quản trị...</div>
        </div>
      </main>
    </div>
  `;

  const navButtons = Array.from(container.querySelectorAll<HTMLButtonElement>('#adminSidebarNav .admin-nav-item'));
  const bodyHost = container.querySelector<HTMLElement>('#adminMainBody');
  const badgePosts = container.querySelector<HTMLElement>('#badgeAdminPosts');
  const badgeReports = container.querySelector<HTMLElement>('#badgeAdminReports');
  const searchInput = container.querySelector<HTMLInputElement>('#adminGlobalSearch');

  container.querySelector('#btnAdminLogout')?.addEventListener('click', async () => {
    await authApi.logout();
    store.setUser(null);
    showToast('Đã đăng xuất Admin.', 'success');
    navigate('/');
  });

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = (btn.getAttribute('data-tab') as AdminTab) || 'home';
      navButtons.forEach((b) => b.classList.toggle('active', b === btn));
      renderBody();
    });
  });

  searchInput?.addEventListener('input', () => {
    searchQuery = searchInput.value.trim().toLowerCase();
    renderBody();
  });

  function renderBody(): void {
    if (!bodyHost) return;
    if (badgePosts) badgePosts.textContent = String(posts.length);
    if (badgeReports) badgeReports.textContent = String(reports.filter((r) => r.status === 'pending').length);

    const matchSearch = (text: string) => !searchQuery || text.toLowerCase().includes(searchQuery);

    if (activeTab === 'home') {
      const activePosts = posts.filter((p) => p.status === 'active').length;
      const exchangedPosts = posts.filter((p) => p.status === 'exchanged' || p.status === 'sold').length;
      const pendingReports = reports.filter((r) => r.status === 'pending').length;
      const totalCo2 = posts
        .filter((p) => p.status === 'exchanged' || p.status === 'sold')
        .reduce((sum, p) => sum + (Number(p.co2_saved) || 0), 0);

      bodyHost.innerHTML = `
        <div class="admin-greeting-section" style="margin-bottom: 24px;">
          <h1>Xin chào, ${escapeHtml(currentUser?.full_name || 'Ban Quản Trị')}!</h1>
          <p>Bảng điều khiển theo dõi kiểm duyệt đồ còn mới, xử lý báo cáo vi phạm / không đến hẹn và tác động tái sử dụng.</p>
        </div>

        <div class="admin-metric-grid" style="margin-bottom: 24px;">
          <div class="admin-kpi-card">
            <div class="admin-kpi-label"><span>TIN ĐANG MỞ TRAO ĐỔI</span><i class="fa-solid fa-boxes-stacked text-primary"></i></div>
            <div class="admin-kpi-value">${activePosts} bài</div>
            <div class="admin-kpi-delta delta-up"><i class="fa-solid fa-check"></i> <span>Tổng cộng ${posts.length} tin</span></div>
          </div>
          <div class="admin-kpi-card">
            <div class="admin-kpi-label"><span>MÓN ĐÃ TRAO ĐỔI XONG</span><i class="fa-solid fa-handshake text-primary"></i></div>
            <div class="admin-kpi-value">${exchangedPosts} món</div>
            <div class="admin-kpi-delta delta-up"><i class="fa-solid fa-arrow-trend-up"></i> <span>Gặp trực tiếp thành công</span></div>
          </div>
          <div class="admin-kpi-card" style="background:#fffbeb; border-color:#fde68a;">
            <div class="admin-kpi-label"><span style="color:#92400e;">BÁO CÁO CHỜ XỬ LÝ</span><i class="fa-solid fa-triangle-exclamation" style="color:#d97706;"></i></div>
            <div class="admin-kpi-value" style="color:#b45309;">${pendingReports} việc</div>
            <div class="admin-kpi-delta" style="color:#92400e;"><span>Bao gồm báo cáo no-show</span></div>
          </div>
          <div class="admin-kpi-card" style="background:#f0fdf4; border-color:#86efac;">
            <div class="admin-kpi-label"><span style="color:#166534;">GIẢM THIỂU CO₂</span><i class="fa-solid fa-seedling text-primary"></i></div>
            <div class="admin-kpi-value" style="color:#008844;">${totalCo2} kg</div>
            <div class="admin-kpi-delta delta-up"><i class="fa-solid fa-users"></i> <span>${users.length} thành viên cộng đồng</span></div>
          </div>
        </div>

        <div class="admin-card-panel">
          <div class="admin-panel-head">
            <div>
              <div class="admin-panel-title">Định hướng vận hành nền tảng trung gian</div>
              <div style="font-size:0.84rem; color:var(--text-muted); margin-top:4px;">
                ReMarket tập trung hoàn toàn vào việc kết nối Tặng 0đ / Đổi đồ / Bán lại đồ còn mới gặp trực tiếp — không thu phí, không ví giữ tiền, không kho đổi quà.
              </div>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (activeTab === 'moderation') {
      const filtered = posts.filter((p) => matchSearch(`${p.title} ${p.seller_name} ${p.area}`));
      bodyHost.innerHTML = `
        <div class="admin-card-panel">
          <div class="admin-panel-head"><div class="admin-panel-title">Kiểm duyệt tin đăng (${filtered.length})</div></div>
          <div class="legacy-table-wrap">
            <table class="legacy-table">
              <thead>
                <tr><th>Tiêu đề</th><th>Hình thức / Độ mới</th><th>Chủ tin</th><th>Trạng thái</th><th>Hành động</th></tr>
              </thead>
              <tbody>
                ${
                  filtered.length
                    ? filtered
                        .map(
                          (p) => `
                            <tr>
                              <td><a href="/listings/${encodeURIComponent(p.id)}" data-link style="font-weight:700; color:var(--primary-dark);">${escapeHtml(p.title)}</a></td>
                              <td>${escapeHtml(getTradeTypeLabel(p.trade_type))} • ${escapeHtml(getConditionGradeLabel(p.condition_grade))}</td>
                              <td>${escapeHtml(p.seller_name)}</td>
                              <td><span class="tag-badge tag-condition">${escapeHtml(p.status)}</span></td>
                              <td>
                                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                                  <button type="button" class="btn btn-primary" data-post-status="active" data-id="${escapeHtml(p.id)}" style="height:32px; padding:0 10px; font-size:0.78rem;">Duyệt</button>
                                  <button type="button" class="btn btn-outline" data-post-status="hidden" data-id="${escapeHtml(p.id)}" style="height:32px; padding:0 10px; font-size:0.78rem;">Ẩn</button>
                                  <button type="button" class="btn btn-outline" data-post-status="rejected" data-id="${escapeHtml(p.id)}" style="height:32px; padding:0 10px; font-size:0.78rem; color:var(--accent-coral); border-color:#fca5a5;">Từ chối</button>
                                </div>
                              </td>
                            </tr>
                          `
                        )
                        .join('')
                    : `<tr><td colspan="5">Không có tin đăng phù hợp.</td></tr>`
                }
              </tbody>
            </table>
          </div>
        </div>
      `;

      bodyHost.querySelectorAll<HTMLButtonElement>('button[data-post-status]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-id');
          const status = btn.getAttribute('data-post-status') as ListingStatus | null;
          if (!id || !status) return;
          try {
            await listingApi.updateStatus(id, status);
            posts = posts.map((p) => (p.id === id ? { ...p, status } : p));
            showToast('Đã cập nhật trạng thái tin đăng.', 'success');
            renderBody();
          } catch (err) {
            showToast(err instanceof Error ? err.message : 'Lỗi cập nhật trạng thái.', 'error');
          }
        });
      });
      return;
    }

    if (activeTab === 'reports') {
      const filtered = reports.filter((r) => matchSearch(`${r.target_title} ${r.reason} ${r.reported_by}`));
      bodyHost.innerHTML = `
        <div class="admin-card-panel">
          <div class="admin-panel-head"><div class="admin-panel-title">Xử lý báo cáo vi phạm &amp; No-show (${filtered.length})</div></div>
          <div class="legacy-table-wrap">
            <table class="legacy-table">
              <thead>
                <tr><th>Loại</th><th>Tin liên quan</th><th>Lý do</th><th>Trạng thái</th><th>Xử lý</th></tr>
              </thead>
              <tbody>
                ${
                  filtered.length
                    ? filtered
                        .map(
                          (r) => `
                            <tr>
                              <td><span class="tag-badge tag-condition">${escapeHtml(VIOLATION_LABELS[r.violation_type] || r.violation_type)}</span></td>
                              <td>${escapeHtml(r.target_title || r.target_id)}<div style="font-size:0.78rem; color:var(--text-muted);">${escapeHtml(r.target_seller)}</div></td>
                              <td>${escapeHtml(r.reason)}<div style="font-size:0.78rem; color:var(--text-muted);">Báo bởi: ${escapeHtml(r.reported_by)}</div></td>
                              <td><span class="tag-badge tag-condition">${escapeHtml(r.status)}</span></td>
                              <td>
                                ${
                                  r.status === 'pending'
                                    ? `
                                      <div style="display:flex; gap:6px; flex-wrap:wrap;">
                                        <button type="button" class="btn btn-outline" data-rep="dismiss" data-id="${escapeHtml(r.id)}" style="height:32px; padding:0 10px; font-size:0.78rem;">Bác bỏ</button>
                                        <button type="button" class="btn btn-outline" data-rep="hide" data-id="${escapeHtml(r.id)}" data-target="${escapeHtml(r.target_id)}" style="height:32px; padding:0 10px; font-size:0.78rem;">Ẩn tin</button>
                                        <button type="button" class="btn btn-outline" data-rep="lock" data-id="${escapeHtml(r.id)}" data-target="${escapeHtml(r.target_id)}" style="height:32px; padding:0 10px; font-size:0.78rem; color:var(--accent-coral); border-color:#fca5a5;">Khóa tin</button>
                                      </div>
                                    `
                                    : `<span class="text-muted">Đã xử lý</span>`
                                }
                              </td>
                            </tr>
                          `
                        )
                        .join('')
                    : `<tr><td colspan="5">Chưa có báo cáo vi phạm nào.</td></tr>`
                }
              </tbody>
            </table>
          </div>
        </div>
      `;

      bodyHost.querySelectorAll<HTMLButtonElement>('button[data-rep]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-id');
          const targetId = btn.getAttribute('data-target') || undefined;
          const action = btn.getAttribute('data-rep');
          if (!id || !action) return;
          try {
            if (action === 'dismiss') await reportApi.dismiss(id);
            else if (action === 'hide') await reportApi.hidePost(id, targetId);
            else if (action === 'lock') await reportApi.lockPost(id, targetId);
            showToast('Đã xử lý báo cáo.', 'success');
            await loadAll();
          } catch (err) {
            showToast(err instanceof Error ? err.message : 'Lỗi xử lý báo cáo.', 'error');
          }
        });
      });
      return;
    }

    if (activeTab === 'categories') {
      bodyHost.innerHTML = `
        <div class="admin-card-panel" style="margin-bottom:18px;">
          <div class="admin-panel-head"><div class="admin-panel-title">Thêm danh mục &amp; định mức CO₂</div></div>
          <form id="catForm" style="display:flex; gap:10px; flex-wrap:wrap;">
            <input class="form-input" name="name" required placeholder="Tên danh mục (VD: Xe đạp cũ)" style="flex:1; min-width:200px;" />
            <input class="form-input" name="slug" required placeholder="Slug (VD: xe-dap)" style="width:180px;" />
            <input class="form-input" name="co2_quota" type="number" min="1" value="10" style="width:120px;" />
            <button type="submit" class="btn btn-primary">Thêm danh mục</button>
          </form>
        </div>

        <div class="admin-card-panel">
          <div class="legacy-table-wrap">
            <table class="legacy-table">
              <thead><tr><th>Tên danh mục</th><th>Slug</th><th>Định mức CO₂</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
              <tbody>
                ${categories
                  .map(
                    (c) => `
                      <tr>
                        <td><strong>${escapeHtml(c.name)}</strong></td>
                        <td><code>${escapeHtml(c.slug)}</code></td>
                        <td>${escapeHtml(c.co2_quota)} kg</td>
                        <td><span class="tag-badge tag-condition">${escapeHtml(c.status)}</span></td>
                        <td><button type="button" class="btn btn-outline" data-cat-toggle="${escapeHtml(c.id)}" style="height:32px; padding:0 12px; font-size:0.78rem;">${c.status === 'active' ? 'Ẩn' : 'Hiện'}</button></td>
                      </tr>
                    `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      bodyHost.querySelector<HTMLFormElement>('#catForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget as HTMLFormElement);
        try {
          await adminApi.createCategory({
            name: String(fd.get('name') || '').trim(),
            slug: String(fd.get('slug') || '').trim().toLowerCase(),
            co2_quota: Number(fd.get('co2_quota')) || 10
          });
          showToast('Đã thêm danh mục mới.', 'success');
          await loadAll();
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Lỗi thêm danh mục.', 'error');
        }
      });

      bodyHost.querySelectorAll<HTMLButtonElement>('button[data-cat-toggle]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-cat-toggle');
          if (!id) return;
          try {
            await adminApi.toggleCategory(id);
            showToast('Đã cập nhật danh mục.', 'success');
            await loadAll();
          } catch (err) {
            showToast(err instanceof Error ? err.message : 'Lỗi cập nhật danh mục.', 'error');
          }
        });
      });
      return;
    }

    // Users tab
    const filteredUsers = users.filter((u) => matchSearch(`${u.full_name} ${u.email} ${u.area}`));
    bodyHost.innerHTML = `
      <div class="admin-card-panel">
        <div class="admin-panel-head"><div class="admin-panel-title">Quản lý thành viên (${filteredUsers.length})</div></div>
        <div class="legacy-table-wrap">
          <table class="legacy-table">
            <thead>
              <tr><th>Thành viên</th><th>Khu vực</th><th>Uy tín / Hoàn tất / Vắng hẹn</th><th>Vai trò</th><th>Trạng thái</th><th>Thao tác</th></tr>
            </thead>
            <tbody>
              ${filteredUsers
                .map(
                  (u) => `
                    <tr>
                      <td>
                        <a href="/users/${encodeURIComponent(u.id)}" data-link style="font-weight:700; color:var(--primary-dark);">${escapeHtml(u.full_name)}</a>
                        <div style="font-size:0.78rem; color:var(--text-muted);">${escapeHtml(u.email)}</div>
                      </td>
                      <td>${escapeHtml(u.area || 'Chưa cập nhật')}</td>
                      <td>${escapeHtml(u.trust_score.toFixed(1))}★ / ${escapeHtml(u.completed_exchanges)} / ${escapeHtml(u.no_show_count)}</td>
                      <td>${escapeHtml(u.role)}</td>
                      <td><span class="tag-badge ${u.is_locked ? 'tag-sale' : 'tag-giveaway'}">${u.is_locked ? 'Đã khóa' : 'Hoạt động'}</span></td>
                      <td>
                        ${
                          u.role === 'admin'
                            ? `<span class="text-muted">Bảo vệ</span>`
                            : `<button type="button" class="btn btn-outline" data-user-lock="${escapeHtml(u.id)}" style="height:32px; padding:0 12px; font-size:0.78rem; ${u.is_locked ? '' : 'color:var(--accent-coral); border-color:#fca5a5;'}">${u.is_locked ? 'Mở khóa' : 'Khóa'}</button>`
                        }
                      </td>
                    </tr>
                  `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    bodyHost.querySelectorAll<HTMLButtonElement>('button[data-user-lock]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-user-lock');
        if (!id) return;
        try {
          await adminApi.toggleLockUser(id);
          showToast('Đã cập nhật trạng thái thành viên.', 'success');
          await loadAll();
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Lỗi cập nhật thành viên.', 'error');
        }
      });
    });
  }

  async function loadAll(): Promise<void> {
    if (!bodyHost) return;
    try {
      const [pRes, rRes, cRes, uRes] = await Promise.all([
        listingApi.list({ status: 'all' }),
        reportApi.list('all', 'all'),
        listingApi.categories(),
        adminApi.listUsers()
      ]);
      posts = pRes.data || [];
      reports = rRes.data || [];
      categories = cRes.data || [];
      users = uRes.data || [];
      renderBody();
    } catch (err) {
      bodyHost.innerHTML = `<div class="empty-state-box">${escapeHtml(err instanceof Error ? err.message : 'Không tải được dữ liệu quản trị.')}</div>`;
    }
  }

  container.querySelector('#btnAdminRefresh')?.addEventListener('click', () => {
    void loadAll();
  });

  await loadAll();
}
