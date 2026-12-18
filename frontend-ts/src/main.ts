import './styles/legacy.css';
import './styles/legacy-addons.css';

import { authApi } from './api/auth.api';
import { getToken } from './api/client';
import { registerRoute, startRouter } from './app/router';
import { store } from './app/store';
import { renderFooter } from './components/Footer';
import { renderNavbar } from './components/Navbar';
import { adminPage } from './pages/admin.page';
import { authPage } from './pages/auth.page';
import { exchangeDetailPage, exchangesPage } from './pages/exchanges.page';
import { explorePage } from './pages/explore.page';
import { favoritesPage } from './pages/favorites.page';
import { homePage } from './pages/home.page';
import { listingDetailPage } from './pages/listing-detail.page';
import { listingFormPage } from './pages/listing-form.page';
import { marketPage } from './pages/market.page';
import { messagesPage } from './pages/messages.page';
import { myListingsPage } from './pages/my-listings.page';
import { accountSettingsPage, publicProfilePage } from './pages/profile.page';

async function bootstrap(): Promise<void> {
  const appRoot = document.getElementById('app');
  if (!appRoot) return;

  // Fallback tự động nếu bất kỳ ảnh nào lỗi tải (không hiện icon ảnh hỏng)
  document.addEventListener(
    'error',
    (event) => {
      const target = event.target;
      if (!(target instanceof HTMLImageElement)) return;
      if (target.dataset.fallbackApplied === '1') return;
      target.dataset.fallbackApplied = '1';
      const isAvatar = target.className.includes('avatar');
      target.src = isAvatar ? '/images/avatar1.jpg' : '/images/laptop.jpg';
    },
    true
  );

  appRoot.innerHTML = `
    <div id="navbar-host"></div>
    <div id="page-outlet"></div>
    <div id="footer-host"></div>
  `;

  const navbarHost = document.getElementById('navbar-host');
  const outlet = document.getElementById('page-outlet');
  const footerHost = document.getElementById('footer-host');
  if (!navbarHost || !outlet || !footerHost) return;

  function syncChrome(): void {
    const isAdminRoute = window.location.pathname.startsWith('/admin');
    navbarHost!.classList.toggle('hidden', isAdminRoute);
    footerHost!.classList.toggle('hidden', isAdminRoute);
    if (!isAdminRoute) {
      renderNavbar(navbarHost!);
    }
  }

  renderFooter(footerHost);
  syncChrome();
  store.subscribe(syncChrome);

  // Bọc handler để cập nhật active nav-item & ẩn/hiện header khi chuyển route
  const wrap = (handler: (el: HTMLElement, p: Record<string, string>) => void | Promise<void>) => {
    return async (el: HTMLElement, p: Record<string, string>) => {
      syncChrome();
      await handler(el, p);
    };
  };

  registerRoute('/', wrap(homePage));
  registerRoute('/explore', wrap(explorePage));
  registerRoute('/market', wrap(marketPage));
  registerRoute('/auth', wrap(authPage));
  registerRoute('/listings/new', wrap(listingFormPage));
  registerRoute('/listings/:id/edit', wrap(listingFormPage));
  registerRoute('/listings/:id', wrap(listingDetailPage));
  registerRoute('/me/listings', wrap(myListingsPage));
  registerRoute('/me/favorites', wrap(favoritesPage));
  registerRoute('/exchanges/:id', wrap(exchangeDetailPage));
  registerRoute('/exchanges', wrap(exchangesPage));
  registerRoute('/messages', wrap(messagesPage));
  registerRoute('/users/:id', wrap(publicProfilePage));
  registerRoute('/me/settings', wrap(accountSettingsPage));
  registerRoute('/admin', wrap(adminPage));

  if (getToken()) {
    try {
      const me = await authApi.me();
      store.setUser(me.authenticated && me.data ? me.data : null);
    } catch {
      store.setUser(null);
    }
  } else {
    store.setUser(null);
  }

  startRouter(outlet);
}

void bootstrap();
