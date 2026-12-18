import type { Listing } from '../types/listing';
import { escapeHtml, sanitizeUrl } from '../utils/dom';
import { formatCurrencyVnd, getConditionGradeLabel } from '../utils/format';

export function renderListingCard(item: Listing, isFavorited = false): string {
  const imageUrl = sanitizeUrl(item.image, '/images/iphone.jpg');
  const tagClass =
    item.trade_type === 'give'
      ? 'tag-giveaway'
      : item.trade_type === 'trade'
        ? 'tag-exchange'
        : 'tag-sale';

  const tagLabel =
    item.trade_type === 'give'
      ? '🎁 Cho tặng'
      : item.trade_type === 'trade'
        ? '🔄 Trao đổi'
        : '🟢 Bán lại';

  let priceHtml = '';
  if (item.trade_type === 'give') {
    priceHtml = `<span class="product-price" style="color: #9333ea;">0đ (Tặng cộng đồng)</span>`;
  } else if (item.trade_type === 'trade') {
    priceHtml = `<span class="product-price text-exchange">${escapeHtml(
      item.trade_wish ? `Đổi: ${item.trade_wish}` : 'Đổi đồ còn mới'
    )}</span>`;
  } else {
    priceHtml = `
      <span class="product-price">${escapeHtml(
        item.reference_price > 0 ? formatCurrencyVnd(item.reference_price) : 'Thỏa thuận'
      )}</span>
      ${
        item.original_price > item.reference_price && item.original_price > 0
          ? `<span class="product-price-original">${escapeHtml(formatCurrencyVnd(item.original_price))}</span>`
          : ''
      }
    `;
  }

  return `
    <div class="product-card" data-category="${escapeHtml(item.category)}" data-id="${escapeHtml(item.id)}">
      <div class="product-media">
        <div class="product-badges">
          <span class="tag-badge ${tagClass}">${tagLabel}</span>
          <span class="tag-badge tag-condition">${escapeHtml(getConditionGradeLabel(item.condition_grade))}</span>
        </div>
        <button
          type="button"
          class="btn-fav-toggle ${isFavorited ? 'active' : ''}"
          data-fav-toggle="${escapeHtml(item.id)}"
          aria-label="Yêu thích"
        >
          <i class="${isFavorited ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
        </button>
        <a href="/listings/${encodeURIComponent(item.id)}" data-link style="display:block; width:100%; height:100%;">
          <img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(item.title)}" class="product-img" loading="lazy" />
        </a>
      </div>
      <div class="product-content">
        <a href="/listings/${encodeURIComponent(item.id)}" data-link class="product-title">
          ${escapeHtml(item.title)}
        </a>
        <div class="product-price-row">${priceHtml}</div>
        <div class="product-meta-row">
          <span><i class="fa-regular fa-heart"></i> <span class="like-count">${escapeHtml(item.likes)}</span> thích</span>
          <span><i class="fa-solid fa-location-dot text-primary"></i> ${escapeHtml(item.area || item.location)}</span>
        </div>
      </div>
    </div>
  `;
}
