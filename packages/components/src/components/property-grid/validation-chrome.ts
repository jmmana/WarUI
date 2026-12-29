/** What sits around the rows: styles, banner, outlines and announcements. */
import { getVisible, type Engine } from './validation-engine.js';
import { getRows, type Item } from './validation-answers.js';
import { getTargets } from './validation-set-rules.js';
import { VALIDATION_STYLES } from './validation-styles.js';
import {
  createMessage,
  createNode,
  type View,
} from './validation-message-view.js';
import { getWords } from './validation-text.js';

export interface Chrome {
  readonly view: View;
  readonly retry: () => void;
  /** Words already said, so that they are not said again. */
  readonly said: Set<string>;
  timer?: ReturnType<typeof setTimeout> | undefined;
  isAlerted: boolean;
}

/** The state of what sits around the rows. */
export const createChrome = (view: View, retry: () => void): Chrome => ({
  view,
  retry,
  said: new Set(),
  isAlerted: false,
});

function applyStyles(root: ShadowRoot): void {
  if (root.querySelector('style[data-validation]')) return;
  const style = createNode('style', 'styles', VALIDATION_STYLES);
  root.append(style);
}

/** The banner of what is wrong with the object as a whole. */
function renderBanner(
  chrome: Chrome,
  root: ShadowRoot,
  items: readonly Item[],
): void {
  const { engine } = chrome.view;
  const old = root.querySelector<HTMLElement>('[data-validation="banner"]');
  const placement = engine.options.objectMessagePlacement ?? 'top';
  if (!items.length || placement === 'summary-only') {
    old?.remove();
    return;
  }
  const banner = createNode('div', 'banner');
  banner.tabIndex = -1;
  banner.setAttribute('part', 'validation-banner');
  items.forEach((item, index) => {
    banner.append(
      createMessage(chrome.view, item, `${chrome.view.prefix}-object-${index}`),
    );
    if (item.ruleId !== 'timeout') return;
    const button = createNode(
      'button',
      'retry',
      getWords(engine.run.source, 'Retry'),
    );
    button.setAttribute('type', 'button');
    button.onclick = chrome.retry;
    banner.append(button);
  });
  // An alert the first time, a plain region after it.
  banner.setAttribute('role', chrome.isAlerted ? 'region' : 'alert');
  banner.setAttribute('aria-label', items[0]!.text());
  if (old && old.textContent === banner.textContent) return;
  chrome.isAlerted = true;
  old?.remove();
  if (placement === 'bottom') root.append(banner);
  else root.prepend(banner);
}

function applyRelated(engine: Engine, items: readonly Item[]): void {
  const paths = new Set(
    engine.options.highlightRelated
      ? items.flatMap((item) => item.relatedPaths ?? [])
      : [],
  );
  for (const row of getRows(engine.core)) {
    const element = engine.core.element(row.id);
    element?.toggleAttribute(
      'data-related',
      paths.has(engine.core.format(row.path)),
    );
  }
}

/** Says new errors once, after the debounce. */
function emitNews(
  chrome: Chrome,
  root: ShadowRoot,
  items: readonly Item[],
): void {
  const { engine } = chrome.view;
  const mode = engine.options.announceErrors ?? 'polite';
  let region = root.querySelector<HTMLElement>('[data-validation="live"]');
  if (!region) {
    region = createNode('div', 'live');
    region.className = 'hidden';
    root.append(region);
  }
  region.setAttribute('aria-live', mode);
  const now = new Set(
    items
      .filter(
        (item) =>
          item.severity === 'error' &&
          !engine.blocked.has(item.path) &&
          ['local', 'async'].includes(item.source),
      )
      .map((item) => `${item.path} ${item.text()}`),
  );
  for (const one of chrome.said) if (!now.has(one)) chrome.said.delete(one);
  const news = [...now].filter((one) => !chrome.said.has(one));
  if (!news.length || mode === 'off') return;
  clearTimeout(chrome.timer);
  chrome.timer = setTimeout(() => {
    news.forEach((one) => chrome.said.add(one));
    region.textContent = news
      .map((one) => one.slice(one.indexOf(' ') + 1))
      .join(' ');
  }, engine.options.announcementDebounceMs ?? 500);
}

/** Draws the banner and says what is new. */
export function renderChrome(chrome: Chrome): void {
  const { engine } = chrome.view;
  const root = engine.core.grid.shadowRoot!;
  applyStyles(root);
  const visible = getVisible(engine);
  const object = visible.filter((item) => item.path === '');
  renderBanner(chrome, root, object);
  applyRelated(engine, object);
  emitNews(chrome, root, visible);
}

/** Outlines the fields that depend on the one pointed at or focused. */
export function createHighlight(engine: Engine): () => void {
  const root = engine.core.grid.shadowRoot!;
  const handle = (event: Event): void => {
    if (!engine.options.highlightDependencies) return;
    const id = (event.composedPath()[0] as Element).closest?.<HTMLElement>(
      '[data-row]',
    )?.dataset['row'];
    const rows = getRows(engine.core);
    const row = rows.find((one) => one.id === id);
    const path = row && engine.core.format(row.path);
    const related = new Set(
      (engine.options.crossPropertyRules ?? [])
        .filter((rule) => path !== undefined && rule.dependsOn.includes(path))
        .flatMap((rule) => [...rule.dependsOn, ...getTargets(rule)]),
    );
    related.delete(path ?? '');
    for (const one of rows)
      engine.core
        .element(one.id)
        ?.toggleAttribute(
          'data-depends',
          related.has(engine.core.format(one.path)),
        );
  };
  root.addEventListener('mouseover', handle);
  root.addEventListener('focusin', handle);
  return () => {
    root.removeEventListener('mouseover', handle);
    root.removeEventListener('focusin', handle);
  };
}
