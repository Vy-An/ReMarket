import { authApi } from '../api/auth.api';
import { navigate } from '../app/router';
import { store } from '../app/store';
import { escapeHtml, sanitizeUrl } from '../utils/dom';
import { showToast } from './Toast';

export function renderNavbar(host: HTMLElement): void {
  const { user } = store.getState();
  const path = window.location.pathname || '/';

  const isHome = path === '/';
  const isExplore = path.startsWith('/explore');
  const isMarket = path.startsWith('/market');
  const isMyPosts = path.startsWith('/me/listings') || path.startsWith('/listings/new');
  const isExchanges = path.startsWith('/exchanges');
  const isMessages = path.startsWith('/messages');

  const userAvatar = sanitizeUrl(user?.avatar_url, '/images/avatar1.jpg');

  host.innerHTML = `
    <header class="header-wrapper">
      <div class="container header-top">
        <a href="/" data-link class="logo">
          <div class="logo-badge"><i class="fa-solid fa-leaf"></i></div>
          <div class="logo-text-group">
            <span class="logo-title">ReMarket</span>
            <span class="logo-tagline">Tặng, đổi &amp; bán đồ còn mới</span>
          </div>
        </a>

        <form class="header-search-form" id="headerSearchForm">
          <input
            type="text"
            class="header-search-input"
            id="headerSearchInput"
            placeholder="Tìm đồ còn mới, danh mục, khu vực..."
            autocomplete="off"
          />
          <button type="submit" class="header-search-btn" aria-label="Tìm kiếm">
            <i class="fa-solid fa-magnifying-glass"></i>
          </button>
        </form>

        <div class="header-actions">
          ${
            user
              ? `
                <a href="/listings/new" data-link class="btn btn-primary btn-header-post">
                  <i class="fa-solid fa-plus"></i> <span>Đăng tin mới</span>
                </a>
                <a href="/me/settings" data-link class="btn btn-outline btn-user-pill" title="${escapeHtml(user.full_name)}">
                  <img src="${escapeHtml(userAvatar)}" alt="${escapeHtml(user.full_name)}" class="header-user-avatar" />
                  <span class="header-user-name">${escapeHtml(user.full_name)}</span>
                </a>
                ${
                  user.role === 'admin'
                    ? `<a href="/admin" data-link class="btn btn-outline btn-admin-pill" title="Trang Quản Trị"><i class="fa-solid fa-shield-halved"></i><span>Admin</span></a>`
                    : ''
                }
                <button type="button" id="btn-logout" class="btn-icon" title="Đăng xuất" aria-label="Đăng xuất">
                  <i class="fa-solid fa-arrow-right-from-bracket"></i>
                </button>
              `
              : `
                <a href="/auth" data-link class="btn btn-outline"><i class="fa-regular fa-user"></i> Đăng nhập</a>
                <a href="/auth?tab=register" data-link class="btn btn-primary">Đăng ký</a>
              `
          }
        </div>
      </div>

      <div class="header-subnav">
        <div class="container subnav-container">
          <nav class="nav-menu" aria-label="Điều hướng chính">
            <a href="/" data-link class="nav-item ${isHome ? 'active' : ''}">
              <i class="fa-solid fa-house"></i> Trang chủ
            </a>
            <a href="/explore" data-link class="nav-item ${isExplore ? 'active' : ''}">
              <i class="fa-solid fa-boxes-stacked"></i> Sản phẩm
            </a>
            <a href="/market" data-link class="nav-item ${isMarket ? 'active' : ''}">
              <i class="fa-solid fa-store"></i> Chợ Mua Bán &amp; Trao Đổi
            </a>
            <a href="/me/listings" data-link class="nav-item ${isMyPosts ? 'active' : ''}">
              <i class="fa-solid fa-list-check"></i> Quản lý tin đăng
            </a>
            <a href="/exchanges" data-link class="nav-item ${isExchanges ? 'active' : ''}">
              <i class="fa-solid fa-handshake"></i> Trao đổi &amp; Hẹn gặp
            </a>
            <a href="/messages" data-link class="nav-item ${isMessages ? 'active' : ''}">
              <i class="fa-regular fa-comments"></i> Tin nhắn
            </a>
          </nav>
          <div class="subnav-badges">
            <div class="subnav-badge-item"><i class="fa-solid fa-shield-check text-primary"></i> Không thu phí</div>
            <div class="subnav-badge-item"><i class="fa-solid fa-handshake text-primary"></i> Gặp trực tiếp</div>
          </div>
        </div>
      </div>
    </header>
  `;

  const searchForm = host.querySelector<HTMLFormElement>('#headerSearchForm');
  const searchInput = host.querySelector<HTMLInputElement>('#headerSearchInput');
  searchForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = searchInput?.value.trim() || '';
    navigate(q ? `/explore?search=${encodeURIComponent(q)}` : '/explore');
  });

  host.querySelector<HTMLButtonElement>('#btn-logout')?.addEventListener('click', async () => {
    await authApi.logout();
    store.setUser(null);
    showToast('Đã đăng xuất tài khoản.', 'success');
    navigate('/');
  });
}
