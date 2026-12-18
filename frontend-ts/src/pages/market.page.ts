import { listingApi } from '../api/listing.api';
import { messageApi } from '../api/message.api';
import { navigate } from '../app/router';
import { store } from '../app/store';
import { showToast } from '../components/Toast';
import type { Listing } from '../types/listing';
import { escapeHtml, sanitizeUrl } from '../utils/dom';
import { bindFavoriteHeartButtons, loadFavoriteIdSet } from '../utils/favorites';
import { formatCurrencyVnd, getConditionGradeLabel } from '../utils/format';

export async function marketPage(container: HTMLElement): Promise<void> {
  const user = store.getState().user;
  const userAvatar = sanitizeUrl(user?.avatar_url, '/images/avatar1.jpg');

  container.innerHTML = `
    <main class="market-page-container">
      <div class="market-layout-3col">
        <!-- LEFT SIDEBAR -->
        <aside class="market-sidebar-left">
          <div class="market-widget-card">
            <div class="market-user-badge-header">
              <img src="${escapeHtml(userAvatar)}" alt="Avatar" class="market-user-avatar" />
              <div style="min-width:0;">
                <strong style="font-size: 1rem; color: var(--text-title); display: block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                  ${escapeHtml(user ? user.full_name : 'Khách tham quan')}
                </strong>
                <span style="font-size: 0.78rem; color: var(--primary); font-weight: 700;">
                  <i class="fa-solid fa-circle-check"></i> ${user ? escapeHtml(user.badge) : 'Cộng đồng ReMarket'}
                </span>
              </div>
            </div>

            ${
              user
                ? `
                  <div class="market-user-stats-row">
                    <div>
                      <div class="market-user-stat-val">${escapeHtml(user.trust_score.toFixed(1))}★</div>
                      <div class="market-user-stat-lbl">Điểm uy tín</div>
                    </div>
                    <div>
                      <div class="market-user-stat-val">${escapeHtml(user.completed_exchanges)}</div>
                      <div class="market-user-stat-lbl">Lượt hoàn tất</div>
                    </div>
                  </div>
                  <a href="/me/listings" data-link class="btn btn-outline" style="width: 100%; justify-content: center; font-size: 0.86rem; height: 38px;">
                    <i class="fa-solid fa-list-check"></i> Quản lý tin của tôi
                  </a>
                `
                : `
                  <p style="font-size:0.84rem; color:var(--text-muted); margin-bottom:12px;">
                    Đăng nhập để gửi đề nghị trao đổi, nhắn tin và hẹn gặp trực tiếp.
                  </p>
                  <a href="/auth" data-link class="btn btn-outline" style="width: 100%; justify-content: center; font-size: 0.86rem; height: 38px;">
                    <i class="fa-regular fa-user"></i> Đăng nhập ngay
                  </a>
                `
            }
          </div>

          <div class="market-widget-card">
            <h3 class="market-widget-title">
              <i class="fa-solid fa-layer-group text-primary"></i> Khám phá nhanh
            </h3>
            <div class="market-cat-list">
              <a href="/explore?category=do-dien-tu" data-link class="market-cat-item">
                <span class="market-cat-item-left"><i class="fa-solid fa-laptop text-primary"></i> Đồ Điện Tử &amp; Số</span>
              </a>
              <a href="/explore?category=thoi-trang" data-link class="market-cat-item">
                <span class="market-cat-item-left"><i class="fa-solid fa-shirt text-coral"></i> Thời Trang &amp; Giày</span>
              </a>
              <a href="/explore?category=sach-truyen" data-link class="market-cat-item">
                <span class="market-cat-item-left"><i class="fa-solid fa-book-bookmark" style="color: #047857;"></i> Sách &amp; Tri Thức</span>
              </a>
              <a href="/explore?category=noi-that" data-link class="market-cat-item">
                <span class="market-cat-item-left"><i class="fa-solid fa-blender" style="color: #b45309;"></i> Gia Dụng &amp; Nội Thất</span>
              </a>
              <a href="/explore?trade_type=trade" data-link class="market-cat-item">
                <span class="market-cat-item-left"><i class="fa-solid fa-arrows-rotate" style="color: #0284c7;"></i> Cần Đổi Đồ Khác</span>
              </a>
              <a href="/explore?trade_type=give" data-link class="market-cat-item">
                <span class="market-cat-item-left"><i class="fa-solid fa-gift" style="color: #9333ea;"></i> Tặng Miễn Phí 0đ</span>
              </a>
            </div>
          </div>

          <div class="market-widget-card" style="background: var(--bg-subtle);">
            <h3 class="market-widget-title" style="border-bottom: none; margin-bottom: 10px; padding-bottom: 0;">
              <i class="fa-solid fa-shield-halved text-primary"></i> Cam kết cộng đồng
            </h3>
            <div class="safety-rules-list">
              <div class="safety-rule-item">
                <i class="fa-solid fa-circle-check"></i>
                <span>Gặp mặt trực tiếp tại điểm công cộng để kiểm tra đồ tận tay.</span>
              </div>
              <div class="safety-rule-item">
                <i class="fa-solid fa-circle-check"></i>
                <span>Chỉ đăng đồ đã qua sử dụng nhưng vẫn còn mới / dùng tốt.</span>
              </div>
              <div class="safety-rule-item">
                <i class="fa-solid fa-circle-check"></i>
                <span>100% không giữ tiền hộ, không thu phí trung gian.</span>
              </div>
            </div>
          </div>
        </aside>

        <!-- CENTER SOCIAL FEED -->
        <section class="market-center-feed">
          <div class="section-head" style="align-items: center; margin-bottom: 0;">
            <div class="section-title-wrap">
              <span class="section-subtitle">Cộng đồng tái sử dụng 24/7</span>
              <h1 class="section-title" style="font-size: 1.55rem;">
                <i class="fa-solid fa-users text-primary"></i> Bảng Tin Tặng, Đổi &amp; Bán Lại
              </h1>
            </div>
            <span id="marketFeedCountPill" class="market-feed-count-pill">Đang tải...</span>
          </div>

          <div class="filter-tabs-bar" id="marketFeedTabs" style="margin-bottom: 4px;">
            <button type="button" class="tab-pill active" data-market-filter="all">Tất cả bài đăng</button>
            <button type="button" class="tab-pill" data-market-filter="give">🎁 Cho tặng 0đ</button>
            <button type="button" class="tab-pill" data-market-filter="trade">🔄 Đang cần đổi</button>
            <button type="button" class="tab-pill" data-market-filter="sell">🟢 Bán lại còn mới</button>
          </div>

          <div class="market-feed-container" id="marketFeedList">
            <div class="empty-state-box">Đang tải bảng tin cộng đồng...</div>
          </div>
        </section>

        <!-- RIGHT SIDEBAR -->
        <aside class="market-sidebar-right">
          <div class="market-widget-card" style="background: linear-gradient(135deg, #e8f7ee 0%, #d4f0df 100%); border-color: #b5e4c7;">
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
              <div style="width: 38px; height: 38px; border-radius: 50%; background: var(--primary); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; flex-shrink:0;">
                <i class="fa-solid fa-seedling"></i>
              </div>
              <div>
                <strong style="font-size: 0.92rem; color: var(--primary-dark); display: block;">Tái sử dụng hôm nay</strong>
                <span style="font-size: 0.78rem; color: var(--text-body);">Kết nối trực tiếp gần bạn</span>
              </div>
            </div>
            <div style="font-size: 0.84rem; color: var(--text-body); line-height: 1.5; margin-bottom: 12px;">
              Mỗi món đồ còn mới được trao tay giúp tiết kiệm chi phí và cắt giảm đáng kể rác thải ra môi trường.
            </div>
            <a href="/exchanges" data-link class="btn btn-outline" style="width:100%; justify-content:center; background:#fff; font-size:0.84rem;">
              <i class="fa-solid fa-calendar-check"></i> Quản lý lịch hẹn
            </a>
          </div>

          <div class="market-widget-card">
            <h3 class="market-widget-title">
              <i class="fa-solid fa-fire text-coral"></i> Chủ đề đang tìm nhiều
            </h3>
            <div class="trending-tags-wrap">
              <a href="/explore?search=laptop" data-link class="trending-tag-pill"><span>#LaptopConMoi</span></a>
              <a href="/explore?search=sach" data-link class="trending-tag-pill"><span>#SachGiaoTrinh</span></a>
              <a href="/explore?trade_type=give" data-link class="trending-tag-pill"><span>#GocChoTang0d</span></a>
              <a href="/explore?trade_type=trade" data-link class="trending-tag-pill"><span>#DoiDoNgangGia</span></a>
            </div>
          </div>

          <div class="market-widget-card">
            <h3 class="market-widget-title">
              <i class="fa-solid fa-award text-primary"></i> Lưu ý hẹn gặp
            </h3>
            <p style="font-size: 0.82rem; color: var(--text-muted); line-height: 1.55;">
              Luôn chọn quán cà phê, sảnh chung cư hoặc địa điểm đông người vào ban ngày. Không chuyển tiền đặt cọc trước.
            </p>
          </div>
        </aside>
      </div>
    </main>

    <!-- Lightbox phóng to ảnh -->
    <div class="lightbox-backdrop" id="imageLightboxModal">
      <div class="lightbox-container">
        <button type="button" class="lightbox-close-btn" id="btnCloseLightbox" aria-label="Đóng"><i class="fa-solid fa-xmark"></i></button>
        <img src="/images/laptop.jpg" alt="Zoomed Photo" class="lightbox-full-img" id="lightboxImage" />
        <div class="lightbox-caption" id="lightboxCaption"></div>
      </div>
    </div>
  `;

  const feedHost = container.querySelector<HTMLElement>('#marketFeedList');
  const countPill = container.querySelector<HTMLElement>('#marketFeedCountPill');
  const filterBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('#marketFeedTabs .tab-pill'));
  const lightbox = container.querySelector<HTMLElement>('#imageLightboxModal');
  const lightboxImg = container.querySelector<HTMLImageElement>('#lightboxImage');
  const lightboxCap = container.querySelector<HTMLElement>('#lightboxCaption');

  container.querySelector('#btnCloseLightbox')?.addEventListener('click', () => {
    lightbox?.classList.remove('active');
  });
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.classList.remove('active');
  });

  if (!feedHost) return;

  let posts: Listing[] = [];
  let favSet = new Set<string>();
  let activeFilter = 'all';

  function renderFeed(): void {
    if (!feedHost) return;
    const list = posts.filter((p) => (activeFilter === 'all' ? true : p.trade_type === activeFilter));
    if (countPill) countPill.textContent = `${list.length} bài đăng đang mở`;

    if (!list.length) {
      feedHost.innerHTML = `<div class="empty-state-box">Chưa có bài đăng nào trong mục này.</div>`;
      return;
    }

    feedHost.innerHTML = list
      .map((item) => {
        const badgeClass =
          item.trade_type === 'give'
            ? 'badge-giveaway'
            : item.trade_type === 'trade'
              ? 'badge-exchange'
              : 'badge-for-sale';
        const badgeText =
          item.trade_type === 'give'
            ? '🎁 Cho tặng 0đ'
            : item.trade_type === 'trade'
              ? '🔄 Đang cần đổi'
              : '🟢 Bán lại còn mới';

        const priceLine =
          item.trade_type === 'give'
            ? `<span class="post-main-price" style="color:#9333ea;">Miễn phí 0đ</span>`
            : item.trade_type === 'trade'
              ? `<span class="post-main-price" style="color:#0284c7;">${escapeHtml(item.trade_wish ? `Đổi: ${item.trade_wish}` : 'Đổi ngang đồ còn mới')}</span>`
              : `<span class="post-main-price">${escapeHtml(item.reference_price > 0 ? formatCurrencyVnd(item.reference_price) : 'Thỏa thuận khi gặp')}</span>`;

        const imgUrl = sanitizeUrl(item.image, '/images/iphone.jpg');
        const avatarUrl = sanitizeUrl(item.seller_avatar, '/images/avatar1.jpg');
        const isFav = favSet.has(item.id);

        return `
          <article class="social-post-card" data-trade-type="${escapeHtml(item.trade_type)}">
            <div class="post-header">
              <div class="post-author-group">
                <img src="${escapeHtml(avatarUrl)}" alt="${escapeHtml(item.seller_name)}" class="post-avatar" />
                <div class="post-author-meta">
                  <a href="/users/${encodeURIComponent(item.seller_id)}" data-link class="post-author-name">
                    ${escapeHtml(item.seller_name)} <i class="fa-solid fa-circle-check" title="Xem điểm uy tín"></i>
                  </a>
                  <span class="post-subtext">
                    <span>${escapeHtml(item.created_at || 'Mới đăng')}</span> • <span>${escapeHtml(item.area || item.location)}</span> • <span>${escapeHtml(getConditionGradeLabel(item.condition_grade))}</span>
                  </span>
                </div>
              </div>
              <span class="post-type-badge ${badgeClass}">${badgeText}</span>
            </div>

            <div class="post-body">
              <a href="/listings/${encodeURIComponent(item.id)}" data-link class="post-title-link">${escapeHtml(item.title)}</a>
              <div class="post-price-highlight">${priceLine}</div>
              <p class="post-description-text">${escapeHtml(item.description || 'Đồ đã dùng còn mới, ưu tiên gặp trực tiếp để kiểm tra tận tay.')}</p>
            </div>

            <div class="post-media-frame" data-zoom-img="${escapeHtml(imgUrl)}" data-zoom-cap="${escapeHtml(item.title)}">
              <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(item.title)}" class="post-media-img" loading="lazy" />
              <div class="image-zoom-cue"><i class="fa-solid fa-magnifying-glass-plus"></i> Nhấn để phóng to</div>
            </div>

            <div class="post-stats-row">
              <div class="post-reactions-pill">
                <i class="fa-solid fa-heart"></i>
                <span><strong class="like-num">${escapeHtml(item.likes)}</strong> lượt yêu thích</span>
              </div>
              <div>
                <span><i class="fa-solid fa-leaf text-primary"></i> Giảm ~<strong>${escapeHtml(item.co2_saved)} kg</strong> CO₂</span>
              </div>
            </div>

            <div class="post-action-bar">
              <button type="button" class="btn-social-action btn-like ${isFav ? 'active' : ''}" data-fav-toggle="${escapeHtml(item.id)}">
                <i class="${isFav ? 'fa-solid' : 'fa-regular'} fa-heart"></i> <span>Yêu thích</span>
              </button>
              <a href="/listings/${encodeURIComponent(item.id)}" data-link class="btn-social-action">
                <i class="fa-solid fa-handshake"></i> <span>Đề nghị trao đổi</span>
              </a>
              <button type="button" class="btn btn-direct-chat" data-chat-post="${escapeHtml(item.id)}">
                <i class="fa-regular fa-comment-dots"></i> <span>Nhắn tin</span>
              </button>
            </div>
          </article>
        `;
      })
      .join('');

    bindFavoriteHeartButtons(feedHost);

    feedHost.querySelectorAll<HTMLElement>('[data-zoom-img]').forEach((frame) => {
      frame.addEventListener('click', () => {
        if (!lightbox || !lightboxImg || !lightboxCap) return;
        lightboxImg.src = frame.getAttribute('data-zoom-img') || '';
        lightboxCap.textContent = frame.getAttribute('data-zoom-cap') || '';
        lightbox.classList.add('active');
      });
    });

    feedHost.querySelectorAll<HTMLButtonElement>('button[data-chat-post]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!store.getState().user) {
          showToast('Vui lòng đăng nhập để nhắn tin hẹn gặp.', 'warning');
          navigate('/auth');
          return;
        }
        const postId = btn.getAttribute('data-chat-post');
        if (!postId) return;
        try {
          await messageApi.getOrCreate(postId);
          navigate('/messages');
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Không mở được hội thoại.', 'error');
        }
      });
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.getAttribute('data-market-filter') || 'all';
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      renderFeed();
    });
  });

  try {
    const [postsRes, fSet] = await Promise.all([listingApi.list({ limit: 30 }), loadFavoriteIdSet()]);
    posts = postsRes.data || [];
    favSet = fSet;
    renderFeed();
  } catch (err) {
    feedHost.innerHTML = `<div class="empty-state-box">${escapeHtml(err instanceof Error ? err.message : 'Lỗi tải bảng tin.')}</div>`;
  }
}
