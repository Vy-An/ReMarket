import { exchangeApi } from '../api/exchange.api';
import { meetupApi } from '../api/meetup.api';
import { reviewApi } from '../api/review.api';
import { navigate, type RouteParams } from '../app/router';
import { store } from '../app/store';
import { bindDashboardSidebarEvents, renderDashboardSidebar } from '../components/DashboardSidebar';
import { renderSafetyChecklist } from '../components/SafetyChecklist';
import { showToast } from '../components/Toast';
import type { ExchangeDetailBundle, ExchangeRequest, ExchangeStatus, MeetupStatus } from '../types/exchange';
import { escapeHtml, sanitizeUrl } from '../utils/dom';
import { formatReferenceValue, getTradeTypeLabel } from '../utils/format';
import { requireAuthGuard } from '../utils/guards';

const REVIEW_TAGS = ['Đúng hẹn', 'Đồ đúng mô tả', 'Thân thiện', 'Phản hồi nhanh'];

function exchangeStatusLabel(status: ExchangeStatus): string {
  switch (status) {
    case 'pending': return 'Chờ chủ đồ duyệt';
    case 'accepted': return 'Đã chấp nhận — Hãy hẹn gặp';
    case 'meetup_scheduled': return 'Đã có lịch hẹn trực tiếp';
    case 'owner_confirmed': return 'Chủ đồ đã xác nhận giao';
    case 'requester_confirmed': return 'Người nhận đã xác nhận nhận';
    case 'completed': return 'Hoàn tất trao đổi';
    case 'rejected': return 'Đã từ chối';
    case 'cancelled': return 'Đã hủy';
  }
}

function meetupStatusLabel(status: MeetupStatus): string {
  switch (status) {
    case 'proposed': return 'Chờ đối tác xác nhận';
    case 'confirmed': return 'Đã chốt lịch gặp';
    case 'rescheduled': return 'Đã đổi sang lịch mới';
    case 'cancelled': return 'Đã hủy';
    case 'no_show_reported': return 'Đã báo không đến hẹn';
  }
}

