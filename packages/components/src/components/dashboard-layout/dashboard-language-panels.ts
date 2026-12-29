/** After a draw: titles in their own direction, arrow help, handle names and the hidden count. */
import { detectDirection } from '@warlockcode/warui-core/i18n/locale';
import type { DashboardItem } from './dashboard-layout-types.js';
import type { DashboardLanguageOptions } from './dashboard-language-types.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

export interface DashboardLanguageView {
  host: WarDashboardLayout;
  options: DashboardLanguageOptions;
  formatText: (key: string, values?: Record<string, unknown>) => string;
  getDir: () => 'ltr' | 'rtl';
}

const setText = (node: Element, text: string) => {
  if (node.textContent !== text) node.textContent = text;
};

const setAttribute = (node: Element, name: string, value: string) => {
  if (node.getAttribute(name) !== value) node.setAttribute(name, value);
};

/** One title: its direction and language, and how it is cut. */
function syncTitle(
  view: DashboardLanguageView,
  node: HTMLElement,
  item: DashboardItem,
): void {
  const { options } = view;
  const title = item.title ?? item.id;
  const own = item.titleDir ?? 'auto';
  if (options.bidiIsolation === false) node.removeAttribute('dir');
  else setAttribute(node, 'dir', own);
  if (item.titleLang) setAttribute(node, 'lang', item.titleLang);
  else node.removeAttribute('lang');
  const resolved =
    own !== 'auto' ? own : (detectDirection(title) ?? view.getDir());
  setAttribute(node, 'data-resolved-dir', resolved);
  setAttribute(node, 'data-overflow', options.titleOverflow ?? 'ellipsis');
  const lines = Math.min(3, Math.max(1, options.titleMaxLines ?? 2));
  node.style.setProperty('--_lines', String(lines));
  // The tooltip of the language rules shows it, and only when it is cut.
  node.removeAttribute('title');
}

/** Adds to what a movable panel says how the arrows move it. */
function syncArrowHelp(view: DashboardLanguageView, tile: Element): void {
  const description = tile.getAttribute('aria-description') ?? '';
  const isMovable = view.host.editable;
  const key =
    view.options.keyboardArrowMapping === 'logical'
      ? 'dashArrowHelpLogical'
      : view.getDir() === 'rtl'
        ? 'dashArrowHelpRtl'
        : 'dashArrowHelp';
  const help = view.formatText(key);
  if (isMovable && !description.endsWith(help))
    tile.setAttribute('aria-description', `${description} ${help}`.trim());
}

/** The sentence about the panels this breakpoint hides, above their menu. */
function syncHiddenCount(view: DashboardLanguageView): void {
  const nav = view.host.shadowRoot!.querySelector('.hidden-menu');
  if (!nav) return;
  let summary = nav.querySelector('.war-hidden-count');
  if (!summary) {
    summary = view.host.ownerDocument.createElement('p');
    summary.className = 'war-hidden-count';
    summary.setAttribute('part', 'hidden-summary');
    nav.prepend(summary);
  }
  const buttons = nav.querySelectorAll('button');
  for (const button of buttons) setAttribute(button, 'dir', 'auto');
  setText(
    summary,
    view.formatText('dashHiddenCount', { count: buttons.length }),
  );
}

/** Writes on the drawn panels what the language rules add to them. */
export function syncPanels(view: DashboardLanguageView): void {
  const root = view.host.shadowRoot!;
  const items = new Map(view.host.getLayout().map((p) => [String(p.id), p]));
  for (const tile of root.querySelectorAll<HTMLElement>('.tile')) {
    const item = items.get(tile.dataset['id']!);
    if (!item) continue;
    const title = tile.querySelector<HTMLElement>('header .title');
    if (title) syncTitle(view, title, item);
    syncArrowHelp(view, tile);
    const corner = tile.querySelector('.handle:not([data-edge])');
    if (corner)
      setAttribute(
        corner,
        'aria-label',
        view.formatText('dashHandle_se', { title: item.title ?? item.id }),
      );
  }
  for (const restore of root.querySelectorAll('.war-dash__restore'))
    setText(restore, view.formatText('dashKbRestore'));
  syncHiddenCount(view);
  const grid = root.querySelector('.grid');
  if (grid)
    setAttribute(
      grid,
      'aria-description',
      view.formatText('dashCount', { count: items.size }),
    );
}

/** Takes away what `syncPanels` added. */
export function closePanels(host: WarDashboardLayout): void {
  const root = host.shadowRoot!;
  root.querySelector('.war-hidden-count')?.remove();
  root.querySelector('.grid')?.removeAttribute('aria-description');
  for (const title of root.querySelectorAll('header .title')) {
    for (const name of ['dir', 'lang', 'data-resolved-dir', 'data-overflow'])
      title.removeAttribute(name);
    title.setAttribute('title', title.textContent ?? '');
  }
}
