import { listingApi } from '../api/listing.api';
import { renderListingCard } from '../components/ListingCard';
import type { Listing } from '../types/listing';
import { escapeHtml } from '../utils/dom';
import { bindFavoriteHeartButtons, loadFavoriteIdSet } from '../utils/favorites';

const CATEGORY_CARDS = [
  { slug: 'do-dien-tu', icon: 'fa-laptop', bg: '#ecfdf5', color: '#059669', title: 'Laptop & Máy tính', count: 'Còn mới 85–99%' },
  { slug: 'do-dien-tu', icon: 'fa-mobile-screen-button', bg: '#eff6ff', color: '#2563eb', title: 'Điện thoại & Tablet', count: 'Kiểm tra trực tiếp' },
  { slug: 'thoi-trang', icon: 'fa-shirt', bg: '#fdf2f8', color: '#db2777', title: 'Thời trang & Phụ kiện', count: 'Ít dùng / còn tag' },
  { slug: 'noi-that', icon: 'fa-kitchen-set', bg: '#fffbeb', color: '#d97706', title: 'Đồ gia dụng & Bếp', count: 'Hoạt động tốt' },
  { slug: 'sach-truyen', icon: 'fa-book-bookmark', bg: '#fef2f2', color: '#dc2626', title: 'Sách & Tri thức', count: 'Chia sẻ & đổi sách' },
  { slug: 'do-dien-tu', icon: 'fa-camera', bg: '#f1f5f9', color: '#475569', title: 'Máy ảnh & Ống kính', count: 'Test tại điểm hẹn' },
  { slug: 'me-va-be', icon: 'fa-baby-carriage', bg: '#fdf4ff', color: '#c026d3', title: 'Mẹ & Bé', count: 'Sạch đẹp, an toàn' },
  { slug: 'the-thao', icon: 'fa-bicycle', bg: '#f0fdfa', color: '#0d9488', title: 'Thể thao & Dã ngoại', count: 'Gọn nhẹ, bền bỉ' },
  { slug: 'me-va-be', icon: 'fa-gamepad', bg: '#fff7ed', color: '#ea580c', title: 'Đồ chơi & Sưu tầm', count: 'Còn đầy đủ chi tiết' },
  { slug: 'noi-that', icon: 'fa-couch', bg: '#faf5ff', color: '#9333ea', title: 'Bàn ghế & Nội thất', count: 'Gặp xem trực tiếp' },
  { slug: 'do-dien-tu', icon: 'fa-headphones', bg: '#f5f3ff', color: '#7c3aed', title: 'Âm thanh & Phụ kiện', count: 'Thử âm tại chỗ' },
  { type: 'give', icon: 'fa-gift', bg: '#dcfce7', color: '#16a34a', title: 'Góc Cho Tặng 0đ', count: 'Miễn phí 100%', highlight: true }
];

