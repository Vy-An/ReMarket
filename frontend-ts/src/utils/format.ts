import type { ConditionGrade, TradeType } from '../types/listing';

export function formatCurrencyVnd(value: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0
  }).format(value);
}

export function getTradeTypeLabel(tradeType: TradeType): string {
  switch (tradeType) {
    case 'give':
      return 'Tặng 0đ';
    case 'trade':
      return 'Đổi đồ';
    case 'sell':
      return 'Bán lại';
  }
}

export function getConditionGradeLabel(grade: ConditionGrade): string {
  switch (grade) {
    case 'like_new':
      return 'Như mới (95–99%)';
    case 'very_good':
      return 'Rất mới (85–94%)';
    case 'good':
      return 'Còn dùng tốt';
  }
}

export function formatReferenceValue(tradeType: TradeType, referencePrice: number, tradeWish: string): string {
  if (tradeType === 'give') return 'Miễn phí · Hẹn lấy trực tiếp';
  if (tradeType === 'trade') return tradeWish ? `Muốn đổi: ${tradeWish}` : 'Đổi ngang đồ còn mới';
  return referencePrice > 0
    ? `${formatCurrencyVnd(referencePrice)} (tự thỏa thuận khi gặp)`
    : 'Thỏa thuận khi gặp';
}
