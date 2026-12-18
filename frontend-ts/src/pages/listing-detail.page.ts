import { exchangeApi } from '../api/exchange.api';
import { favoriteApi } from '../api/favorite.api';
import { listingApi } from '../api/listing.api';
import { messageApi } from '../api/message.api';
import { reportApi } from '../api/report.api';
import { navigate, type RouteParams } from '../app/router';
import { store } from '../app/store';
import { renderSafetyChecklist } from '../components/SafetyChecklist';
import { showToast } from '../components/Toast';
import type { Listing, ListingStatus } from '../types/listing';
import type { ReportViolationType } from '../types/message';
import { escapeHtml, sanitizeUrl } from '../utils/dom';
import { formatCurrencyVnd, getConditionGradeLabel } from '../utils/format';

function statusBadge(status: ListingStatus): string {
  switch (status) {
    case 'active': return 'Đang mở trao đổi';
    case 'reserved': return 'Đang giữ hẹn';
    case 'exchanged':
    case 'sold': return 'Đã trao đổi xong';
    case 'hidden': return 'Đang tạm ẩn';
    case 'pending': return 'Chờ duyệt';
    case 'rejected': return 'Bị từ chối';
  }
}

export async function listingDetailPage(container: HTMLElement, params: RouteParams): Promise<void> {
  const listingId = params.id;
  if (!listingId) return;

  container.innerHTML = `<main class="container" style="padding:24px 20px; max-width:1240px;"><div class="empty-state-box">Đang tải chi tiết món đồ...</div></main>`;

  let item: Listing;
  try {
    const res = await listingApi.detail(listingId);
    item = res.data;
  } catch (err) {
    container.innerHTML = `
      <main class="container" style="padding:24px 20px; max-width:1240px;">
        <div class="empty-state-box">
          <h2>Không tải được tin đăng</h2>
          <p>${escapeHtml(err instanceof Error ? err.message : 'Tin không tồn tại.')}</p>
          <a href="/explore" data-link class="btn btn-primary" style="margin-top:12px;">Quay lại Sản phẩm</a>
        </div>
      </main>
    `;
    return;
  }

  const currentUser = store.getState().user;
  const isOwner = Boolean(currentUser && currentUser.id === item.seller_id);
  const isAdmin = Boolean(currentUser && currentUser.role === 'admin');
  const canManage = isOwner || isAdmin;

  let isFavorited = false;
  if (currentUser) {
    try {
      const favRes = await favoriteApi.list();
      isFavorited = Array.isArray(favRes.post_ids) && favRes.post_ids.includes(item.id);
    } catch {
      isFavorited = false;
    }
  }

  const gallery = (item.images && item.images.length ? item.images : [item.image])
    .map((u) => sanitizeUrl(u, '/images/iphone.jpg'))
    .filter(Boolean);
  const activeImg = gallery[0] || '/images/iphone.jpg';
  const ownerAvatar = sanitizeUrl(item.seller_avatar, '/images/avatar1.jpg');

  const tradeTagClass =
    item.trade_type === 'give' ? 'tag-giveaway' : item.trade_type === 'trade' ? 'tag-exchange' : 'tag-sale';
  const tradeTagText =
    item.trade_type === 'give' ? '🎁 Tặng miễn phí 0đ' : item.trade_type === 'trade' ? '🔄 Đổi đồ còn mới' : '🟢 Bán lại đồ còn mới';

  let priceBlock = '';
  if (item.trade_type === 'give') {
    priceBlock = `<span class="product-price" style="font-size:1.55rem; color:#9333ea;">Miễn phí 0đ</span>`;
  } else if (item.trade_type === 'trade') {
    priceBlock = `<span class="product-price text-exchange" style="font-size:1.35rem;">${escapeHtml(item.trade_wish ? `Muốn đổi: ${item.trade_wish}` : 'Đổi lấy món đồ khác')}</span>`;
  } else {
    priceBlock = `
      <span class="product-price" style="font-size:1.65rem; color:var(--primary);">
        ${escapeHtml(item.reference_price > 0 ? formatCurrencyVnd(item.reference_price) : 'Thỏa thuận khi gặp')}
      </span>
      ${
        item.original_price > item.reference_price && item.original_price > 0
          ? `<span class="product-price-original" style="font-size:0.95rem;">${escapeHtml(formatCurrencyVnd(item.original_price))}</span>`
          : ''
      }
      <div style="font-size:0.78rem; color:var(--text-muted); width:100%;">Giá tham khảo — kiểm tra tận tay &amp; tự thanh toán khi gặp trực tiếp</div>
    `;
  }

  container.innerHTML = `
    <main class="container" style="padding: 16px 20px; max-width: 1240px;">
      <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 12px;">
        <a href="/" data-link style="color: var(--primary); font-weight: 600;">Trang chủ</a> /
        <a href="/explore" data-link style="color: var(--primary); font-weight: 600;">Sản phẩm</a> /
        <span>${escapeHtml(item.title)}</span>
      </div>

      <div class="detail-grid-layout">
        <!-- LEFT: Gallery & Description & Safety -->
        <div>
          <div class="gallery-primary-box">
            <img src="${escapeHtml(activeImg)}" alt="${escapeHtml(item.title)}" class="gallery-primary-img" id="mainDetailImg" />
          </div>
          ${
            gallery.length > 1
              ? `
                <div class="gallery-thumbs-row">
                  ${gallery
                    .map(
                      (url, idx) => `
                        <div class="thumb-card ${idx === 0 ? 'active' : ''}" data-thumb-src="${escapeHtml(url)}">
                          <img src="${escapeHtml(url)}" alt="${escapeHtml(item.title)} ${idx + 1}" />
                        </div>
                      `
                    )
                    .join('')}
                </div>
              `
              : ''
          }

          <div class="detail-card" style="margin-top: 16px;">
            <h3 class="section-title" style="font-size: 1.2rem; margin-bottom: 10px;">
              <i class="fa-solid fa-align-left text-primary"></i> Mô tả chi tiết món đồ
            </h3>
            <p class="text-body" style="line-height: 1.65; white-space: pre-line; font-size: 0.92rem;">
              ${escapeHtml(item.description || 'Người đăng chưa bổ sung mô tả chi tiết.')}
            </p>
            ${
              item.condition_note
                ? `<div style="margin-top:12px; padding-top:12px; border-top:1px solid var(--border-light); font-size:0.88rem;">
                     <strong>Tình trạng thực tế:</strong> ${escapeHtml(item.condition_note)}
                   </div>`
                : ''
            }
            <div style="margin-top:12px; padding-top:12px; border-top:1px solid var(--border-light); font-size:0.88rem;">
              <strong>Điểm hẹn công cộng gợi ý:</strong>
              ${
                item.meetup_spots && item.meetup_spots.length
                  ? `<div class="spot-list">${item.meetup_spots.map((s) => `<span class="spot-chip"><i class="fa-solid fa-location-dot"></i> ${escapeHtml(s)}</span>`).join('')}</div>`
                  : `<span class="text-muted"> Thỏa thuận quán cà phê / sảnh chung cư / địa điểm công cộng khi nhắn tin.</span>`
              }
            </div>
          </div>

          ${renderSafetyChecklist()}
        </div>

        <!-- RIGHT: Summary, Owner Card & Actions -->
        <div>
          <div class="detail-card">
            <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px;">
              <span class="tag-badge ${tradeTagClass}">${tradeTagText}</span>
              <span class="tag-badge tag-condition">${escapeHtml(getConditionGradeLabel(item.condition_grade))}</span>
              <span class="tag-badge tag-condition">${escapeHtml(statusBadge(item.status))}</span>
            </div>

            <h1 class="section-title" style="font-size: 1.45rem; line-height: 1.25; margin-bottom: 10px;">
              ${escapeHtml(item.title)}
            </h1>

            <div class="product-price-row" style="margin-bottom: 14px; flex-wrap: wrap;">
              ${priceBlock}
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 12px 0; border-top: 1px solid var(--border-light); border-bottom: 1px solid var(--border-light); margin-bottom: 16px; font-size: 0.85rem;">
              <div>
                <span class="text-muted" style="display: block; font-size: 0.76rem;">Khu vực hẹn gặp</span>
                <strong><i class="fa-solid fa-location-dot text-primary"></i> ${escapeHtml(item.area || item.location)}</strong>
              </div>
              <div>
                <span class="text-muted" style="display: block; font-size: 0.76rem;">Giảm phát thải CO₂</span>
                <strong><i class="fa-solid fa-seedling text-primary"></i> ~${escapeHtml(item.co2_saved)} kg CO₂</strong>
              </div>
              <div>
                <span class="text-muted" style="display: block; font-size: 0.76rem;">Số lượng</span>
                <strong>${escapeHtml(item.quantity || 1)} món</strong>
              </div>
              <div>
                <span class="text-muted" style="display: block; font-size: 0.76rem;">Lượt quan tâm</span>
                <strong><span id="detail-likes">${escapeHtml(item.likes)}</span> thích · ${escapeHtml(item.views)} xem</strong>
              </div>
            </div>

            <a href="/users/${encodeURIComponent(item.seller_id)}" data-link style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px; background: var(--bg-subtle); padding: 10px 12px; border-radius: var(--radius-sm);">
              <img src="${escapeHtml(ownerAvatar)}" alt="${escapeHtml(item.seller_name)}" style="width: 44px; height: 44px; border-radius: 50%; object-fit: cover;" />
              <div>
                <h4 style="font-weight: 700; font-size: 0.95rem; margin:0; color:var(--text-title);">${escapeHtml(item.seller_name)}</h4>
                <div style="font-size: 0.76rem; color: var(--primary); font-weight: 600;">
                  <i class="fa-solid fa-shield-check"></i> Xem điểm uy tín &amp; đánh giá cộng đồng
                </div>
                <div style="font-size: 0.72rem; color: var(--text-muted);">Không công khai SĐT/địa chỉ nhà riêng</div>
              </div>
            </a>

            <div style="display: flex; flex-direction: column; gap: 10px;">
              ${
                isOwner
                  ? `
                    <a href="/listings/${encodeURIComponent(item.id)}/edit" data-link class="btn btn-primary" style="width:100%; height:44px; justify-content:center;">
                      <i class="fa-solid fa-pen-to-square"></i> Chỉnh sửa tin đăng
                    </a>
                    ${
                      item.status === 'active'
                        ? `<button type="button" id="btn-mark-exchanged" class="btn btn-outline" style="width:100%; height:40px; justify-content:center;"><i class="fa-solid fa-check-double"></i> Đánh dấu đã trao đổi xong</button>`
                        : ''
                    }
                    <button type="button" id="btn-toggle-hide" class="btn btn-outline" style="width:100%; height:40px; justify-content:center; color:var(--accent-coral); border-color:#fca5a5;">
                      <i class="fa-regular fa-eye-slash"></i> ${item.status === 'hidden' ? 'Hiện lại tin' : 'Tạm ẩn tin'}
                    </button>
                  `
                  : `
                    <button type="button" class="btn btn-primary" id="btnDetailChat" style="width: 100%; height: 44px; font-size: 0.95rem; justify-content:center;">
                      <i class="fa-regular fa-comment-dots"></i> Nhắn tin trực tiếp với chủ đồ
                    </button>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                      ${
                        item.status === 'active'
                          ? `<button type="button" class="btn btn-outline" id="btnOpenTradeModal" style="border-color: var(--accent-blue); color: var(--accent-blue); height: 40px; font-size: 0.88rem; justify-content:center;">
                               <i class="fa-solid fa-handshake"></i> ${item.trade_type === 'give' ? 'Xin nhận đồ' : item.trade_type === 'trade' ? 'Đề xuất đổi' : 'Hẹn gặp mua'}
                             </button>`
                          : `<button type="button" class="btn btn-outline" disabled style="height:40px; font-size:0.84rem; justify-content:center;">Đang giữ hẹn</button>`
                      }
                      <button type="button" class="btn btn-outline btn-like ${isFavorited ? 'active' : ''}" id="btn-toggle-fav" style="height: 40px; font-size: 0.88rem; justify-content:center;">
                        <i class="${isFavorited ? 'fa-solid' : 'fa-regular'} fa-heart"></i> ${isFavorited ? 'Đã thích' : 'Yêu thích'}
                      </button>
                    </div>
                    <button type="button" class="btn btn-outline" id="btnOpenReportModal" style="color: var(--text-muted); font-size: 0.82rem; height: 36px; justify-content:center;">
                      <i class="fa-regular fa-flag"></i> Báo cáo tin vi phạm
                    </button>
                    ${
                      canManage
                        ? `<a href="/listings/${encodeURIComponent(item.id)}/edit" data-link class="btn btn-outline" style="height:36px; font-size:0.82rem; justify-content:center;">Chỉnh sửa (Admin)</a>`
                        : ''
                    }
                  `
              }
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- MODAL ĐỀ XUẤT TRAO ĐỔI / HẸN GẶP -->
    <div class="modal-backdrop" id="tradeProposalModal">
      <div class="modal-dialog" style="max-width: 520px; padding: 28px;">
        <button type="button" class="modal-close-btn" id="btnCloseTradeModal" style="position: absolute; top: 16px; right: 16px;" aria-label="Đóng">
          <i class="fa-solid fa-xmark"></i>
        </button>
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
          <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center; font-size: 1.2rem;">
            <i class="fa-solid fa-handshake"></i>
          </div>
          <div>
            <h3 style="font-size: 1.25rem; font-weight: 800; color: var(--text-title); margin:0;">
              ${item.trade_type === 'give' ? 'Gửi lời xin nhận đồ miễn phí' : item.trade_type === 'trade' ? 'Đề xuất trao đổi món đồ' : 'Gửi đề nghị hẹn gặp xem đồ'}
            </h3>
            <p class="text-muted" style="font-size: 0.8rem; margin:0;">Gửi tới ${escapeHtml(item.seller_name)} để chốt lịch gặp trực tiếp</p>
          </div>
        </div>

        <form id="formTradeProposal" style="margin-top: 16px; display: flex; flex-direction: column; gap: 16px;">
          <div id="tradeItemSelectWrap" class="form-group ${item.trade_type === 'trade' ? '' : 'hidden'}">
            <label class="form-label" for="tradeSelectMyItem">Chọn món đồ của bạn để mang ra đổi</label>
            <select class="form-input" id="tradeSelectMyItem" name="offered_post_id">
              <option value="">-- Thỏa thuận thêm qua tin nhắn --</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label" for="tradeProposalNote">Lời nhắn &amp; gợi ý thời gian / điểm công cộng *</label>
            <textarea class="form-input" id="tradeProposalNote" name="note" rows="3" style="height:auto; padding:10px 14px;" placeholder="Chào bạn, mình ở gần khu vực này và muốn hẹn gặp kiểm tra trực tiếp..." required></textarea>
          </div>

          <button type="submit" class="btn btn-primary" style="height: 46px; justify-content: center; font-size: 0.96rem;">
            <i class="fa-solid fa-paper-plane"></i> Gửi đề nghị trao đổi
          </button>
        </form>
      </div>
    </div>

    <!-- MODAL BÁO CÁO VI PHẠM -->
    <div class="modal-backdrop" id="reportModal">
      <div class="modal-dialog" style="max-width: 480px; padding: 28px;">
        <button type="button" class="modal-close-btn" id="btnCloseReportModal" style="position: absolute; top: 16px; right: 16px;" aria-label="Đóng">
          <i class="fa-solid fa-xmark"></i>
        </button>
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
          <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--accent-coral-light); color: var(--accent-coral); display: flex; align-items: center; justify-content: center; font-size: 1.2rem;">
            <i class="fa-solid fa-flag"></i>
          </div>
          <div>
            <h3 style="font-size: 1.25rem; font-weight: 800; color: var(--text-title); margin:0;">Báo cáo tin đăng vi phạm</h3>
            <p class="text-muted" style="font-size: 0.8rem; margin:0;">Giúp ReMarket duy trì cộng đồng trao đổi văn minh</p>
          </div>
        </div>

        <form id="formReportViolation" style="margin-top: 16px; display: flex; flex-direction: column; gap: 12px;">
          <label style="display: flex; align-items: center; gap: 8px; font-size: 0.9rem; cursor: pointer;">
            <input type="radio" name="violation_type" value="scam_deposit" checked style="accent-color: var(--accent-coral);" />
            <span>Đòi chuyển cọc trước / dấu hiệu lừa đảo</span>
          </label>
          <label style="display: flex; align-items: center; gap: 8px; font-size: 0.9rem; cursor: pointer;">
            <input type="radio" name="violation_type" value="wrong_condition" style="accent-color: var(--accent-coral);" />
            <span>Đồ hư hỏng, không đúng độ mới mô tả</span>
          </label>
          <label style="display: flex; align-items: center; gap: 8px; font-size: 0.9rem; cursor: pointer;">
            <input type="radio" name="violation_type" value="no_show" style="accent-color: var(--accent-coral);" />
            <span>Không đến điểm hẹn (No-show)</span>
          </label>
          <label style="display: flex; align-items: center; gap: 8px; font-size: 0.9rem; cursor: pointer;">
            <input type="radio" name="violation_type" value="spam" style="accent-color: var(--accent-coral);" />
            <span>Tin đăng trùng lặp hoặc hàng cấm</span>
          </label>

          <textarea class="form-input" name="reason" rows="2" style="height:auto; padding:10px 14px;" placeholder="Ghi chú chi tiết thêm..." required></textarea>

          <button type="submit" class="btn btn-primary" style="height: 46px; justify-content: center; background: var(--accent-coral); border-color: var(--accent-coral);">
            <i class="fa-solid fa-flag"></i> Gửi báo cáo vi phạm
          </button>
        </form>
      </div>
    </div>
  `;

  // Gallery thumbs
  const mainImg = container.querySelector<HTMLImageElement>('#mainDetailImg');
  const thumbs = Array.from(container.querySelectorAll<HTMLElement>('.thumb-card'));
  thumbs.forEach((t) => {
    t.addEventListener('click', () => {
      const next = t.getAttribute('data-thumb-src');
      if (mainImg && next) mainImg.src = next;
      thumbs.forEach((x) => x.classList.remove('active'));
      t.classList.add('active');
    });
  });

  // Favorite
  const favBtn = container.querySelector<HTMLButtonElement>('#btn-toggle-fav');
  const likesEl = container.querySelector<HTMLElement>('#detail-likes');
  favBtn?.addEventListener('click', async () => {
    if (!currentUser) {
      showToast('Vui lòng đăng nhập để lưu tin.', 'warning');
      navigate('/auth');
      return;
    }
    try {
      const res = await favoriteApi.toggle(item.id);
      isFavorited = res.is_favorited;
      favBtn.classList.toggle('active', isFavorited);
      favBtn.innerHTML = `<i class="${isFavorited ? 'fa-solid' : 'fa-regular'} fa-heart"></i> ${isFavorited ? 'Đã thích' : 'Yêu thích'}`;
      if (likesEl) {
        likesEl.textContent = String(Math.max(0, (Number(likesEl.textContent) || 0) + (isFavorited ? 1 : -1)));
      }
      showToast(res.message || 'Đã cập nhật yêu thích.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi lưu tin.', 'error');
    }
  });

  // Chat
  container.querySelector('#btnDetailChat')?.addEventListener('click', async () => {
    if (!currentUser) {
      showToast('Vui lòng đăng nhập để nhắn tin.', 'warning');
      navigate('/auth');
      return;
    }
    try {
      await messageApi.getOrCreate(item.id);
      navigate('/messages');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không mở được hội thoại.', 'error');
    }
  });

  // Trade modal
  const tradeModal = container.querySelector<HTMLElement>('#tradeProposalModal');
  const tradeSelect = container.querySelector<HTMLSelectElement>('#tradeSelectMyItem');
  container.querySelector('#btnOpenTradeModal')?.addEventListener('click', async () => {
    if (!currentUser) {
      showToast('Vui lòng đăng nhập để gửi đề nghị trao đổi.', 'warning');
      navigate('/auth');
      return;
    }
    if (item.trade_type === 'trade' && tradeSelect) {
      try {
        const myRes = await listingApi.list({ seller_id: currentUser.id, status: 'active' });
        const mine = (myRes.data || []).filter((p) => p.id !== item.id);
        tradeSelect.innerHTML = `<option value="">-- Thỏa thuận thêm qua tin nhắn --</option>` +
          mine.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.title)}</option>`).join('');
      } catch {
        // Bỏ qua
      }
    }
    tradeModal?.classList.add('active');
  });
  container.querySelector('#btnCloseTradeModal')?.addEventListener('click', () => tradeModal?.classList.remove('active'));
  tradeModal?.addEventListener('click', (e) => {
    if (e.target === tradeModal) tradeModal.classList.remove('active');
  });

  container.querySelector<HTMLFormElement>('#formTradeProposal')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    try {
      const res = await exchangeApi.create({
        post_id: item.id,
        offered_post_id: String(fd.get('offered_post_id') || '') || undefined,
        note: String(fd.get('note') || '').trim()
      });
      tradeModal?.classList.remove('active');
      showToast(res.message || 'Đã gửi đề nghị trao đổi!', 'success');
      navigate(`/exchanges/${encodeURIComponent(res.data.id)}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không gửi được đề nghị.', 'error');
    }
  });

  // Report modal
  const reportModal = container.querySelector<HTMLElement>('#reportModal');
  container.querySelector('#btnOpenReportModal')?.addEventListener('click', () => {
    if (!currentUser) {
      showToast('Vui lòng đăng nhập để báo cáo tin vi phạm.', 'warning');
      navigate('/auth');
      return;
    }
    reportModal?.classList.add('active');
  });
  container.querySelector('#btnCloseReportModal')?.addEventListener('click', () => reportModal?.classList.remove('active'));
  reportModal?.addEventListener('click', (e) => {
    if (e.target === reportModal) reportModal.classList.remove('active');
  });

  container.querySelector<HTMLFormElement>('#formReportViolation')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const vType = String(fd.get('violation_type') || 'rules') as ReportViolationType;
    try {
      const res = await reportApi.create({
        target_id: item.id,
        target_title: item.title,
        target_seller: item.seller_name,
        violation_type: vType,
        reason: String(fd.get('reason') || '').trim(),
        severity: vType === 'scam_deposit' || vType === 'no_show' ? 'high' : 'medium'
      });
      reportModal?.classList.remove('active');
      showToast(res.message || 'Đã gửi báo cáo vi phạm.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không gửi được báo cáo.', 'error');
    }
  });

  // Owner status buttons
  container.querySelector('#btn-mark-exchanged')?.addEventListener('click', async () => {
    try {
      await listingApi.updateStatus(item.id, 'exchanged');
      showToast('Đã đánh dấu món đồ đã trao đổi xong!', 'success');
      await listingDetailPage(container, params);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Cập nhật thất bại.', 'error');
    }
  });

  container.querySelector('#btn-toggle-hide')?.addEventListener('click', async () => {
    const nextStatus: ListingStatus = item.status === 'hidden' ? 'active' : 'hidden';
    try {
      await listingApi.updateStatus(item.id, nextStatus);
      showToast(nextStatus === 'hidden' ? 'Đã tạm ẩn tin đăng.' : 'Đã hiện lại tin đăng.', 'success');
      await listingDetailPage(container, params);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Cập nhật thất bại.', 'error');
    }
  });
}