export async function homePage(container: HTMLElement): Promise<void> {
  container.innerHTML = `
    <!-- ==================== HERO SECTION ==================== -->
    <section class="hero-section">
      <div class="container">
        <div class="hero-card">
          <img src="/images/hero-bg.jpg" alt="ReMarket Hero Background" class="hero-bg-img" />
          <div class="hero-overlay"></div>

          <div class="hero-content">
            <div class="hero-pill-tag">
              <i class="fa-solid fa-sparkles"></i> Trung gian Tặng, Đổi &amp; Bán lại đồ cũ còn mới
            </div>

            <h1 class="hero-headline">
              Đồ cũ còn mới không bỏ phí<br />
              mà là <span class="hero-highlight">cơ hội mới!</span>
            </h1>

            <p class="hero-description">
              ReMarket là cầu nối giúp người dùng trực tiếp tặng 0đ, đổi đồ hoặc bán lại những món đã dùng nhưng còn mới — gặp mặt kiểm tra tận tay, không ví trung gian, không thu phí.
            </p>

            <div class="hero-quick-cats">
              <a href="/explore" data-link class="quick-cat-link">
                <i class="fa-solid fa-border-all"></i> Tất cả
              </a>
              <a href="/explore?category=do-dien-tu" data-link class="quick-cat-link">
                <i class="fa-solid fa-laptop"></i> Điện tử
              </a>
              <a href="/explore?category=thoi-trang" data-link class="quick-cat-link">
                <i class="fa-solid fa-shirt"></i> Thời trang
              </a>
              <a href="/explore?category=noi-that" data-link class="quick-cat-link">
                <i class="fa-solid fa-blender"></i> Gia dụng
              </a>
              <a href="/explore?category=sach-truyen" data-link class="quick-cat-link">
                <i class="fa-solid fa-book-open"></i> Sách
              </a>
              <a href="/explore?trade_type=give" data-link class="quick-cat-link">
                <i class="fa-solid fa-gift"></i> Tặng 0đ
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== FEATURED CATEGORIES ==================== -->
    <section class="categories-section" id="categories">
      <div class="container">
        <div class="section-head">
          <div class="section-title-wrap">
            <span class="section-subtitle">Khám phá theo nhóm</span>
            <h2 class="section-title">
              <i class="fa-solid fa-grip text-primary"></i> Danh mục nổi bật
            </h2>
          </div>
          <a href="/market" data-link class="link-view-all">
            Xem chợ cộng đồng <i class="fa-solid fa-arrow-right-long"></i>
          </a>
        </div>

        <div class="category-grid-12">
          ${CATEGORY_CARDS.map((c) => {
            const href = c.type ? `/explore?trade_type=${c.type}` : `/explore?category=${encodeURIComponent(c.slug || 'all')}`;
            return `
              <a href="${href}" data-link class="cat-item-modern" ${c.highlight ? 'style="border-color:#86efac; background:#f0fdf4;"' : ''}>
                <div class="cat-icon-circle" style="background: ${c.bg}; color: ${c.color};">
                  <i class="fa-solid ${c.icon}"></i>
                </div>
                <div class="cat-item-title" ${c.highlight ? 'style="color:#15803d;"' : ''}>${escapeHtml(c.title)}</div>
                <span class="cat-item-count" ${c.highlight ? 'style="color:#16a34a; font-weight:700;"' : ''}>${escapeHtml(c.count)}</span>
              </a>
            `;
          }).join('')}
        </div>
      </div>
    </section>

    <!-- ==================== LATEST PRODUCTS ==================== -->
    <section class="products-section" id="latest-products">
      <div class="container">
        <div class="section-head">
          <div class="section-title-wrap">
            <span class="section-subtitle">Cập nhật liên tục</span>
            <h2 class="section-title">
              <i class="fa-solid fa-bolt text-primary"></i> Đồ còn mới vừa đăng
            </h2>
          </div>
          <a href="/explore" data-link class="link-view-all">
            Xem tất cả sản phẩm <i class="fa-solid fa-arrow-right-long"></i>
          </a>
        </div>

        <div class="filter-tabs-bar" id="productFilterTabs">
          <button type="button" class="tab-pill active" data-filter="all">Tất cả món đồ</button>
          <button type="button" class="tab-pill" data-filter="give">🎁 Tặng 0đ</button>
          <button type="button" class="tab-pill" data-filter="trade">🔄 Đổi đồ</button>
          <button type="button" class="tab-pill" data-filter="sell">🟢 Bán lại đồ còn mới</button>
        </div>

        <div class="product-grid" id="mainProductGrid">
          <div class="empty-state-box" style="grid-column:1/-1;">Đang tải danh sách đồ còn mới...</div>
        </div>
      </div>
    </section>

    <!-- ==================== INTERACTIVE ECO-CALCULATOR ==================== -->
    <section class="container">
      <div class="eco-calc-card">
        <div class="eco-slider-wrap">
          <div class="hero-pill-tag" style="width: fit-content; background: var(--bg-surface); color: var(--primary);">
            <i class="fa-solid fa-calculator"></i> Máy Tính Tiết Kiệm &amp; Sống Xanh
          </div>
          <h2 style="font-size: 1.6rem; font-weight: 800; color: var(--text-title); line-height: 1.3;">
            Bạn tạo ra bao nhiêu tác động tích cực?
          </h2>
          <p class="text-muted" style="font-size: 0.9rem;">
            Kéo thanh trượt để ước tính số tiền tiết kiệm và lượng khí thải CO₂ giảm thiểu khi bạn tái sử dụng đồ còn mới trên ReMarket:
          </p>
          <div style="margin-top: 8px;">
            <div style="display: flex; justify-content: space-between; font-weight: 700; margin-bottom: 6px;">
              <span>Số món đồ tái sử dụng:</span>
              <span class="text-primary" style="font-size: 1.1rem;"><span id="ecoSliderCount">5</span> món</span>
            </div>
            <input type="range" class="eco-slider" id="ecoItemsSlider" min="1" max="20" value="5" />
            <div class="eco-slider-labels">
              <span>1 món</span>
              <span>10 món</span>
              <span>20 món</span>
            </div>
          </div>
        </div>

        <div class="eco-results-grid">
          <div class="eco-result-box">
            <div class="eco-result-val" id="ecoMoneySaved">2.250.000đ</div>
            <div class="eco-result-label"><i class="fa-solid fa-coins text-primary"></i> Tiết kiệm chi phí</div>
          </div>
          <div class="eco-result-box">
            <div class="eco-result-val" id="ecoCo2Saved">42.5 kg</div>
            <div class="eco-result-label"><i class="fa-solid fa-cloud-arrow-down" style="color: #0984e3;"></i> Giảm phát thải CO₂</div>
          </div>
          <div class="eco-result-box" style="grid-column: span 2; display: flex; align-items: center; justify-content: center; gap: 12px; background: #e8f7ee; border-color: #c3e6d2;">
            <i class="fa-solid fa-tree text-primary" style="font-size: 1.8rem;"></i>
            <div style="text-align: left;">
              <strong style="color: var(--primary); display: block;" id="ecoTreesSaved">3 cây xanh</strong>
              <span style="font-size: 0.8rem; color: var(--text-body);">Tương đương công suất hấp thụ của <span id="ecoTreesInline">3</span> cây xanh trong 1 năm!</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== CALL TO ACTION VALUE BANNER ==================== -->
    <section class="cta-banner-section">
      <div class="container">
        <div class="cta-banner-card">
          <div class="cta-left">
            <span class="hero-pill-tag" style="background: rgba(255,255,255,0.2); width: fit-content;">
              <i class="fa-solid fa-recycle"></i> Tiêu dùng xanh &amp; bền vững
            </span>
            <h2 class="cta-title">Trao đổi đồ cũ<br />Nhận giá trị mới</h2>
            <p class="cta-subtitle">
              Cùng ReMarket, mỗi món đồ còn mới bạn không dùng nữa đều có thể đến đúng tay người cần thông qua gặp mặt trực tiếp minh bạch!
            </p>
            <div>
              <a href="/listings/new" data-link class="btn btn-white">
                <span>Đăng tặng, đổi hoặc bán lại ngay</span>
                <i class="fa-solid fa-arrow-right"></i>
              </a>
            </div>
          </div>

          <div class="cta-pillars-grid">
            <div class="pillar-card">
              <div class="pillar-icon"><i class="fa-solid fa-shield-halved"></i></div>
              <div class="pillar-title">Gặp mặt trực tiếp</div>
              <div class="pillar-desc">Kiểm tra tận tay tại điểm hẹn công cộng, không chuyển cọc trước.</div>
            </div>
            <div class="pillar-card">
              <div class="pillar-icon"><i class="fa-solid fa-users"></i></div>
              <div class="pillar-title">Kết nối cộng đồng</div>
              <div class="pillar-desc">Hệ thống đánh giá uy tín &amp; tỷ lệ đúng hẹn sau mỗi buổi gặp.</div>
            </div>
            <div class="pillar-card">
              <div class="pillar-icon"><i class="fa-solid fa-leaf"></i></div>
              <div class="pillar-title">Tái sử dụng đồ mới</div>
              <div class="pillar-desc">Kéo dài vòng đời đồ dùng 80–99%, giảm rác thải môi trường.</div>
            </div>
            <div class="pillar-card">
              <div class="pillar-icon"><i class="fa-solid fa-piggy-bank"></i></div>
              <div class="pillar-title">Không phí trung gian</div>
              <div class="pillar-desc">Không ví giữ tiền, không phí đăng bài, hai bên tự thỏa thuận.</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== IMPACT STATISTICS ==================== -->
    <section class="impact-section">
      <div class="container">
        <div class="impact-card">
          <div class="impact-item">
            <div class="impact-icon"><i class="fa-solid fa-box-archive"></i></div>
            <div class="impact-number">52,800+</div>
            <div class="impact-label">Món đồ tái sử dụng thành công</div>
          </div>
          <div class="impact-item">
            <div class="impact-icon"><i class="fa-solid fa-tree"></i></div>
            <div class="impact-number">145 Tấn</div>
            <div class="impact-label">Rác thải giảm thiểu ra môi trường</div>
          </div>
          <div class="impact-item">
            <div class="impact-icon"><i class="fa-solid fa-handshake"></i></div>
            <div class="impact-number">100%</div>
            <div class="impact-label">Gặp trực tiếp tự kiểm tra &amp; thỏa thuận</div>
          </div>
          <div class="impact-item">
            <div class="impact-icon"><i class="fa-solid fa-face-smile"></i></div>
            <div class="impact-number">32,000+</div>
            <div class="impact-label">Thành viên cộng đồng văn minh</div>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== GREEN LIVING & SAFETY GUIDE ==================== -->
    <section class="seo-guide-section">
      <div class="container">
        <div class="section-head" style="align-items: center;">
          <div class="section-title-wrap">
            <span class="section-subtitle">Kinh nghiệm &amp; Hướng dẫn</span>
            <h2 class="section-title">
              <i class="fa-solid fa-shield-halved text-primary"></i> Cẩm Nang Trao Đổi &amp; Gặp Trực Tiếp An Toàn
            </h2>
          </div>
          <a href="/market" data-link class="link-view-all">Vào chợ cộng đồng <i class="fa-solid fa-arrow-right"></i></a>
        </div>

        <div class="guide-card-grid">
          <div class="guide-card">
            <div class="guide-card-icon"><i class="fa-solid fa-user-check"></i></div>
            <div>
              <h3 class="guide-card-title">1. Xem điểm uy tín đối tác</h3>
              <p class="guide-card-desc">Kiểm tra đánh giá từ các buổi gặp trước và số lượt hoàn tất trên hồ sơ công khai trước khi chốt lịch.</p>
            </div>
          </div>
          <div class="guide-card">
            <div class="guide-card-icon"><i class="fa-solid fa-location-dot"></i></div>
            <div>
              <h3 class="guide-card-title">2. Hẹn điểm công cộng &amp; Kiểm tra đồ</h3>
              <p class="guide-card-desc">Chọn quán cà phê, sảnh chung cư hoặc nhà văn hóa vào ban ngày để kiểm tra kỹ độ mới và công năng.</p>
            </div>
          </div>
          <div class="guide-card">
            <div class="guide-card-icon"><i class="fa-solid fa-handshake"></i></div>
            <div>
              <h3 class="guide-card-title">3. Xác nhận 2 chiều &amp; Đánh giá</h3>
              <p class="guide-card-desc">Không chuyển cọc trước qua mạng. Sau khi bàn giao trực tiếp, hai bên xác nhận hoàn tất và đánh giá uy tín.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  // Interactive Eco Calculator
  const slider = container.querySelector<HTMLInputElement>('#ecoItemsSlider');
  const countEl = container.querySelector<HTMLElement>('#ecoSliderCount');
  const moneyEl = container.querySelector<HTMLElement>('#ecoMoneySaved');
  const co2El = container.querySelector<HTMLElement>('#ecoCo2Saved');
  const treesEl = container.querySelector<HTMLElement>('#ecoTreesSaved');
  const treesInline = container.querySelector<HTMLElement>('#ecoTreesInline');

  slider?.addEventListener('input', () => {
    const n = Number(slider.value) || 5;
    if (countEl) countEl.textContent = String(n);
    if (moneyEl) moneyEl.textContent = `${(n * 450000).toLocaleString('vi-VN')}đ`;
    if (co2El) co2El.textContent = `${(n * 8.5).toFixed(1)} kg`;
    const trees = Math.max(1, Math.round(n * 0.6));
    if (treesEl) treesEl.textContent = `${trees} cây xanh`;
    if (treesInline) treesInline.textContent = String(trees);
  });

  // Load live listings & filter tabs
  const grid = container.querySelector<HTMLElement>('#mainProductGrid');
  const tabs = Array.from(container.querySelectorAll<HTMLButtonElement>('#productFilterTabs .tab-pill'));
  if (!grid) return;

  let allPosts: Listing[] = [];
  let favSet = new Set<string>();
  let activeTradeFilter = 'all';

  function renderGrid(): void {
    if (!grid) return;
    const list = allPosts.filter((p) => (activeTradeFilter === 'all' ? true : p.trade_type === activeTradeFilter));
    if (!list.length) {
      grid.innerHTML = `<div class="empty-state-box" style="grid-column:1/-1;">Chưa có món đồ nào trong mục này.</div>`;
      return;
    }
    grid.innerHTML = list.slice(0, 12).map((item) => renderListingCard(item, favSet.has(item.id))).join('');
    bindFavoriteHeartButtons(grid);
  }

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTradeFilter = btn.getAttribute('data-filter') || 'all';
      tabs.forEach((t) => t.classList.toggle('active', t === btn));
      renderGrid();
    });
  });

  try {
    const [postsRes, fSet] = await Promise.all([listingApi.list({ limit: 24 }), loadFavoriteIdSet()]);
    allPosts = postsRes.data || [];
    favSet = fSet;
    renderGrid();
  } catch (err) {
    grid.innerHTML = `<div class="empty-state-box" style="grid-column:1/-1;">${escapeHtml(err instanceof Error ? err.message : 'Chưa kết nối được API máy chủ.')}</div>`;
  }
}