export async function exchangesPage(container: HTMLElement): Promise<void> {
  if (!requireAuthGuard()) return;
  const user = store.getState().user;
  if (!user) return;
  const currentUserId = user.id;

  let roleTab: 'all' | 'incoming' | 'outgoing' = 'all';
  let items: ExchangeRequest[] = [];

  container.innerHTML = `
    <main class="container" style="max-width: 1380px; padding: 20px 16px;">
      <div class="dashboard-page-layout">
        ${renderDashboardSidebar('exchanges')}

        <div class="dash-main-content">
          <div class="section-head" style="margin-bottom: 20px;">
            <div>
              <span class="section-subtitle"><i class="fa-solid fa-handshake"></i> Kết nối gặp mặt trực tiếp</span>
              <h1 class="section-title" style="font-size: 1.6rem; margin-top: 4px;">Đề nghị trao đổi &amp; Hẹn gặp</h1>
              <p class="text-muted" style="font-size: 0.88rem;">Theo dõi lời mời nhận/đổi/mua đồ, chốt điểm hẹn công cộng và xác nhận bàn giao hai chiều.</p>
            </div>
            <a href="/explore" data-link class="btn btn-outline">Khám phá thêm đồ</a>
          </div>

          <div style="background:#fff; padding:14px 16px; border-radius:var(--radius-md); border:1px solid var(--border-color); margin-bottom:16px;">
            <div class="filter-tabs-bar" id="exTabs" style="margin-bottom:0;"></div>
          </div>

          <div id="exList" style="display:flex; flex-direction:column; gap:12px;">
            <div class="empty-state-box">Đang tải danh sách đề nghị trao đổi...</div>
          </div>
        </div>
      </div>
    </main>
  `;

  bindDashboardSidebarEvents(container);

  const tabsHost = container.querySelector<HTMLElement>('#exTabs');
  const listHost = container.querySelector<HTMLElement>('#exList');
  if (!tabsHost || !listHost) return;

  function renderTabs(): void {
    if (!tabsHost) return;
    const tabs: Array<{ key: 'all' | 'incoming' | 'outgoing'; label: string }> = [
      { key: 'all', label: 'Tất cả' },
      { key: 'incoming', label: 'Người khác gửi tới tôi' },
      { key: 'outgoing', label: 'Tôi đã gửi đề nghị' }
    ];
    tabsHost.innerHTML = tabs
      .map((t) => `<button type="button" class="tab-pill ${roleTab === t.key ? 'active' : ''}" data-role="${t.key}" style="padding:6px 14px; font-size:0.84rem;">${escapeHtml(t.label)}</button>`)
      .join('');
    tabsHost.querySelectorAll<HTMLButtonElement>('.tab-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        roleTab = (btn.getAttribute('data-role') as 'all' | 'incoming' | 'outgoing') || 'all';
        renderTabs();
        renderList();
      });
    });
  }

  function renderList(): void {
    if (!listHost) return;
    const filtered = items.filter((ex) => {
      if (roleTab === 'incoming') return ex.owner_id === currentUserId;
      if (roleTab === 'outgoing') return ex.requester_id === currentUserId;
      return true;
    });

    if (!filtered.length) {
      listHost.innerHTML = `
        <div class="empty-state-box">
          <p>Chưa có đề nghị trao đổi nào trong mục này.</p>
          <a href="/explore" data-link class="btn btn-primary" style="margin-top:10px;">Tìm món đồ để trao đổi</a>
        </div>
      `;
      return;
    }

    listHost.innerHTML = filtered
      .map((ex) => {
        const isOwner = ex.owner_id === currentUserId;
        const partner = isOwner ? ex.requester_name : ex.owner_name;
        const thumb = sanitizeUrl(ex.post_image, '/images/iphone.jpg');
        const tagClass = ex.trade_type === 'give' ? 'tag-giveaway' : ex.trade_type === 'trade' ? 'tag-exchange' : 'tag-sale';

        return `
          <div class="detail-card" style="margin:0; padding:16px; display:flex; align-items:center; gap:16px; flex-wrap:wrap;">
            <img src="${escapeHtml(thumb)}" alt="${escapeHtml(ex.post_title)}" style="width:92px; height:72px; object-fit:cover; border-radius:var(--radius-sm);" />
            <div style="flex:1; min-width:220px;">
              <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
                <span class="tag-badge ${tagClass}">${escapeHtml(getTradeTypeLabel(ex.trade_type))}</span>
                <span class="tag-badge tag-condition">${escapeHtml(exchangeStatusLabel(ex.status))}</span>
                <span class="tag-badge tag-condition">${isOwner ? 'Bạn là chủ đồ' : 'Bạn đề nghị'}</span>
              </div>
              <div style="font-weight:800; font-size:1.02rem; color:var(--text-title);">${escapeHtml(ex.post_title)}</div>
              <div style="font-size:0.84rem; color:var(--text-muted); margin-top:4px;">
                Đối tác: <strong>${escapeHtml(partner)}</strong>
                ${ex.offered_post_title ? ` • Đổi lấy: <strong>${escapeHtml(ex.offered_post_title)}</strong>` : ''}
                • ${escapeHtml(formatReferenceValue(ex.trade_type, ex.reference_price, ''))}
              </div>
            </div>
            <div>
              <a href="/exchanges/${encodeURIComponent(ex.id)}" data-link class="btn btn-primary" style="height:38px; font-size:0.84rem;">
                <i class="fa-solid fa-calendar-check"></i> Chi tiết &amp; Hẹn gặp
              </a>
            </div>
          </div>
        `;
      })
      .join('');
  }

  renderTabs();
  try {
    const res = await exchangeApi.list('all');
    items = res.data || [];
    renderList();
  } catch (err) {
    listHost.innerHTML = `<div class="empty-state-box">${escapeHtml(err instanceof Error ? err.message : 'Lỗi tải danh sách trao đổi.')}</div>`;
  }
}

