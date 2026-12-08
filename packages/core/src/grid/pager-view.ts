import type { PagerState } from './pagination.js';

/** What the pager needs: a client `Pagination` or a `ServerQuery`. */
export interface GridPagerSource {
  getPager(): Pick<
    PagerState,
    | 'rangeLabel'
    | 'pageLabel'
    | 'canFirst'
    | 'canPrevious'
    | 'canNext'
    | 'canLast'
  >;
  getPageIndex(): number;
  getPageCount(): number;
  goToPage(pageIndex: number): void;
  subscribe?(listener: () => void): () => void;
}

export interface GridPagerView {
  /** Redraws after the source changed without notifying. */
  refresh(): void;
  destroy(): void;
}

/**
 * Accessible pager (GRID-A19-F04): a named navigation landmark, named
 * buttons and a polite live region announcing the page after each change.
 */
export function mountGridPager(
  container: HTMLElement,
  source: GridPagerSource,
  options: { readonly label?: string } = {},
): GridPagerView {
  const doc = container.ownerDocument;
  const nav = doc.createElement('nav');
  nav.setAttribute('aria-label', options.label ?? 'Pagination');
  const status = doc.createElement('span');
  status.setAttribute('role', 'status');
  const button = (name: string, target: () => number) => {
    const node = doc.createElement('button');
    node.type = 'button';
    node.textContent = name;
    node.setAttribute('aria-label', `${name} page`);
    node.addEventListener('click', () => {
      // aria-disabled keeps focus on the button at the first and last page.
      if (node.getAttribute('aria-disabled') === 'true') return;
      source.goToPage(target());
      refresh();
    });
    nav.append(node);
    return node;
  };
  const first = button('First', () => 0);
  const previous = button('Previous', () => source.getPageIndex() - 1);
  const next = button('Next', () => source.getPageIndex() + 1);
  const last = button('Last', () => source.getPageCount() - 1);
  nav.append(status);
  const refresh = () => {
    const pager = source.getPager();
    const set = (node: HTMLElement, can: boolean) =>
      node.setAttribute('aria-disabled', String(!can));
    set(first, pager.canFirst);
    set(previous, pager.canPrevious);
    set(next, pager.canNext);
    set(last, pager.canLast);
    const message = `${pager.pageLabel}, ${pager.rangeLabel}`;
    if (status.textContent !== message) status.textContent = message;
  };
  refresh();
  const off = source.subscribe?.(refresh);
  container.append(nav);
  return {
    refresh,
    destroy() {
      off?.();
      nav.remove();
    },
  };
}
