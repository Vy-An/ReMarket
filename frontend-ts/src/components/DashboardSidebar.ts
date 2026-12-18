import { authApi } from '../api/auth.api';
import { navigate } from '../app/router';
import { store } from '../app/store';
import { escapeHtml, sanitizeUrl } from '../utils/dom';
import { showToast } from './Toast';

export type DashboardSection = 'profile' | 'listings' | 'exchanges' | 'favorites' | 'security';

export function renderDashboardSidebar(active: DashboardSection): string {
  const user = store.getState().user;
  if (!user) return '';

  const avatar = sanitizeUrl(user.avatar_url, '/images/avatar1.jpg');

  return `
    <aside class="dash-sidebar">
      <div class="dash-user-header">
        <img src="${escapeHtml(avatar)}" alt="Avatar" class="dash-avatar" />
        <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--text-title);">${escapeHtml(user.full_name)}</h3>
        <p style="font-size: 0.8rem; color: var(--text-muted); margin-top: 2px;">
          <i class="fa-solid fa-shield-check text-primary"></i> ${escapeHtml(user.badge)} • ${escapeHtml(user.trust_score.toFixed(1))}★
        </p>

        <div style="margin-top: 14px; background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 12px; padding: 10px 14px; text-align: left; display: flex; justify-content: space-between; align-items: center;">
          <div>
            <div style="font-size: 0.68rem; color: #166534; font-weight: 700; text-transform: uppercase;">Hoàn tất:</div>
            <div style="font-size: 1.05rem; font-weight: 800; color: #008844;">${escapeHtml(user.completed_exchanges)} lượt</div>
          </div>
          <div style="width: 1px; height: 28px; background: #bbf7d0;"></div>
          <div style="text-align: right;">
            <div style="font-size: 0.68rem; color: #854d0e; font-weight: 700; text-transform: uppercase;">Điểm Eco:</div>
            <div style="font-size: 1.05rem; font-weight: 800; color: #ca8a04;">${escapeHtml(user.eco_points)} điểm</div>
          </div>
        </div>
      </div>

      <div class="dash-nav-list">
        <a href="/me/settings" data-link class="dash-nav-link ${active === 'profile' ? 'active' : ''}">
          <i class="fa-regular fa-user"></i> Hồ sơ &amp; Bảo mật
        </a>
        <a href="/me/listings" data-link class="dash-nav-link ${active === 'listings' ? 'active' : ''}">
          <i class="fa-solid fa-list-check"></i> Quản lý tin đăng
        </a>
        <a href="/exchanges" data-link class="dash-nav-link ${active === 'exchanges' ? 'active' : ''}">
          <i class="fa-solid fa-handshake"></i> Trao đổi &amp; Hẹn gặp
        </a>
        <a href="/me/favorites" data-link class="dash-nav-link ${active === 'favorites' ? 'active' : ''}">
          <i class="fa-regular fa-heart"></i> Tin đã yêu thích
        </a>
        <a href="/users/${encodeURIComponent(user.id)}" data-link class="dash-nav-link">
          <i class="fa-solid fa-star"></i> Trang uy tín công khai
        </a>
        <div style="height: 1px; background: var(--border-light); margin: 8px 0;"></div>
        <button type="button" id="dash-btn-logout" class="dash-nav-link" style="color: var(--accent-coral); width:100%; border:none; background:transparent; cursor:pointer; text-align:left;">
          <i class="fa-solid fa-arrow-right-from-bracket"></i> Đăng xuất tài khoản
        </button>
      </div>
    </aside>
  `;
}

export function bindDashboardSidebarEvents(root: HTMLElement): void {
  root.querySelector('#dash-btn-logout')?.addEventListener('click', async () => {
    await authApi.logout();
    store.setUser(null);
    showToast('Đã đăng xuất tài khoản.', 'success');
    navigate('/');
  });
}
