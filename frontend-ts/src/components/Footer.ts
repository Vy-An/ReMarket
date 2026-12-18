import { showToast } from './Toast';

export function renderFooter(host: HTMLElement): void {
  host.innerHTML = `
    <footer class="footer-main">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a href="/" data-link class="logo">
              <div class="logo-badge"><i class="fa-solid fa-leaf"></i></div>
              <div class="logo-text-group">
                <span class="logo-title">ReMarket</span>
                <span class="logo-tagline">Trao đổi đồ cũ - Lan tỏa giá trị</span>
              </div>
            </a>
            <p class="footer-desc">
              Nền tảng trung gian giúp cộng đồng tặng, đổi và bán lại đồ đã dùng còn mới. Tự do kết nối, hẹn gặp trực tiếp an toàn, không giữ tiền trung gian.
            </p>
            <div class="footer-social-links">
              <a href="/" data-link class="footer-social-btn" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
              <a href="/" data-link class="footer-social-btn" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>
              <a href="/" data-link class="footer-social-btn" aria-label="TikTok"><i class="fa-brands fa-tiktok"></i></a>
              <a href="/" data-link class="footer-social-btn" aria-label="YouTube"><i class="fa-brands fa-youtube"></i></a>
            </div>
          </div>

          <div>
            <h4 class="footer-col-title">Về chúng tôi</h4>
            <ul class="footer-links-list">
              <li class="footer-link-item"><a href="/" data-link>Trang chủ</a></li>
              <li class="footer-link-item"><a href="/market" data-link>Chợ đồ cũ</a></li>
              <li class="footer-link-item"><a href="/explore" data-link>Tất cả sản phẩm</a></li>
              <li class="footer-link-item"><a href="/exchanges" data-link>Trao đổi &amp; Hẹn gặp</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-col-title">Hỗ trợ thành viên</h4>
            <ul class="footer-links-list">
              <li class="footer-link-item"><a href="/listings/new" data-link>Hướng dẫn đăng tin</a></li>
              <li class="footer-link-item"><a href="/me/listings" data-link>Quản lý tin đăng</a></li>
              <li class="footer-link-item"><a href="/me/favorites" data-link>Tin đã yêu thích</a></li>
              <li class="footer-link-item"><a href="/messages" data-link>Tin nhắn trao đổi</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-col-title">Đăng ký nhận tin</h4>
            <p class="footer-desc" style="margin-bottom: 16px;">Nhận thông báo về đồ còn mới giá tốt và mẹo sống xanh.</p>
            <form class="newsletter-form-group" id="footerNewsletterForm">
              <div class="newsletter-input-wrap">
                <input type="email" class="newsletter-input" placeholder="Nhập email..." required />
                <button type="submit" class="newsletter-submit-btn">Đăng ký</button>
              </div>
            </form>
          </div>
        </div>

        <div class="footer-bottom">
          <p>&copy; 2026 ReMarket. Nền tảng trung gian tái sử dụng &amp; gặp trực tiếp.</p>
          <div class="footer-eco-badge">
            <i class="fa-solid fa-seedling"></i> Vì một cộng đồng tiêu dùng xanh &amp; bền vững
          </div>
        </div>
      </div>
    </footer>
  `;

  host.querySelector<HTMLFormElement>('#footerNewsletterForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('Đã ghi nhận email nhận bản tin xanh ReMarket!', 'success');
    (e.currentTarget as HTMLFormElement).reset();
  });
}
