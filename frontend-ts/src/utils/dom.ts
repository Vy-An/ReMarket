/**
 * Escape HTML để chống XSS khi render template string bằng TypeScript thuần.
 */
export function escapeHtml(input: unknown): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Chuẩn hóa URL ảnh: đảm bảo 'images/...' thành '/images/...' để không gãy trên route lồng (/listings/:id).
 */
export function sanitizeUrl(url: string | undefined, fallback = ''): string {
  if (!url) return fallback;
  const trimmed = url.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
    return trimmed;
  }
  if (trimmed.startsWith('images/')) {
    return `/${trimmed}`;
  }
  return fallback;
}

export function qs<T extends Element = Element>(selector: string, root: ParentNode = document): T | null {
  return root.querySelector<T>(selector);
}
