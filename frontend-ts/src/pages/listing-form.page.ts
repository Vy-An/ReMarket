import { listingApi, type SaveListingPayload } from '../api/listing.api';
import { navigate, type RouteParams } from '../app/router';
import { store } from '../app/store';
import { showToast } from '../components/Toast';
import type { Category, ConditionGrade, Listing, TradeType } from '../types/listing';
import { escapeHtml, sanitizeUrl } from '../utils/dom';
import { formatCurrencyVnd } from '../utils/format';
import { requireAuthGuard } from '../utils/guards';

const FALLBACK_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Đồ điện tử', slug: 'do-dien-tu', icon: 'fa-laptop', co2_quota: 15, status: 'active' },
  { id: 'cat-2', name: 'Thời trang & Phụ kiện', slug: 'thoi-trang', icon: 'fa-shirt', co2_quota: 8, status: 'active' },
  { id: 'cat-3', name: 'Nội thất & Đồ gia dụng', slug: 'noi-that', icon: 'fa-couch', co2_quota: 25, status: 'active' },
  { id: 'cat-5', name: 'Thể thao & Dã ngoại', slug: 'the-thao', icon: 'fa-bicycle', co2_quota: 12, status: 'active' },
  { id: 'cat-6', name: 'Sách & Văn phòng phẩm', slug: 'sach-truyen', icon: 'fa-book', co2_quota: 3, status: 'active' },
  { id: 'cat-7', name: 'Mẹ & Bé', slug: 'me-va-be', icon: 'fa-baby-carriage', co2_quota: 6, status: 'active' },
  { id: 'cat-8', name: 'Khác & Trao đổi tự do', slug: 'khac', icon: 'fa-cubes', co2_quota: 5, status: 'active' }
];

const CONDITION_CARDS: Array<{ grade: ConditionGrade; icon: string; title: string; desc: string }> = [
  { grade: 'like_new', icon: '💎', title: 'Như mới (95–99%)', desc: 'Dùng lướt vài lần, ngoại hình gần như mới' },
  { grade: 'very_good', icon: '✨', title: 'Rất mới (85–94%)', desc: 'Hoạt động hoàn hảo, xước nhẹ khó thấy' },
  { grade: 'good', icon: '👍', title: 'Còn dùng tốt (80–84%)', desc: 'Đầy đủ chức năng, vẫn còn đẹp & sạch' }
];

function parseImages(raw: string): string[] {
  return raw
    .split(/\r?\n|,/)
    .map((s) => s.trim())
    .filter((s) => Boolean(sanitizeUrl(s)))
    .slice(0, 6);
}

