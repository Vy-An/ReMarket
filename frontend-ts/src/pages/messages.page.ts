import { messageApi } from '../api/message.api';
import { store } from '../app/store';
import { renderSafetyChecklist } from '../components/SafetyChecklist';
import { showToast } from '../components/Toast';
import type { Conversation } from '../types/message';
import { escapeHtml, sanitizeUrl } from '../utils/dom';
import { requireAuthGuard } from '../utils/guards';

const QUICK_CHIPS = [
  'Món này còn không bạn?',
  'Mình hẹn gặp ở điểm công cộng được không?',
  'Chiều nay tầm 17h30 bạn rảnh không?',
  'Cho mình xem thêm tình trạng thực tế nhé!'
];

let activePollTimer: number | null = null;

function stopPolling(): void {
  if (activePollTimer !== null) {
    window.clearInterval(activePollTimer);
    activePollTimer = null;
  }
}

export async function messagesPage(container: HTMLElement): Promise<void> {
  if (!requireAuthGuard()) return;
  const user = store.getState().user;
  if (!user) return;
  const currentUserId = user.id;

  stopPolling();

  let conversations: Conversation[] = [];
  let selectedId = '';
  let searchQuery = '';
  let roleFilter: 'all' | 'buy' | 'sell' = 'all';

  container.innerHTML = `
    <main class="container" style="max-width: 1380px; padding: 16px 16px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; flex-wrap:wrap; gap:10px;">
        <div>
          <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 4px;">
            <a href="/" data-link style="color: var(--primary); font-weight: 600;">Trang chủ</a> /
            <span>Tin nhắn &amp; Hẹn gặp</span>
          </div>
          <h1 style="font-size: 1.5rem; font-weight: 800; color: var(--text-title); display: flex; align-items: center; gap: 10px;">
            <i class="fa-regular fa-comments text-primary"></i> Hộp thư &amp; Thương lượng trực tiếp
          </h1>
        </div>
        <div style="display: flex; gap: 10px;">
          <a href="/exchanges" data-link class="btn btn-outline" style="height: 38px; font-size: 0.85rem;">
            <i class="fa-solid fa-handshake"></i> Quản lý lịch hẹn
          </a>
          <button type="button" id="btnRefreshMessages" class="btn btn-outline" style="height: 38px; font-size: 0.85rem;">
            <i class="fa-solid fa-rotate-right"></i> Làm mới
          </button>
        </div>
      </div>

      <div id="messagesRoot" class="empty-state-box">Đang tải hộp thư trao đổi...</div>
      <div style="margin-top: 16px;">${renderSafetyChecklist()}</div>
    </main>
  `;

  const root = container.querySelector<HTMLElement>('#messagesRoot');
  if (!root) return;

  function getFilteredConversations(): Conversation[] {
    return conversations.filter((c) => {
      if (roleFilter === 'buy' && c.buyer_id !== currentUserId) return false;
      if (roleFilter === 'sell' && c.seller_id !== currentUserId) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const partner = c.buyer_id === currentUserId ? c.seller_name : c.buyer_name;
        return partner.toLowerCase().includes(q) || c.post_title.toLowerCase().includes(q);
      }
      return true;
    });
  }

  function render(): void {
    if (!root) return;
    if (!conversations.length) {
      root.className = 'empty-state-box';
      root.innerHTML = `
        <p>Bạn chưa có cuộc hội thoại nào.</p>
        <a href="/explore" data-link class="btn btn-primary" style="margin-top:10px;">Khám phá đồ còn mới</a>
      `;
      return;
    }

    const visible = getFilteredConversations();
    if (!selectedId || !conversations.some((c) => c.id === selectedId)) {
      selectedId = (visible[0] || conversations[0]).id;
    }
    const active = conversations.find((c) => c.id === selectedId) ?? conversations[0];
    const partnerName = active.buyer_id === currentUserId ? active.seller_name : active.buyer_name;
    const postThumb = sanitizeUrl(active.post_image, '/images/iphone.jpg');

    root.className = 'messages-layout';
    root.innerHTML = `
      <div class="conv-list-panel">
        <div style="padding: 16px; border-bottom: 1px solid var(--border-light); background: #f8fafc;">
          <div style="position: relative;">
            <i class="fa-solid fa-magnifying-glass" style="position: absolute; left: 14px; top: 12px; color: #94a3b8; font-size: 0.9rem;"></i>
            <input type="text" id="searchConvInput" class="form-input" value="${escapeHtml(searchQuery)}" placeholder="Tìm theo tên đối tác, món đồ..." style="padding-left: 38px; height: 40px; font-size: 0.88rem; border-radius: 999px;" />
          </div>
          <div style="display: flex; gap: 8px; margin-top: 12px;">
            <button type="button" class="btn ${roleFilter === 'all' ? 'btn-primary' : 'btn-outline'}" data-conv-filter="all" style="flex: 1; height: 32px; font-size: 0.78rem; padding: 0; justify-content:center;">Tất cả</button>
            <button type="button" class="btn ${roleFilter === 'buy' ? 'btn-primary' : 'btn-outline'}" data-conv-filter="buy" style="flex: 1; height: 32px; font-size: 0.78rem; padding: 0; justify-content:center;">Tôi hỏi đồ</button>
            <button type="button" class="btn ${roleFilter === 'sell' ? 'btn-primary' : 'btn-outline'}" data-conv-filter="sell" style="flex: 1; height: 32px; font-size: 0.78rem; padding: 0; justify-content:center;">Người hỏi tôi</button>
          </div>
        </div>

        <div style="overflow-y: auto; flex: 1;">
          ${
            visible.length
              ? visible
                  .map((c) => {
                    const other = c.buyer_id === currentUserId ? c.seller_name : c.buyer_name;
                    const last = c.messages[c.messages.length - 1];
                    const thumb = sanitizeUrl(c.post_image, '/images/iphone.jpg');
                    return `
                      <button type="button" class="conv-item-card ${c.id === active.id ? 'active' : ''}" data-conv="${escapeHtml(c.id)}">
                        <img src="${escapeHtml(thumb)}" alt="${escapeHtml(c.post_title)}" style="width: 48px; height: 48px; border-radius: 10px; object-fit: cover; flex-shrink: 0;" />
                        <div style="min-width:0; flex:1;">
                          <div style="font-weight: 700; color: var(--text-title); font-size: 0.92rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(other)}</div>
                          <div style="font-size: 0.8rem; color: var(--primary-dark); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(c.post_title)}</div>
                          ${last ? `<div style="font-size: 0.78rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top:2px;">${escapeHtml(last.content)}</div>` : ''}
                        </div>
                      </button>
                    `;
                  })
                  .join('')
              : `<div style="padding:20px; text-align:center; color:var(--text-muted); font-size:0.88rem;">Không có hội thoại phù hợp.</div>`
          }
        </div>
      </div>

      <div class="conv-chat-panel">
        <div style="padding: 14px 18px; border-bottom: 1px solid var(--border-light); background: #f8fafc; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;">
          <div style="display:flex; align-items:center; gap:12px;">
            <img src="${escapeHtml(postThumb)}" alt="${escapeHtml(active.post_title)}" style="width:44px; height:44px; border-radius:8px; object-fit:cover;" />
            <div>
              <strong style="font-size:0.98rem; color:var(--text-title);">${escapeHtml(partnerName)}</strong>
              <div style="font-size:0.82rem; color:var(--text-muted);">Món đồ: ${escapeHtml(active.post_title)}</div>
            </div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <a href="/listings/${encodeURIComponent(active.post_id)}" data-link class="btn btn-outline" style="height:34px; font-size:0.82rem;">Xem món đồ</a>
            <a href="/exchanges" data-link class="btn btn-primary" style="height:34px; font-size:0.82rem;">Chốt lịch hẹn gặp</a>
          </div>
        </div>

        <div id="chatScrollArea" style="flex:1; padding:18px; overflow-y:auto; max-height:410px; display:flex; flex-direction:column; gap:10px; background:#f9fbfa;">
          ${active.messages
            .map((m) => {
              const mine = m.sender_id === currentUserId;
              return `
                <div class="${mine ? 'msg-bubble-me' : 'msg-bubble-other'}">
                  <div>${escapeHtml(m.content)}</div>
                  <div style="font-size:0.72rem; opacity:0.78; margin-top:4px;">${escapeHtml(mine ? 'Bạn' : m.sender_name)} • ${escapeHtml(m.time)}</div>
                </div>
              `;
            })
            .join('')}
        </div>

        <div style="padding: 10px 16px; border-top: 1px solid var(--border-light); display: flex; gap: 8px; flex-wrap: wrap; background: #fff;">
          ${QUICK_CHIPS.map((txt) => `<button type="button" class="quick-chip" data-chip="${escapeHtml(txt)}">${escapeHtml(txt)}</button>`).join('')}
        </div>

        <form id="chatSendForm" style="display: flex; gap: 10px; padding: 14px 16px; border-top: 1px solid var(--border-light); background: #fff;">
          <input type="text" id="chatMessageInput" class="form-input" name="content" placeholder="Nhập tin nhắn trao đổi hoặc hẹn điểm công cộng..." required autocomplete="off" style="flex:1; height:42px; border-radius:999px;" />
          <button type="submit" class="btn btn-primary" style="height:42px; border-radius:999px; padding:0 20px;">
            <i class="fa-solid fa-paper-plane"></i> Gửi
          </button>
        </form>
      </div>
    `;

    const scrollArea = root.querySelector<HTMLElement>('#chatScrollArea');
    if (scrollArea) scrollArea.scrollTop = scrollArea.scrollHeight;

    root.querySelector<HTMLInputElement>('#searchConvInput')?.addEventListener('input', (e) => {
      searchQuery = (e.currentTarget as HTMLInputElement).value;
      render();
    });

    root.querySelectorAll<HTMLButtonElement>('button[data-conv-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        roleFilter = (btn.getAttribute('data-conv-filter') as 'all' | 'buy' | 'sell') || 'all';
        render();
      });
    });

    root.querySelectorAll<HTMLButtonElement>('.conv-item-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedId = btn.getAttribute('data-conv') || '';
        render();
      });
    });

    root.querySelectorAll<HTMLButtonElement>('.quick-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const input = root.querySelector<HTMLInputElement>('#chatMessageInput');
        if (input) {
          input.value = chip.getAttribute('data-chip') || '';
          input.focus();
        }
      });
    });

    root.querySelector<HTMLFormElement>('#chatSendForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = root.querySelector<HTMLInputElement>('#chatMessageInput');
      const content = input?.value.trim() || '';
      if (!content) return;
      try {
        const res = await messageApi.send(active.id, content);
        conversations = conversations.map((c) => (c.id === active.id ? res.data : c));
        render();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Không gửi được tin nhắn.', 'error');
      }
    });
  }

  async function refresh(silent = false): Promise<void> {
    if (!document.body.contains(root)) {
      stopPolling();
      return;
    }
    try {
      const res = await messageApi.list();
      conversations = res.data || [];
      render();
    } catch (err) {
      if (!silent && root) {
        root.className = 'empty-state-box';
        root.innerHTML = escapeHtml(err instanceof Error ? err.message : 'Lỗi tải hộp thư.');
      }
    }
  }

  container.querySelector('#btnRefreshMessages')?.addEventListener('click', () => {
    void refresh(false);
  });

  await refresh(false);
  activePollTimer = window.setInterval(() => {
    void refresh(true);
  }, 6000);
}
