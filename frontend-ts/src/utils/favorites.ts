import { favoriteApi } from '../api/favorite.api';
import { navigate } from '../app/router';
import { store } from '../app/store';
import { showToast } from '../components/Toast';

export async function loadFavoriteIdSet(): Promise<Set<string>> {
  if (!store.getState().user) return new Set();
  try {
    const res = await favoriteApi.list();
    return new Set(res.post_ids || []);
  } catch {
    return new Set();
  }
}

export function bindFavoriteHeartButtons(root: HTMLElement): void {
  root.querySelectorAll<HTMLButtonElement>('button[data-fav-toggle]').forEach((btn) => {
    btn.addEventListener('click', async (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!store.getState().user) {
        showToast('Vui lòng đăng nhập để lưu tin yêu thích.', 'warning');
        navigate('/auth');
        return;
      }
      const postId = btn.getAttribute('data-fav-toggle');
      if (!postId) return;
      try {
        const res = await favoriteApi.toggle(postId);
        const icon = btn.querySelector('i');
        btn.classList.toggle('active', res.is_favorited);
        if (icon) {
          icon.className = `${res.is_favorited ? 'fa-solid' : 'fa-regular'} fa-heart`;
        }
        const card = btn.closest('.product-card, .social-post-card');
        const countEl = card?.querySelector<HTMLElement>('.like-count, .like-num');
        if (countEl) {
          const next = Math.max(0, (Number(countEl.textContent) || 0) + (res.is_favorited ? 1 : -1));
          countEl.textContent = String(next);
        }
        showToast(res.message || 'Đã cập nhật yêu thích.', 'success');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Không thể cập nhật yêu thích.', 'error');
      }
    });
  });
}
