type ToastKind = 'success' | 'error' | 'warning' | 'info';

const ICON_BY_KIND: Record<ToastKind, string> = {
  success: 'fa-solid fa-circle-check',
  error: 'fa-solid fa-circle-xmark',
  warning: 'fa-solid fa-triangle-exclamation',
  info: 'fa-solid fa-circle-info'
};

function getContainer(): HTMLElement {
  let el = document.getElementById('toastContainer');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toastContainer';
    el.className = 'toast-container';
    document.body.appendChild(el);
  }
  return el;
}

export function showToast(message: string, kind: ToastKind = 'success'): void {
  const container = getContainer();
  const node = document.createElement('div');
  node.className = `custom-toast toast-${kind}`;

  const icon = document.createElement('i');
  icon.className = ICON_BY_KIND[kind];

  const text = document.createElement('span');
  text.style.flex = '1';
  text.style.fontWeight = '600';
  text.style.fontSize = '0.9rem';
  text.textContent = message;

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'toast-close';
  closeBtn.setAttribute('aria-label', 'Đóng');
  closeBtn.textContent = '×';
  closeBtn.addEventListener('click', () => node.remove());

  node.append(icon, text, closeBtn);
  container.appendChild(node);
  window.setTimeout(() => node.remove(), 3600);
}
