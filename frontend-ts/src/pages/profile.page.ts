import { reviewApi } from '../api/review.api';
import { userApi } from '../api/user.api';
import { type RouteParams } from '../app/router';
import { store } from '../app/store';
import { bindDashboardSidebarEvents, renderDashboardSidebar } from '../components/DashboardSidebar';
import { showToast } from '../components/Toast';
import type { Review } from '../types/exchange';
import type { PublicUser } from '../types/user';
import { escapeHtml, sanitizeUrl } from '../utils/dom';
import { requireAuthGuard } from '../utils/guards';

export async function publicProfilePage(container: HTMLElement, params: RouteParams): Promise<void> {
  const userId = params.id;
  if (!userId) return;

  container.innerHTML = `<main class="container" style="padding:24px 16px; max-width:1160px;"><div class="empty-state-box">Đang tải hồ sơ uy tín...</div></main>`;

  let profile: PublicUser;
  let reviews: Review[] = [];
  try {
    const [uRes, rRes] = await Promise.all([userApi.getPublic(userId), reviewApi.listByUser(userId)]);
    profile = uRes.data;
    reviews = rRes.data || [];
  } catch (err) {
    container.innerHTML = `<main class="container" style="padding:24px 16px;"><div class="empty-state-box">${escapeHtml(err instanceof Error ? err.message : 'Không tìm thấy hồ sơ.')}</div></main>`;
    return;
  }

  const avatar = sanitizeUrl(profile.avatar_url, '/images/avatar1.jpg');

  container.innerHTML = `
    <main class="container" style="padding: 24px 16px; max-width: 1160px;">
      <div class="detail-card">
        <div style="display:flex; align-items:center; gap:18px; flex-wrap:wrap; margin-bottom:18px;">
          <img src="${escapeHtml(avatar)}" alt="${escapeHtml(profile.full_name)}" style="width:80px; height:80px; border-radius:50%; object-fit:cover; border:3px solid var(--primary);" />
          <div>
            <h1 class="section-title" style="font-size:1.55rem; margin-bottom:4px;">${escapeHtml(profile.full_name)}</h1>
            <div class="text-muted" style="font-size:0.9rem;">
              <i class="fa-solid fa-location-dot text-primary"></i> ${escapeHtml(profile.area)} •
              <strong class="text-primary">${escapeHtml(profile.badge)}</strong>
            </div>
            ${profile.bio ? `<p style="margin:6px 0 0; font-size:0.92rem;">${escapeHtml(profile.bio)}</p>` : ''}
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:12px;">
          <div style="background:var(--bg-subtle); padding:14px; border-radius:var(--radius-sm); text-align:center;">
            <strong style="font-size:1.4rem; color:var(--primary); display:block;">${escapeHtml(profile.trust_score.toFixed(1))} ★</strong>
            <span class="text-muted" style="font-size:0.82rem;">Điểm uy tín</span>
          </div>
          <div style="background:var(--bg-subtle); padding:14px; border-radius:var(--radius-sm); text-align:center;">
            <strong style="font-size:1.4rem; color:var(--primary); display:block;">${escapeHtml(profile.completed_exchanges)}</strong>
            <span class="text-muted" style="font-size:0.82rem;">Trao đổi hoàn tất</span>
          </div>
          <div style="background:var(--bg-subtle); padding:14px; border-radius:var(--radius-sm); text-align:center;">
            <strong style="font-size:1.4rem; color:var(--primary); display:block;">${escapeHtml(profile.eco_points)}</strong>
            <span class="text-muted" style="font-size:0.82rem;">Điểm sống xanh</span>
          </div>
          <div style="background:var(--bg-subtle); padding:14px; border-radius:var(--radius-sm); text-align:center;">
            <strong style="font-size:1.4rem; color:var(--accent-coral); display:block;">${escapeHtml(profile.no_show_count)}</strong>
            <span class="text-muted" style="font-size:0.82rem;">Lần vắng hẹn</span>
          </div>
        </div>
      </div>

      <div class="detail-card" style="margin-top:16px;">
        <h2 style="font-size:1.2rem; font-weight:800; margin-bottom:12px;">Đánh giá từ cộng đồng (${reviews.length})</h2>
        ${
          reviews.length
            ? `<div style="display:flex; flex-direction:column; gap:10px;">${reviews
                .map(
                  (r) => `
                    <div class="meetup-card">
                      <div style="display:flex; justify-content:space-between;">
                        <strong>${escapeHtml(r.from_user_name)}</strong>
                        <span class="tag-badge tag-condition">${escapeHtml(r.rating)}/5 ★</span>
                      </div>
                      ${r.tags.length ? `<div class="spot-list">${r.tags.map((t) => `<span class="spot-chip">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
                      ${r.comment ? `<p style="margin:4px 0 0; font-size:0.9rem;">${escapeHtml(r.comment)}</p>` : ''}
                    </div>
                  `
                )
                .join('')}</div>`
            : `<p class="text-muted">Thành viên này chưa có đánh giá nào.</p>`
        }
      </div>
    </main>
  `;
}

export function accountSettingsPage(container: HTMLElement): void {
  if (!requireAuthGuard()) return;
  const user = store.getState().user;
  if (!user) return;
  const avatar = sanitizeUrl(user.avatar_url, '/images/avatar1.jpg');

  container.innerHTML = `
    <main class="container" style="max-width: 1380px; padding: 24px 16px;">
      <div class="dashboard-page-layout">
        ${renderDashboardSidebar('profile')}

        <div class="dash-main-content">
          <div class="section-head" style="margin-bottom: 20px;">
            <div>
              <span class="section-subtitle"><i class="fa-solid fa-id-badge"></i> Quản lý thông tin định danh</span>
              <h1 class="section-title" style="font-size: 1.6rem; margin-top: 4px;">Hồ sơ cá nhân &amp; Bảo mật</h1>
              <p class="text-muted" style="font-size: 0.88rem;">Chỉ khu vực Quận/TP và đánh giá uy tín được hiển thị công khai khi kết nối.</p>
            </div>
          </div>

          <form class="detail-card" id="formUserProfile" style="display: flex; flex-direction: column; gap: 18px; margin: 0 0 20px 0; padding: 24px;">
            <div style="display: flex; align-items: center; gap: 18px; padding-bottom: 14px; border-bottom: 1px solid var(--border-light);">
              <img src="${escapeHtml(avatar)}" alt="Avatar" style="width: 72px; height: 72px; border-radius: 50%; object-fit: cover; border: 3px solid var(--primary);" />
              <div>
                <strong style="font-size:1.05rem;">${escapeHtml(user.full_name)}</strong>
                <div class="text-muted" style="font-size:0.84rem;">${escapeHtml(user.email)}</div>
              </div>
            </div>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;">
              <div class="form-group">
                <label class="form-label" for="profName">Họ và Tên <span class="text-coral">*</span></label>
                <input type="text" class="form-input" id="profName" name="full_name" value="${escapeHtml(user.full_name)}" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="profArea">Khu vực giao nhận mặc định (Quận/TP)</label>
                <input type="text" class="form-input" id="profArea" name="area" value="${escapeHtml(user.area)}" placeholder="VD: Quận 1, TP. Hồ Chí Minh" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="profBio">Giới thiệu ngắn</label>
              <textarea class="form-input" id="profBio" name="bio" rows="3" style="height:auto; padding:10px 14px;" placeholder="VD: Thường rảnh buổi tối và cuối tuần ở khu vực trung tâm...">${escapeHtml(user.bio)}</textarea>
            </div>

            <div style="display: flex; justify-content: flex-end;">
              <button type="submit" class="btn btn-primary" style="height: 44px; font-weight: 700;">
                <i class="fa-solid fa-floppy-disk"></i> Lưu thay đổi hồ sơ
              </button>
            </div>
          </form>

          <form class="detail-card" id="formChangePassword" style="display: flex; flex-direction: column; gap: 16px; margin: 0; padding: 24px;">
            <h2 style="font-size: 1.2rem; font-weight: 800; margin:0;"><i class="fa-solid fa-shield-halved text-primary"></i> Đổi mật khẩu</h2>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;">
              <div class="form-group">
                <label class="form-label" for="curPwd">Mật khẩu hiện tại</label>
                <input type="password" class="form-input" id="curPwd" name="current_password" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="newPwd">Mật khẩu mới (tối thiểu 6 ký tự)</label>
                <input type="password" class="form-input" id="newPwd" name="new_password" minlength="6" required />
              </div>
            </div>
            <div style="display: flex; justify-content: flex-end;">
              <button type="submit" class="btn btn-outline" style="height: 42px; font-weight: 700;">Cập nhật mật khẩu</button>
            </div>
          </form>
        </div>
      </div>
    </main>
  `;

  bindDashboardSidebarEvents(container);

  container.querySelector<HTMLFormElement>('#formUserProfile')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    try {
      const res = await userApi.update(user.id, {
        full_name: String(fd.get('full_name') || '').trim(),
        area: String(fd.get('area') || '').trim(),
        bio: String(fd.get('bio') || '').trim()
      });
      store.setUser(res.data);
      showToast(res.message || 'Đã lưu hồ sơ!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi cập nhật hồ sơ.', 'error');
    }
  });

  container.querySelector<HTMLFormElement>('#formChangePassword')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    const fd = new FormData(form);
    try {
      const res = await userApi.changePassword(
        user.id,
        String(fd.get('current_password') || ''),
        String(fd.get('new_password') || '')
      );
      showToast(res.message || 'Đã đổi mật khẩu!', 'success');
      form.reset();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi đổi mật khẩu.', 'error');
    }
  });
}