export async function listingFormPage(container: HTMLElement, params: RouteParams): Promise<void> {
  if (!requireAuthGuard()) return;
  const editId = params.id;
  const isEdit = Boolean(editId);
  const currentUser = store.getState().user;

  container.innerHTML = `<main class="container" style="padding:40px 24px;"><div class="empty-state-box">Đang tải biểu mẫu đăng tin...</div></main>`;

  let categories = FALLBACK_CATEGORIES;
  try {
    const res = await listingApi.categories();
    const active = (res.data || []).filter((c) => c.status !== 'hidden');
    // Ưu tiên nhóm danh mục chuẩn (cat-1..cat-8) và loại bỏ dữ liệu test rời rạc nếu thiếu dấu/slug lạ
    const standardSlugs = new Set(FALLBACK_CATEGORIES.map((f) => f.slug));
    const curated = active.filter((c) => standardSlugs.has(c.slug) || /^cat-\d+$/i.test(c.id));
    if (curated.length) categories = curated;
  } catch {
    // fallback
  }

  let existing: Listing | null = null;
  if (isEdit && editId) {
    try {
      const res = await listingApi.detail(editId);
      existing = res.data;
      if (currentUser && existing.seller_id !== currentUser.id && currentUser.role !== 'admin') {
        showToast('Bạn không có quyền sửa tin đăng của người khác.', 'error');
        navigate('/me/listings');
        return;
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không tải được tin cần sửa.', 'error');
      navigate('/me/listings');
      return;
    }
  }

  const initType: TradeType = existing?.trade_type ?? 'give';
  const initGrade: ConditionGrade = existing?.condition_grade ?? 'like_new';
  const initImages = existing?.images?.length ? existing.images.join('\n') : 'images/laptop.jpg';
  const initSpots = existing?.meetup_spots?.join(', ') || '';

  container.innerHTML = `
    <main class="container" style="padding: 36px 24px;">
      <div class="section-head" style="margin-bottom: 24px;">
        <div>
          <span class="section-subtitle">Đăng tin miễn phí 100% — Không thu phí trung gian</span>
          <h1 class="section-title">
            <i class="fa-solid fa-pen-to-square text-primary"></i>
            ${isEdit ? 'Chỉnh sửa tin đăng đồ còn mới' : 'Đăng tin tặng, đổi hoặc bán lại đồ còn mới'}
          </h1>
        </div>
        <a href="/me/listings" data-link class="btn btn-outline"><i class="fa-solid fa-list-check"></i> Quản lý tin của tôi</a>
      </div>

      <div class="post-page-layout">
        <form class="detail-card" id="formFullPost" style="display: flex; flex-direction: column; gap: 30px;">
          <!-- KHỐI 1: THÔNG TIN CƠ BẢN -->
          <div>
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 18px; padding-bottom: 10px; border-bottom: 2px solid var(--primary-light);">
              <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--primary); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.95rem;">1</div>
              <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-title); margin: 0;">Thông tin cơ bản món đồ</h2>
            </div>

            <div class="ai-post-tip-banner">
              <div class="ai-tip-icon"><i class="fa-solid fa-wand-magic-sparkles"></i></div>
              <div class="ai-tip-text">
                <strong>Tiêu chuẩn ReMarket:</strong> Nền tảng chỉ nhận <strong>đồ đã qua sử dụng nhưng còn mới (80–99%)</strong> và mô tả trung thực để hai bên hẹn gặp trực tiếp kiểm tra thuận lợi.
              </div>
            </div>

            <div class="form-group" style="margin-bottom: 18px;">
              <label class="form-label" for="postImagesRaw">Đường dẫn ảnh thực tế (mỗi dòng 1 link: <code>images/...</code> hoặc <code>https://...</code>)</label>
              <textarea class="form-input" id="postImagesRaw" name="images_raw" rows="2" style="height:auto; padding:10px 14px;">${escapeHtml(initImages)}</textarea>
            </div>

            <div class="form-two-col">
              <div class="form-group">
                <label class="form-label" for="postCategorySelect">Danh mục sản phẩm <span class="text-coral">*</span></label>
                <select class="form-input" id="postCategorySelect" name="category" required>
                  ${categories
                    .map(
                      (c) => `<option value="${escapeHtml(c.slug)}" data-name="${escapeHtml(c.name)}" ${(existing?.category ?? 'do-dien-tu') === c.slug ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
                    )
                    .join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="postQuantityInput">Số lượng <span class="text-coral">*</span></label>
                <input type="number" class="form-input" id="postQuantityInput" name="quantity" min="1" max="99" value="${escapeHtml(existing?.quantity || 1)}" required />
              </div>
            </div>

            <div class="form-group" style="margin-bottom: 18px;">
              <div class="field-header-row">
                <label class="form-label" for="postTitleInput" style="margin-bottom:0;">Tên sản phẩm <span class="text-coral">*</span></label>
                <span class="char-counter" id="postTitleCounter">0/90</span>
              </div>
              <input type="text" class="form-input" id="postTitleInput" name="title" maxlength="90" minlength="3" required value="${escapeHtml(existing?.title || '')}" placeholder="Ví dụ: Laptop Dell Latitude 7490 còn mới 98%" />
            </div>

            <div class="form-group" style="margin-bottom: 18px;">
              <div class="field-header-row">
                <label class="form-label" for="postDescTextarea" style="margin-bottom:0;">Mô tả chi tiết <span class="text-coral">*</span></label>
                <span class="char-counter" id="postDescCounter">0/2000</span>
              </div>
              <textarea class="form-input" id="postDescTextarea" name="description" rows="4" maxlength="2000" required style="height:auto; padding:12px 16px;" placeholder="Mô tả thời gian đã dùng, phụ kiện đi kèm, tình trạng pin/ngoại hình...">${escapeHtml(existing?.description || '')}</textarea>
            </div>
          </div>

          <!-- KHỐI 2: HÌNH THỨC & ĐỘ MỚI -->
          <div>
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 18px; padding-bottom: 10px; border-bottom: 2px solid var(--primary-light);">
              <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--primary); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.95rem;">2</div>
              <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-title); margin: 0;">Hình thức trao đổi &amp; Độ mới</h2>
            </div>

            <div class="form-group" style="margin-bottom: 18px;">
              <label class="form-label">Hình thức bài đăng <span class="text-coral">*</span></label>
              <div style="display: flex; gap: 12px; flex-wrap: wrap;" id="tradeTypeRadioRow">
                <label class="post-type-pill" style="display:flex; align-items:center; gap:8px; padding:10px 18px; border-radius:var(--radius-sm); border:1.5px solid var(--border-color); cursor:pointer;">
                  <input type="radio" name="trade_type" value="give" ${initType === 'give' ? 'checked' : ''} style="accent-color:var(--primary);" />
                  <strong>🎁 Cho tặng miễn phí (0đ)</strong>
                </label>
                <label class="post-type-pill" style="display:flex; align-items:center; gap:8px; padding:10px 18px; border-radius:var(--radius-sm); border:1.5px solid var(--border-color); cursor:pointer;">
                  <input type="radio" name="trade_type" value="trade" ${initType === 'trade' ? 'checked' : ''} style="accent-color:var(--primary);" />
                  <strong>🔄 Đổi đồ (Đổi lấy món khác)</strong>
                </label>
                <label class="post-type-pill" style="display:flex; align-items:center; gap:8px; padding:10px 18px; border-radius:var(--radius-sm); border:1.5px solid var(--border-color); cursor:pointer;">
                  <input type="radio" name="trade_type" value="sell" ${initType === 'sell' ? 'checked' : ''} style="accent-color:var(--primary);" />
                  <strong>🟢 Bán lại đồ còn mới</strong>
                </label>
              </div>
            </div>

            <div class="form-group ${initType === 'trade' ? '' : 'hidden'}" id="exchangeWishField" style="margin-bottom: 18px; background: var(--primary-subtle); padding: 14px 16px; border-radius: var(--radius-sm); border: 1px dashed var(--primary);">
              <label class="form-label" for="postExchangeWishInput">Món đồ bạn muốn đổi lấy</label>
              <input type="text" class="form-input" id="postExchangeWishInput" name="trade_wish" value="${escapeHtml(existing?.trade_wish || '')}" placeholder="Ví dụ: Sách kỹ năng, bàn phím cơ hoặc phụ kiện công nghệ..." />
            </div>

            <div class="form-group ${initType === 'sell' ? '' : 'hidden'}" id="postPriceGroup" style="margin-bottom: 18px;">
              <label class="form-label" for="postPriceInput">Giá tham khảo (VNĐ — tự thanh toán khi gặp trực tiếp)</label>
              <div class="price-input-wrapper">
                <input type="number" class="form-input" id="postPriceInput" name="reference_price" min="0" step="1000" value="${escapeHtml(existing?.reference_price || 0)}" placeholder="Ví dụ: 500000" />
                <span class="price-currency-suffix">đ</span>
              </div>
            </div>

            <div class="form-group" style="margin-bottom: 18px;">
              <label class="form-label">Độ mới của món đồ <span class="text-coral">*</span></label>
              <div class="condition-card-grid" id="conditionCardGrid" style="grid-template-columns: repeat(3, 1fr);">
                ${CONDITION_CARDS.map(
                  (c) => `
                    <label class="condition-card-item ${initGrade === c.grade ? 'active' : ''}">
                      <input type="radio" name="condition_grade" value="${c.grade}" ${initGrade === c.grade ? 'checked' : ''} />
                      <span class="cond-check"><i class="fa-solid fa-circle-check"></i></span>
                      <span class="cond-badge-icon">${c.icon}</span>
                      <span class="cond-title">${escapeHtml(c.title)}</span>
                      <span class="cond-desc">${escapeHtml(c.desc)}</span>
                    </label>
                  `
                ).join('')}
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="postConditionNote">Ghi chú tình trạng thực tế</label>
              <input type="text" class="form-input" id="postConditionNote" name="condition_note" value="${escapeHtml(existing?.condition_note || '')}" placeholder="VD: Mua dùng 2 tháng, còn đủ hộp & phụ kiện, không lỗi..." />
            </div>
          </div>

          <!-- KHỐI 3: KHU VỰC & ĐIỂM HẸN CÔNG CỘNG -->
          <div>
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 18px; padding-bottom: 10px; border-bottom: 2px solid var(--primary-light);">
              <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--primary); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.95rem;">3</div>
              <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-title); margin: 0;">Khu vực &amp; Điểm hẹn gặp trực tiếp</h2>
            </div>

            <div class="form-group" style="margin-bottom: 16px;">
              <label class="form-label" for="postAreaInput">Khu vực giao nhận (Quận/Huyện, Thành phố) <span class="text-coral">*</span></label>
              <input type="text" class="form-input" id="postAreaInput" name="area" required value="${escapeHtml(existing?.area || existing?.location || currentUser?.area || '')}" placeholder="Ví dụ: Quận 1, TP. Hồ Chí Minh (Không ghi số nhà riêng)" />
            </div>

            <div class="form-group" style="margin-bottom: 18px;">
              <label class="form-label" for="postSpotsInput">Gợi ý điểm hẹn công cộng (cách nhau bằng dấu phẩy)</label>
              <input type="text" class="form-input" id="postSpotsInput" name="meetup_spots" value="${escapeHtml(initSpots)}" placeholder="VD: Highlands Công viên 23/9, Sảnh TTTM Vincom" />
            </div>

            <div class="terms-agreement-box" style="margin-bottom: 20px;">
              <label class="terms-checkbox-label">
                <input type="checkbox" id="checkConditionConfirm" ${isEdit ? 'checked' : ''} required />
                <span>Tôi xác nhận đây là <strong>đồ đã qua sử dụng nhưng vẫn còn mới / sử dụng tốt</strong>, thông tin trung thực và đồng ý gặp trực tiếp tại điểm công cộng.</span>
              </label>
            </div>

            <div style="display: flex; justify-content: flex-end; gap: 12px;">
              <a href="${isEdit && editId ? `/listings/${encodeURIComponent(editId)}` : '/me/listings'}" data-link class="btn btn-outline" style="height: 46px; padding: 0 20px;">Hủy</a>
              <button type="submit" class="btn btn-primary" id="btnSubmitFullPost" style="height: 46px; padding: 0 28px; font-weight: 800;">
                <i class="fa-solid fa-paper-plane"></i> ${isEdit ? 'Lưu thay đổi' : 'Đăng tin miễn phí ngay'}
              </button>
            </div>
          </div>
        </form>

        <!-- RIGHT: LIVE PREVIEW -->
        <aside class="live-preview-box">
          <div class="live-preview-badge"><i class="fa-solid fa-eye"></i> Xem trước hiển thị thực tế</div>
          <div style="border-radius: var(--radius-md); overflow: hidden; border: 1px solid var(--border-color); background: var(--bg-surface); box-shadow: var(--shadow-sm);">
            <div style="position: relative; aspect-ratio: 4/3; background: #e2ebe6;">
              <img src="/images/laptop.jpg" alt="Preview" id="livePreviewImg" style="width: 100%; height: 100%; object-fit: cover;" />
              <span class="tag-badge tag-condition" id="livePreviewCondition" style="position: absolute; top: 12px; left: 12px; z-index: 2;">Như mới (95–99%)</span>
              <span class="tag-badge tag-giveaway" id="livePreviewTypeBadge" style="position: absolute; top: 12px; right: 12px; z-index: 2;">🎁 Tặng 0đ</span>
            </div>
            <div style="padding: 18px;">
              <h3 id="livePreviewTitle" style="font-size: 1.15rem; font-weight: 800; color: var(--text-title); line-height: 1.35; margin-bottom: 8px;">Tiêu đề món đồ...</h3>
              <div id="livePreviewPrice" style="font-size: 1.25rem; font-weight: 800; color: var(--primary); margin-bottom: 12px;">Miễn phí 0đ</div>
              <div style="display: flex; justify-content: space-between; font-size: 0.82rem; color: var(--text-muted); border-top: 1px solid var(--border-light); padding-top: 12px;">
                <span id="livePreviewLocation"><i class="fa-solid fa-location-dot text-primary"></i> Khu vực...</span>
                <span><i class="fa-regular fa-clock"></i> Vừa xong</span>
              </div>
            </div>
          </div>
          <div style="margin-top: 16px; padding: 14px; background: var(--primary-subtle); border-radius: var(--radius-sm); font-size: 0.82rem; color: var(--primary-dark); display: flex; gap: 8px; align-items: flex-start;">
            <i class="fa-solid fa-shield-check" style="font-size: 1.1rem; margin-top: 2px;"></i>
            <span>Đăng tin hoàn toàn miễn phí. SĐT và địa chỉ nhà riêng luôn được ẩn để bảo vệ quyền riêng tư của bạn.</span>
          </div>
        </aside>
      </div>
    </main>
  `;

  const form = container.querySelector<HTMLFormElement>('#formFullPost');
  const titleInput = container.querySelector<HTMLInputElement>('#postTitleInput');
  const descInput = container.querySelector<HTMLTextAreaElement>('#postDescTextarea');
  const imagesInput = container.querySelector<HTMLTextAreaElement>('#postImagesRaw');
  const priceInput = container.querySelector<HTMLInputElement>('#postPriceInput');
  const wishInput = container.querySelector<HTMLInputElement>('#postExchangeWishInput');
  const areaInput = container.querySelector<HTMLInputElement>('#postAreaInput');
  const wishGroup = container.querySelector<HTMLElement>('#exchangeWishField');
  const priceGroup = container.querySelector<HTMLElement>('#postPriceGroup');

  function updatePreview(): void {
    const type = (container.querySelector<HTMLInputElement>('input[name="trade_type"]:checked')?.value as TradeType) || 'give';
    const grade = (container.querySelector<HTMLInputElement>('input[name="condition_grade"]:checked')?.value as ConditionGrade) || 'like_new';

    container.querySelectorAll<HTMLLabelElement>('.post-type-pill').forEach((pill) => {
      const r = pill.querySelector<HTMLInputElement>('input');
      const checked = Boolean(r?.checked);
      pill.style.background = checked ? 'var(--primary-light)' : 'var(--bg-subtle)';
      pill.style.borderColor = checked ? 'var(--primary)' : 'var(--border-color)';
    });

    container.querySelectorAll<HTMLLabelElement>('#conditionCardGrid .condition-card-item').forEach((card) => {
      const r = card.querySelector<HTMLInputElement>('input');
      card.classList.toggle('active', Boolean(r?.checked));
    });

    wishGroup?.classList.toggle('hidden', type !== 'trade');
    priceGroup?.classList.toggle('hidden', type !== 'sell');

    const titleCounter = container.querySelector('#postTitleCounter');
    const descCounter = container.querySelector('#postDescCounter');
    if (titleCounter && titleInput) titleCounter.textContent = `${titleInput.value.length}/90`;
    if (descCounter && descInput) descCounter.textContent = `${descInput.value.length}/2000`;

    const pvImg = container.querySelector<HTMLImageElement>('#livePreviewImg');
    const pvTitle = container.querySelector('#livePreviewTitle');
    const pvPrice = container.querySelector('#livePreviewPrice');
    const pvCond = container.querySelector('#livePreviewCondition');
    const pvBadge = container.querySelector('#livePreviewTypeBadge');
    const pvLoc = container.querySelector('#livePreviewLocation');

    const urls = parseImages(imagesInput?.value || '');
    if (pvImg && urls[0]) pvImg.src = sanitizeUrl(urls[0], '/images/laptop.jpg');
    if (pvTitle) pvTitle.textContent = titleInput?.value.trim() || 'Tiêu đề món đồ...';
    if (pvCond) pvCond.textContent = CONDITION_CARDS.find((c) => c.grade === grade)?.title || '';
    if (pvLoc) pvLoc.innerHTML = `<i class="fa-solid fa-location-dot text-primary"></i> ${escapeHtml(areaInput?.value.trim() || 'Khu vực hẹn gặp')}`;

    if (pvBadge) {
      pvBadge.className = `tag-badge ${type === 'give' ? 'tag-giveaway' : type === 'trade' ? 'tag-exchange' : 'tag-sale'}`;
      pvBadge.textContent = type === 'give' ? '🎁 Tặng 0đ' : type === 'trade' ? '🔄 Trao đổi' : '🟢 Bán lại';
    }
    if (pvPrice) {
      if (type === 'give') {
        pvPrice.textContent = 'Miễn phí 0đ';
      } else if (type === 'trade') {
        pvPrice.textContent = wishInput?.value.trim() ? `Muốn đổi: ${wishInput.value.trim()}` : 'Đổi lấy món đồ khác';
      } else {
        const val = Number(priceInput?.value) || 0;
        pvPrice.textContent = val > 0 ? `${formatCurrencyVnd(val)} (tự thỏa thuận khi gặp)` : 'Thỏa thuận khi gặp';
      }
    }
  }

  container.querySelectorAll('input, textarea').forEach((el) => {
    el.addEventListener('input', updatePreview);
    el.addEventListener('change', updatePreview);
  });
  updatePreview();

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const tradeType = (String(fd.get('trade_type') || 'give') as TradeType);
    const grade = (String(fd.get('condition_grade') || 'like_new') as ConditionGrade);
    const catSelect = container.querySelector<HTMLSelectElement>('#postCategorySelect');
    const catName = catSelect?.options[catSelect.selectedIndex]?.getAttribute('data-name') || undefined;
    const imgs = parseImages(String(fd.get('images_raw') || ''));
    const finalImgs = imgs.length ? imgs : ['images/laptop.jpg'];

    const spots = String(fd.get('meetup_spots') || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 5);

    const payload: SaveListingPayload = {
      title: String(fd.get('title') || '').trim(),
      category: String(fd.get('category') || 'khac'),
      category_name: catName,
      trade_type: tradeType,
      reference_price: tradeType === 'sell' ? Math.max(0, Number(fd.get('reference_price')) || 0) : 0,
      trade_wish: tradeType === 'trade' ? String(fd.get('trade_wish') || '').trim() : '',
      condition: CONDITION_CARDS.find((c) => c.grade === grade)?.title || 'Còn dùng tốt',
      condition_grade: grade,
      condition_note: String(fd.get('condition_note') || '').trim(),
      area: String(fd.get('area') || '').trim(),
      meetup_spots: spots,
      quantity: Math.max(1, parseInt(String(fd.get('quantity') || '1'), 10) || 1),
      description: String(fd.get('description') || '').trim(),
      image: finalImgs[0],
      images: finalImgs
    };

    const submitBtn = container.querySelector<HTMLButtonElement>('#btnSubmitFullPost');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const res =
        isEdit && editId ? await listingApi.update(editId, payload) : await listingApi.create(payload);
      showToast(res.message || 'Đã lưu tin đăng!', 'success');
      navigate(`/listings/${encodeURIComponent(res.data.id)}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể lưu tin đăng.', 'error');
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}