export async function exchangeDetailPage(container: HTMLElement, params: RouteParams): Promise<void> {
  if (!requireAuthGuard()) return;
  const user = store.getState().user;
  const id = params.id;
  if (!user || !id) return;

  container.innerHTML = `<main class="container" style="padding:24px 16px; max-width:1160px;"><div class="empty-state-box">Đang tải chi tiết trao đổi...</div></main>`;

  let bundle: ExchangeDetailBundle;
  try {
    const res = await exchangeApi.detail(id);
    bundle = res.data;
  } catch (err) {
    container.innerHTML = `
      <main class="container" style="padding:24px 16px; max-width:1160px;">
        <div class="empty-state-box">
          <h2>Không tải được lượt trao đổi</h2>
          <p>${escapeHtml(err instanceof Error ? err.message : 'Đã có lỗi xảy ra.')}</p>
          <a href="/exchanges" data-link class="btn btn-primary" style="margin-top:10px;">Quay lại danh sách</a>
        </div>
      </main>
    `;
    return;
  }

  const { exchange, meetups, reviews } = bundle;
  const isOwner = exchange.owner_id === user.id;
  const partnerId = isOwner ? exchange.requester_id : exchange.owner_id;
  const partnerName = isOwner ? exchange.requester_name : exchange.owner_name;
  const myConfirmed = isOwner ? Boolean(exchange.owner_confirmed_at) : Boolean(exchange.requester_confirmed_at);
  const myReview = reviews.find((r) => r.from_user_id === user.id);
  const canProposeMeetup = ['accepted', 'meetup_scheduled'].includes(exchange.status);
  const canConfirmHandover = ['accepted', 'meetup_scheduled', 'owner_confirmed', 'requester_confirmed'].includes(exchange.status) && !myConfirmed;
  const canCancel = !['completed', 'rejected', 'cancelled'].includes(exchange.status);

  const steps = [
    { label: '1. Gửi đề nghị' },
    { label: '2. Chấp nhận' },
    { label: '3. Hẹn gặp trực tiếp' },
    { label: '4. Hoàn tất & Đánh giá' }
  ];
  const stepRank =
    exchange.status === 'pending' ? 0
      : exchange.status === 'accepted' ? 1
        : ['meetup_scheduled', 'owner_confirmed', 'requester_confirmed'].includes(exchange.status) ? 2
          : exchange.status === 'completed' ? 3 : -1;

  let selectedRating = 5;

  container.innerHTML = `
    <main class="container" style="padding: 20px 16px; max-width: 1160px;">
      <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 12px;">
        <a href="/exchanges" data-link style="color: var(--primary); font-weight: 600;">Trao đổi &amp; Hẹn gặp</a> /
        <span>${escapeHtml(exchange.post_title)}</span>
      </div>

      <div class="detail-card">
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
          <span class="tag-badge ${exchange.trade_type === 'give' ? 'tag-giveaway' : exchange.trade_type === 'trade' ? 'tag-exchange' : 'tag-sale'}">
            ${escapeHtml(getTradeTypeLabel(exchange.trade_type))}
          </span>
          <span class="tag-badge tag-condition">${escapeHtml(exchangeStatusLabel(exchange.status))}</span>
        </div>

        <h1 class="section-title" style="font-size:1.5rem;">${escapeHtml(exchange.post_title)}</h1>
        <p class="text-muted" style="font-size:0.9rem;">
          Đối tác: <a href="/users/${encodeURIComponent(partnerId)}" data-link style="color:var(--primary); font-weight:700;">${escapeHtml(partnerName)}</a>
          ${exchange.offered_post_title ? ` • Món đồ đổi kèm: <strong>${escapeHtml(exchange.offered_post_title)}</strong>` : ''}
        </p>
        ${exchange.note ? `<p style="margin:8px 0;"><strong>Lời nhắn đề nghị:</strong> ${escapeHtml(exchange.note)}</p>` : ''}
        ${exchange.cancel_reason ? `<p style="margin:8px 0; color:var(--accent-coral);"><strong>Lý do hủy/từ chối:</strong> ${escapeHtml(exchange.cancel_reason)}</p>` : ''}

        <div class="status-stepper">
          ${steps.map((s, idx) => `<span class="step-chip ${idx < stepRank ? 'done' : idx === stepRank ? 'current' : ''}">${escapeHtml(s.label)}</span>`).join('')}
        </div>

        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          ${
            exchange.status === 'pending' && isOwner
              ? `
                <button type="button" id="btnExAccept" class="btn btn-primary"><i class="fa-solid fa-check"></i> Chấp nhận đề nghị</button>
                <button type="button" id="btnExReject" class="btn btn-outline" style="color:var(--accent-coral); border-color:#fca5a5;">Từ chối</button>
              `
              : ''
          }
          ${
            canConfirmHandover
              ? `<button type="button" id="btnExHandover" class="btn btn-primary"><i class="fa-solid fa-handshake"></i> Xác nhận đã giao / nhận trực tiếp</button>`
              : ''
          }
          ${
            canCancel
              ? `<button type="button" id="btnExCancel" class="btn btn-outline" style="color:var(--accent-coral); border-color:#fca5a5;">Hủy trao đổi</button>`
              : ''
          }
          <a href="/messages" data-link class="btn btn-outline"><i class="fa-regular fa-comments"></i> Mở tin nhắn</a>
          <a href="/listings/${encodeURIComponent(exchange.post_id)}" data-link class="btn btn-outline">Xem món đồ</a>
        </div>

        ${
          myConfirmed && exchange.status !== 'completed'
            ? `<p style="margin-top:10px; font-size:0.86rem; color:var(--primary-dark);">Bạn đã xác nhận bàn giao. Đang chờ <strong>${escapeHtml(partnerName)}</strong> xác nhận để hoàn tất.</p>`
            : ''
        }
      </div>

      <div class="detail-card" style="margin-top:16px;">
        <h2 style="font-size:1.2rem; font-weight:800; margin-bottom:12px;">
          <i class="fa-solid fa-calendar-days text-primary"></i> Lịch hẹn gặp trực tiếp tại điểm công cộng
        </h2>
        ${renderSafetyChecklist()}

        ${
          canProposeMeetup
            ? `
              <form id="meetupForm" style="margin-top:16px; display:flex; flex-direction:column; gap:14px;">
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px;">
                  <div class="form-group">
                    <label class="form-label" for="meetLoc">Địa điểm công cộng *</label>
                    <input class="form-input" id="meetLoc" name="location_name" required placeholder="VD: Quán Highlands cổng công viên" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="meetArea">Khu vực (Quận/TP) *</label>
                    <input class="form-input" id="meetArea" name="area" required placeholder="VD: Quận 1, TP.HCM" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="meetTime">Ngày &amp; giờ hẹn *</label>
                    <input class="form-input" id="meetTime" name="scheduled_at" type="datetime-local" required />
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="meetNote">Ghi chú nhận diện / lưu ý</label>
                  <input class="form-input" id="meetNote" name="note" placeholder="VD: Mình mặc áo khoác xanh, kiểm tra đồ tại bàn tầng 1" />
                </div>
                <div><button type="submit" class="btn btn-primary"><i class="fa-solid fa-calendar-plus"></i> Đề xuất lịch hẹn gặp</button></div>
              </form>
            `
            : ''
        }

        <div style="display:flex; flex-direction:column; gap:10px; margin-top:16px;">
          ${
            meetups.length
              ? meetups
                  .map((m) => {
                    const canConfirm = m.status === 'proposed' && m.proposed_by !== user.id;
                    const canNoShow = ['confirmed', 'proposed'].includes(m.status);
                    const canCancelMeet = ['proposed', 'confirmed'].includes(m.status);
                    return `
                      <div class="meetup-card">
                        <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                          <strong><i class="fa-solid fa-location-dot text-primary"></i> ${escapeHtml(m.location_name)} — ${escapeHtml(m.area)}</strong>
                          <span class="tag-badge tag-condition">${escapeHtml(meetupStatusLabel(m.status))}</span>
                        </div>
                        <div style="font-size:0.84rem; color:var(--text-muted);">
                          Thời gian: <strong>${escapeHtml(m.scheduled_at.replace('T', ' '))}</strong> • Đề xuất bởi ${escapeHtml(m.proposed_by_name)}
                        </div>
                        ${m.note ? `<div style="font-size:0.88rem;">${escapeHtml(m.note)}</div>` : ''}
                        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:6px;">
                          ${canConfirm ? `<button type="button" class="btn btn-primary" data-meet-confirm="${escapeHtml(m.id)}" style="height:34px; font-size:0.82rem;">Xác nhận lịch hẹn</button>` : ''}
                          ${canCancelMeet ? `<button type="button" class="btn btn-outline" data-meet-cancel="${escapeHtml(m.id)}" style="height:34px; font-size:0.82rem;">Hủy lịch</button>` : ''}
                          ${canNoShow ? `<button type="button" class="btn btn-outline" data-meet-noshow="${escapeHtml(m.id)}" style="height:34px; font-size:0.82rem; color:var(--accent-coral); border-color:#fca5a5;">Báo không đến hẹn</button>` : ''}
                        </div>
                      </div>
                    `;
                  })
                  .join('')
              : `<p class="text-muted" style="font-size:0.88rem;">Chưa có lịch hẹn nào được đề xuất.</p>`
          }
        </div>
      </div>

      ${
        exchange.status === 'completed'
          ? `
            <div class="detail-card" style="margin-top:16px;">
              <h2 style="font-size:1.2rem; font-weight:800; margin-bottom:12px;">
                <i class="fa-solid fa-star text-amber"></i> Đánh giá uy tín sau khi gặp trực tiếp
              </h2>
              ${
                myReview
                  ? `<p style="color:var(--primary); font-weight:700;">Bạn đã đánh giá ${escapeHtml(myReview.rating)}/5 sao cho ${escapeHtml(partnerName)}.</p>`
                  : `
                    <form id="reviewForm" style="display:flex; flex-direction:column; gap:14px;">
                      <div class="form-group">
                        <label class="form-label">Điểm đánh giá</label>
                        <div class="star-row" id="reviewStars">
                          ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="star-btn ${n === 5 ? 'active' : ''}" data-star="${n}">${n} ★</button>`).join('')}
                        </div>
                      </div>
                      <div class="form-group">
                        <label class="form-label">Nhận xét nhanh</label>
                        <div class="tag-grid">
                          ${REVIEW_TAGS.map((tag) => `<label class="tag-check"><input type="checkbox" name="tags" value="${escapeHtml(tag)}" /> ${escapeHtml(tag)}</label>`).join('')}
                        </div>
                      </div>
                      <div class="form-group">
                        <label class="form-label" for="reviewComment">Bình luận thêm</label>
                        <textarea class="form-input" id="reviewComment" name="comment" rows="3" style="height:auto; padding:10px 14px;" placeholder="Chia sẻ trải nghiệm trao đổi thực tế..."></textarea>
                      </div>
                      <div><button type="submit" class="btn btn-primary">Gửi đánh giá uy tín</button></div>
                    </form>
                  `
              }
              ${
                reviews.length
                  ? `<div style="display:flex; flex-direction:column; gap:10px; margin-top:14px;">${reviews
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
                  : ''
              }
            </div>
          `
          : ''
      }
    </main>
  `;

  const reload = () => exchangeDetailPage(container, params);

  container.querySelector('#btnExAccept')?.addEventListener('click', async () => {
    try {
      const res = await exchangeApi.accept(exchange.id);
      showToast(res.message || 'Đã chấp nhận đề nghị!', 'success');
      await reload();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể chấp nhận.', 'error');
    }
  });
  container.querySelector('#btnExReject')?.addEventListener('click', async () => {
    try {
      const res = await exchangeApi.reject(exchange.id);
      showToast(res.message || 'Đã từ chối đề nghị.', 'success');
      await reload();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể từ chối.', 'error');
    }
  });
  container.querySelector('#btnExCancel')?.addEventListener('click', async () => {
    try {
      const res = await exchangeApi.cancel(exchange.id);
      showToast(res.message || 'Đã hủy trao đổi.', 'success');
      await reload();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể hủy.', 'error');
    }
  });
  container.querySelector('#btnExHandover')?.addEventListener('click', async () => {
    try {
      const res = await exchangeApi.confirmHandover(exchange.id);
      showToast(res.message || 'Đã xác nhận bàn giao!', 'success');
      await reload();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể xác nhận.', 'error');
    }
  });

  container.querySelector<HTMLFormElement>('#meetupForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    try {
      const res = await meetupApi.propose(exchange.id, {
        location_name: String(fd.get('location_name') || '').trim(),
        area: String(fd.get('area') || '').trim(),
        scheduled_at: String(fd.get('scheduled_at') || '').trim(),
        note: String(fd.get('note') || '').trim()
      });
      showToast(res.message || 'Đã gửi lịch hẹn!', 'success');
      await reload();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi tạo lịch hẹn.', 'error');
    }
  });

  container.querySelectorAll<HTMLButtonElement>('button[data-meet-confirm]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const meetId = btn.getAttribute('data-meet-confirm');
      if (!meetId) return;
      try {
        const res = await meetupApi.confirm(meetId);
        showToast(res.message || 'Đã chốt lịch hẹn!', 'success');
        await reload();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Lỗi xác nhận lịch.', 'error');
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('button[data-meet-cancel]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const meetId = btn.getAttribute('data-meet-cancel');
      if (!meetId) return;
      try {
        const res = await meetupApi.cancel(meetId);
        showToast(res.message || 'Đã hủy lịch hẹn.', 'success');
        await reload();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Lỗi hủy lịch.', 'error');
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('button[data-meet-noshow]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const meetId = btn.getAttribute('data-meet-noshow');
      if (!meetId) return;
      try {
        const res = await meetupApi.reportNoShow(meetId);
        showToast(res.message || 'Đã báo cáo không đến hẹn.', 'warning');
        navigate('/exchanges');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Lỗi báo cáo.', 'error');
      }
    });
  });

  const starBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('#reviewStars .star-btn'));
  starBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedRating = Number(btn.getAttribute('data-star')) || 5;
      starBtns.forEach((s) => s.classList.toggle('active', Number(s.getAttribute('data-star')) === selectedRating));
    });
  });

  container.querySelector<HTMLFormElement>('#reviewForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    try {
      const res = await reviewApi.create(exchange.id, {
        rating: selectedRating,
        tags: fd.getAll('tags').map(String),
        comment: String(fd.get('comment') || '').trim()
      });
      showToast(res.message || 'Đã gửi đánh giá uy tín!', 'success');
      await reload();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi gửi đánh giá.', 'error');
    }
  });
}
