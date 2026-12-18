export type RouteParams = Record<string, string>;

export type RouteHandler = (container: HTMLElement, params: RouteParams) => void | Promise<void>;

interface RouteDefinition {
  pattern: string;
  regex: RegExp;
  paramNames: string[];
  handler: RouteHandler;
}

const routes: RouteDefinition[] = [];
let mountEl: HTMLElement | null = null;
let notFoundHandler: RouteHandler = (container) => {
  container.innerHTML = `<section class="container empty-state"><h2>404 — Không tìm thấy trang</h2><p>Đường dẫn bạn yêu cầu không tồn tại.</p><a class="btn btn-primary" href="/" data-link>Về trang chủ</a></section>`;
};

function compilePattern(pattern: string): { regex: RegExp; paramNames: string[] } {
  const paramNames: string[] = [];
  const escaped = pattern
    .replace(/\/+$/, '')
    .replace(/:([a-zA-Z0-9_]+)/g, (_, name: string) => {
      paramNames.push(name);
      return '([^/]+)';
    });
  const source = escaped === '' ? '^/$' : `^${escaped}/?$`;
  return { regex: new RegExp(source), paramNames };
}

export function registerRoute(pattern: string, handler: RouteHandler): void {
  const { regex, paramNames } = compilePattern(pattern);
  routes.push({ pattern, regex, paramNames, handler });
}

export function setNotFound(handler: RouteHandler): void {
  notFoundHandler = handler;
}

export function navigate(path: string, replace = false): void {
  if (replace) {
    window.history.replaceState(null, '', path);
  } else {
    window.history.pushState(null, '', path);
  }
  void renderCurrentRoute();
}

export async function renderCurrentRoute(): Promise<void> {
  if (!mountEl) return;
  const pathname = window.location.pathname || '/';

  for (const route of routes) {
    const match = pathname.match(route.regex);
    if (match) {
      const params: RouteParams = {};
      route.paramNames.forEach((name, idx) => {
        params[name] = decodeURIComponent(match[idx + 1] ?? '');
      });
      await route.handler(mountEl, params);
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
  }

  await notFoundHandler(mountEl, {});
}

export function startRouter(outlet: HTMLElement): void {
  mountEl = outlet;

  document.addEventListener('click', (event) => {
    const target = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[data-link]');
    if (!target) return;
    const href = target.getAttribute('href');
    if (!href || href.startsWith('http://') || href.startsWith('https://')) return;
    event.preventDefault();
    navigate(href);
  });

  window.addEventListener('popstate', () => {
    void renderCurrentRoute();
  });

  void renderCurrentRoute();
}
