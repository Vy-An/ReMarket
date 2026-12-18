import { authApi } from '../api/auth.api';
import { navigate } from '../app/router';
import { store } from '../app/store';
import { showToast } from '../components/Toast';

export function authPage(container: HTMLElement): void {
  const urlTab = new URLSearchParams(window.location.search).get('tab');
  let mode: 'login' | 'register' = urlTab === 'register' ? 'register' : 'login';

  function render(): void {
    container.innerHTML = `
      <main class="container" style="padding: 28px 16px 60px;">
        <div class="modern-auth-split">
          <div class="auth-left-ambient">
            <div>
              <span class="auth-step-pill">XÁC THỰC TÀI KHOẢN REMARKET</span>
              <h2 style="font-size: 1.75rem; font-weight: 800; line-height: 1.25; color: var(--text-title); margin: 12px 0 16px;">
                Trao đổi thông minh,<br /><span style="color: var(--primary);">gặp trực tiếp an toàn</span>
              </h2>
              <p style="font-size: 0.88rem; color: #52796f; line-height: 1.6; margin-bottom: 24px;">
                Tham gia mạng lưới thành viên tặng, đổi và bán lại đồ đã qua sử dụng còn mới, kết nối trực tiếp không thu phí trung gian.
              </p>

              <div style="display: flex; flex-direction: column; gap: 14px;">
                <div style="display: flex; align-items: center; gap: 12px;">
                  <div style="width: 32px; height: 32px; border-radius: 50%; background: #dcfce7; color: #047857; display: flex; align-items: center; justify-content: center; font-size: 0.9rem;">
                    <i class="fa-solid fa-shield-check"></i>
                  </div>
                  <span style="font-size: 0.86rem; font-weight: 700; color: var(--text-title);">Không giữ tiền trung gian, tự kiểm tra khi gặp</span>
                </div>
                <div style="display: flex; align-items: center; gap: 12px;">
                  <div style="width: 32px; height: 32px; border-radius: 50%; background: #e8f8ef; color: #008844; display: flex; align-items: center; justify-content: center; font-size: 0.9rem;">
                    <i class="fa-solid fa-calendar-check"></i>
                  </div>
                  <span style="font-size: 0.86rem; font-weight: 700; color: var(--text-title);">Hẹn lịch tại điểm công cộng &amp; đánh giá uy tín</span>
                </div>
                <div style="display: flex; align-items: center; gap: 12px;">
                  <div style="width: 32px; height: 32px; border-radius: 50%; background: #e8f8ef; color: #008844; display: flex; align-items: center; justify-content: center; font-size: 0.9rem;">
                    <i class="fa-solid fa-comments"></i>
                  </div>
                  <span style="font-size: 0.86rem; font-weight: 700; color: var(--text-title);">Nhắn tin bảo vệ SĐT &amp; địa chỉ nhà riêng</span>
                </div>
              </div>
            </div>

            <div style="border-top: 1px solid #d1e7dd; padding-top: 16px; display: flex; align-items: center; gap: 10px;">
              <i class="fa-solid fa-earth-americas" style="color: #008844; font-size: 1.2rem;"></i>
              <span style="font-size: 0.78rem; color: #52796f;">Tái sử dụng đồ còn mới để giảm rác thải ra môi trường</span>
            </div>
          </div>

          <div style="padding: 40px 36px; display: flex; flex-direction: column; justify-content: center;">
            <div class="auth-nav-tabs" style="margin-bottom: 24px;">
              <button type="button" class="auth-tab-btn ${mode === 'login' ? 'active' : ''}" id="tabAuthLogin" style="border:none;">Đăng nhập</button>
              <button type="button" class="auth-tab-btn ${mode === 'register' ? 'active' : ''}" id="tabAuthRegister" style="border:none;">Đăng ký mới</button>
            </div>

            ${
              mode === 'login'
                ? `
                  <form id="authLoginForm">
                    <div class="form-group">
                      <label class="form-label" for="loginEmail">Email hoặc Tên đăng nhập</label>
                      <div style="position: relative;">
                        <i class="fa-regular fa-envelope" style="position: absolute; left: 16px; top: 50%; transform: translateY(-50%); color: #84a993;"></i>
                        <input type="text" class="form-input" id="loginEmail" name="email" placeholder="user@remarket.vn hoặc admin@remarket.vn" style="padding-left: 44px; border-radius: 12px; border-color: #d1e7dd;" required />
                      </div>
                    </div>

                    <div class="form-group">
                      <label class="form-label" for="loginPassword">Mật khẩu</label>
                      <div style="position: relative;">
                        <i class="fa-solid fa-lock" style="position: absolute; left: 16px; top: 50%; transform: translateY(-50%); color: #84a993;"></i>
                        <input type="password" class="form-input" id="loginPassword" name="password" placeholder="Nhập mật khẩu..." style="padding-left: 44px; padding-right: 44px; border-radius: 12px; border-color: #d1e7dd;" required />
                        <button type="button" id="btnTogglePwd" aria-label="Xem mật khẩu" style="position: absolute; right: 14px; top: 50%; transform: translateY(-50%); background: none; border: none; color: var(--text-muted); cursor: pointer;">
                          <i class="fa-regular fa-eye"></i>
                        </button>
                      </div>
                    </div>

                    <button type="submit" class="btn btn-primary" style="width: 100%; height: 46px; font-size: 0.96rem; font-weight: 800; border-radius: 12px; justify-content: center;">
                      <i class="fa-solid fa-arrow-right-to-bracket"></i> Đăng nhập vào ReMarket
                    </button>

                    <div style="margin-top: 20px; padding-top: 16px; border-top: 1.5px dashed #d1e7dd;">
                      <div style="font-size: 0.8rem; font-weight: 800; color: var(--text-title); text-transform: uppercase; margin-bottom: 10px;">
                        <i class="fa-solid fa-users-gear text-primary"></i> Tài khoản mẫu để test nhanh:
                      </div>
                      <div style="display: flex; flex-direction: column; gap: 8px;">
                        <div style="display: flex; align-items: center; justify-content: space-between; background: #f6faf7; border: 1px solid #d1e7dd; border-radius: 10px; padding: 8px 12px;">
                          <div style="font-size: 0.8rem;">
                            <strong>Nguyễn Văn A (User)</strong><br />
                            <code>user@remarket.vn</code> / <code>user123</code>
                          </div>
                          <button type="button" class="btn btn-primary" data-quick-fill="user@remarket.vn|user123" style="padding: 4px 10px; font-size: 0.76rem; height: 30px;">Điền</button>
                        </div>
                        <div style="display: flex; align-items: center; justify-content: space-between; background: #fff5f5; border: 1px solid #fed7d7; border-radius: 10px; padding: 8px 12px;">
                          <div style="font-size: 0.8rem;">
                            <strong>Quản Trị Viên (Admin)</strong><br />
                            <code>admin@remarket.vn</code> / <code>admin123</code>
                          </div>
                          <button type="button" class="btn btn-outline" data-quick-fill="admin@remarket.vn|admin123" style="padding: 4px 10px; font-size: 0.76rem; height: 30px; border-color:#dc2626; color:#dc2626;">Điền</button>
                        </div>
                      </div>
                    </div>
                  </form>
                `
                : `
                  <form id="authRegisterForm">
                    <div class="form-group">
                      <label class="form-label" for="regName">Họ và Tên <span class="text-coral">*</span></label>
                      <input type="text" class="form-input" id="regName" name="full_name" placeholder="Ví dụ: Lê Hoàng Nam" style="border-radius: 12px; border-color: #d1e7dd;" required />
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="regArea">Khu vực giao nhận (Quận/Huyện, TP)</label>
                      <input type="text" class="form-input" id="regArea" name="area" placeholder="Ví dụ: Quận 1, TP. Hồ Chí Minh" style="border-radius: 12px; border-color: #d1e7dd;" />
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="regEmail">Email <span class="text-coral">*</span></label>
                      <input type="email" class="form-input" id="regEmail" name="email" placeholder="you@example.com" style="border-radius: 12px; border-color: #d1e7dd;" required />
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="regPassword">Mật khẩu (tối thiểu 6 ký tự) <span class="text-coral">*</span></label>
                      <input type="password" class="form-input" id="regPassword" name="password" minlength="6" placeholder="Nhập mật khẩu..." style="border-radius: 12px; border-color: #d1e7dd;" required />
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%; height: 46px; font-size: 0.96rem; font-weight: 800; border-radius: 12px; justify-content: center;">
                      <i class="fa-solid fa-user-plus"></i> Tạo tài khoản mới
                    </button>
                  </form>
                `
            }
          </div>
        </div>
      </main>
    `;

    container.querySelector('#tabAuthLogin')?.addEventListener('click', () => {
      mode = 'login';
      render();
    });
    container.querySelector('#tabAuthRegister')?.addEventListener('click', () => {
      mode = 'register';
      render();
    });

    const pwdInput = container.querySelector<HTMLInputElement>('#loginPassword');
    container.querySelector('#btnTogglePwd')?.addEventListener('click', () => {
      if (!pwdInput) return;
      pwdInput.type = pwdInput.type === 'password' ? 'text' : 'password';
    });

    container.querySelectorAll<HTMLButtonElement>('button[data-quick-fill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [em, pw] = (btn.getAttribute('data-quick-fill') || '').split('|');
        const eInput = container.querySelector<HTMLInputElement>('#loginEmail');
        const pInput = container.querySelector<HTMLInputElement>('#loginPassword');
        if (eInput && em) eInput.value = em;
        if (pInput && pw) pInput.value = pw;
      });
    });

    container.querySelector<HTMLFormElement>('#authLoginForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget as HTMLFormElement);
      try {
        const res = await authApi.login({
          email: String(fd.get('email') || '').trim(),
          password: String(fd.get('password') || '')
        });
        store.setUser(res.data);
        showToast(res.message || 'Đăng nhập thành công!', 'success');
        navigate(res.data.role === 'admin' ? '/admin' : '/');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Đăng nhập thất bại.', 'error');
      }
    });

    container.querySelector<HTMLFormElement>('#authRegisterForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget as HTMLFormElement);
      try {
        const res = await authApi.register({
          full_name: String(fd.get('full_name') || '').trim(),
          area: String(fd.get('area') || '').trim() || undefined,
          email: String(fd.get('email') || '').trim(),
          password: String(fd.get('password') || '')
        });
        store.setUser(res.data);
        showToast(res.message || 'Đăng ký thành công!', 'success');
        navigate('/');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Đăng ký thất bại.', 'error');
      }
    });
  }

  render();
}
