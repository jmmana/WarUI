/** Controller of the Example / Demo tabs (DOCS-A03): selection, keys, deep links and stable height. */
import {
  TAB_STORAGE_KEY,
  findNextIndex,
  readHashView,
  type DocsView,
} from './tabs-model.js';
import { wireActions } from './tabs-toolbar.js';

interface ShowOptions {
  focus?: boolean;
  /** A choice of the reader: it is stored and written to the hash. */
  chosen?: boolean;
}

/** Selects one tab of a box and tells the page about it. */
function showView(
  box: HTMLElement,
  view: DocsView,
  options: ShowOptions = {},
): void {
  document.documentElement.setAttribute('data-docs-tab', view);
  for (const tab of box.querySelectorAll<HTMLButtonElement>(
    '[data-docs-tab]',
  )) {
    const on = tab.dataset.docsTab === view;
    tab.setAttribute('aria-selected', String(on));
    tab.tabIndex = on ? 0 : -1;
    // Without scrolling: the tab bar is on screen, and the page must not move.
    if (on && options.focus) tab.focus({ preventScroll: true });
  }
  for (const panel of box.querySelectorAll<HTMLElement>('[data-docs-panel]'))
    panel.hidden = panel.dataset.docsPanel !== view;
  for (const group of box.querySelectorAll<HTMLElement>('[data-actions]'))
    group.hidden = group.dataset.actions !== view;
  if (view === 'demo') document.dispatchEvent(new Event('war:demo-visible'));
  document.dispatchEvent(
    new CustomEvent('docs:tabchange', { detail: { tab: view } }),
  );
  if (!options.chosen) return;
  try {
    localStorage.setItem(TAB_STORAGE_KEY, view);
  } catch {
    /* storage unavailable */
  }
  history.replaceState(history.state, '', `#${view}`);
}

/** Click and arrow keys on the tabs, with automatic activation. */
function wireTabs(box: HTMLElement): void {
  const tabs = [...box.querySelectorAll<HTMLButtonElement>('[data-docs-tab]')];
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      showView(box, tab.dataset.docsTab as DocsView, {
        chosen: true,
        focus: true,
      });
    });
    tab.addEventListener('keydown', (event) => {
      const rtl = document.documentElement.dir === 'rtl';
      const next = findNextIndex(event.key, index, tabs.length, rtl);
      const target = next === undefined ? undefined : tabs[next];
      if (!target) return;
      event.preventDefault();
      showView(box, target.dataset.docsTab as DocsView, {
        chosen: true,
        focus: true,
      });
    });
  });
}

/** Follows the hash: opens its tab under the header, rewriting the old names. */
function followHash(box: HTMLElement, onLoad: boolean): void {
  const id = decodeURIComponent(location.hash.slice(1));
  const view = readHashView(id);
  if (!view) {
    const panel = id ? document.getElementById(id) : null;
    if (panel instanceof HTMLDetailsElement) panel.open = true;
    return;
  }
  showView(box, view);
  if (id !== view) history.replaceState(history.state, '', `#${view}`);
  box.scrollIntoView({ block: 'start' });
  if (onLoad) focusAfterLoad(box, view);
}

/** Focuses the tab once the browser has finished its own jump to the anchor. */
function focusAfterLoad(box: HTMLElement, view: DocsView): void {
  const focus = (): void => {
    setTimeout(() => {
      box
        .querySelector<HTMLElement>(`[data-docs-tab="${view}"]`)
        ?.focus({ preventScroll: true });
    });
  };
  if (document.readyState === 'complete') focus();
  else window.addEventListener('load', focus, { once: true });
}

/** Keeps the box as tall as its tallest panel so far, so switching does not move the page. */
function keepHeight(box: HTMLElement): void {
  if (!('ResizeObserver' in window)) return;
  const heights = new Map<Element, number>();
  const observer = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const height = (entry.target as HTMLElement).offsetHeight;
      if (height > 0) heights.set(entry.target, height);
    }
    const tallest = Math.max(0, ...heights.values());
    box.style.setProperty('--docs-tabs-min', `${Math.ceil(tallest)}px`);
  });
  for (const panel of box.querySelectorAll('[data-docs-panel]'))
    observer.observe(panel);
}

/** A panel with nothing to focus takes the focus itself. */
function markPanels(box: HTMLElement): void {
  const focusable = 'a[href], button, input, select, textarea, [tabindex]';
  for (const panel of box.querySelectorAll<HTMLElement>('[data-docs-panel]')) {
    if (!panel.firstElementChild?.matches(focusable)) panel.tabIndex = 0;
  }
}

/** Starts every Example / Demo box of the page. */
export function startDocsTabs(): void {
  for (const box of document.querySelectorAll<HTMLElement>(
    '[data-docs-tabs]',
  )) {
    const root = document.documentElement;
    const view = root.getAttribute('data-docs-tab') === 'example';
    markPanels(box);
    wireTabs(box);
    wireActions(box);
    keepHeight(box);
    showView(box, view ? 'example' : 'demo');
    window.addEventListener('hashchange', () => followHash(box, false));
    if (location.hash) followHash(box, true);
  }
}
