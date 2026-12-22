import type { PropertyValues } from 'lit';
import { devWarn, WarUITestMode } from '../../base/dev-warn.js';
import {
  isAccordionItemBodyMounted,
  loadAccordionItemContent,
} from './accordion-item-content.js';
import {
  emitAccordionItemEvent,
  getAccordionItemState,
  getAccordionItemTestId,
  ITEM_OWN_SLOTS,
} from './accordion-item-state.js';
import {
  syncAccordionItemCustomTrigger,
  syncAccordionItemFooter,
} from './accordion-item-trigger.js';
import type { WarAccordionItem } from './war-accordion-item.js';

/** Remembers the default panel nodes and warns about stray children. */
export function handleAccordionItemFirstUpdate(item: WarAccordionItem): void {
  getAccordionItemState(item).panelDefaults = [
    ...item.querySelectorAll(':scope > [slot="panel"]'),
  ].map((node) => node.cloneNode(true));
  requestAnimationFrame(() => (item.ready = true));
  const stray = [...item.children].filter(
    (child) => !ITEM_OWN_SLOTS.has(child.slot),
  );
  if (stray.length)
    devWarn(
      'war-accordion-item',
      'content outside the named slots is ignored; add slot="panel".',
    );
}

/** Tracks the closing phase and purges unmounted content after it. */
function handleAccordionItemCollapse(
  item: WarAccordionItem,
  changed: PropertyValues,
): void {
  const state = getAccordionItemState(item);
  const revision = ++state.revision;
  if (!item.expanded && changed.get('expanded') === true) {
    state.closing = true;
    void item.updateComplete
      .then(() => item.transitionEnd())
      .then(() => {
        if (revision !== state.revision) return;
        emitAccordionItemEvent(item, 'collapse-end', { value: item.value });
        state.closing = false;
        if (item.mount === 'unmount') item.purge();
        item.requestUpdate();
      });
  } else state.closing = false;
}

/** Applies the mount mode, the closing phase and the loader before render. */
export function handleAccordionItemWillUpdate(
  item: WarAccordionItem,
  changed: PropertyValues,
): void {
  const state = getAccordionItemState(item);
  if (changed.has('contentRendering') && item.contentRendering)
    item.mount =
      item.contentRendering === 'lazy-unmount'
        ? 'unmount'
        : item.contentRendering;
  if (changed.has('expanded')) handleAccordionItemCollapse(item, changed);
  if (item.expanded) state.opened = true;
  if (changed.has('expanded') && item.loader) {
    if (item.expanded && item.loadState === 'idle')
      state.loading = loadAccordionItemContent(item);
    if (!item.expanded && item.loadState === 'loading') {
      state.controller?.abort();
      item.loadState = 'idle';
    }
  }
}

/** Writes the state attributes and emits the mount events. */
function syncAccordionItemAttributes(item: WarAccordionItem): void {
  const testId = getAccordionItemTestId(item, 'item');
  const state = getAccordionItemState(item);
  if (testId === undefined) item.removeAttribute('data-testid');
  else item.setAttribute('data-testid', testId);
  item.setAttribute('data-state', item.expanded ? 'open' : 'closed');
  item.toggleAttribute('data-disabled', item.disabled);
  item.toggleAttribute('data-closing', state.closing);
  const mounted = isAccordionItemBodyMounted(item);
  if (state.mounted !== undefined && mounted !== state.mounted)
    emitAccordionItemEvent(
      item,
      mounted ? 'content-mount' : 'content-unmount',
      { value: item.value },
    );
  if (mounted && !state.mounted) {
    emitAccordionItemEvent(item, 'content-mounted', { value: item.value });
    emitAccordionItemEvent(item, 'mounted', { value: item.value });
  }
  state.mounted = mounted;
}

/** Writes the footer, duration and easing custom properties. */
function syncAccordionItemStyles(
  item: WarAccordionItem,
  changed: PropertyValues,
): void {
  if (changed.has('footerAlign')) {
    const align = item.footerAlign;
    item.style.setProperty(
      '--war-accordion-footer-justify',
      align === 'start' || align === 'end' ? `flex-${align}` : align,
    );
  }
  if (changed.has('duration') || changed.has('easing')) {
    const set = (name: string, value: string | undefined): void => {
      if (value === undefined) item.style.removeProperty(name);
      else item.style.setProperty(name, value);
    };
    const duration =
      item.duration === undefined ? undefined : `${item.duration}ms`;
    set('--war-accordion-duration', duration);
    set('--war-accordion-expand-duration', duration);
    set('--war-accordion-easing', item.easing);
  }
  item.toggleAttribute(
    'data-instant',
    WarUITestMode.instantTransitions || item.instant,
  );
}

/** Starts the clip-path animation of the compositor strategy. */
function applyAccordionItemCompositorAnimation(item: WarAccordionItem): void {
  const panel = item.renderRoot.querySelector<HTMLElement>('.panel');
  if (
    item.animationStrategy === 'compositor' &&
    item.ready &&
    !WarUITestMode.instantTransitions &&
    !item.instant &&
    !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches &&
    panel?.animate
  ) {
    const frames = [
      { clipPath: 'inset(0 0 100% 0)' },
      { clipPath: 'inset(0 0 0 0)' },
    ];
    getAccordionItemState(item).animation = panel.animate(
      item.expanded ? frames : [...frames].reverse(),
      {
        duration: item.duration ?? 200,
        easing: item.easing ?? 'ease',
        fill: 'none',
      },
    );
  }
}

/** Emits the expand events, runs the animation and scrolls into view. */
function handleAccordionItemExpandChange(
  item: WarAccordionItem,
  changed: PropertyValues,
): void {
  const state = getAccordionItemState(item);
  state.animation?.cancel();
  state.animation = undefined;
  if (item.expanded)
    emitAccordionItemEvent(item, 'expand-start', { value: item.value });
  if (changed.get('expanded') !== undefined) {
    item.setAttribute('data-animating', '');
    const revision = state.revision;
    void item.updateComplete
      .then(() => item.transitionEnd())
      .then(() => {
        if (revision !== state.revision) return;
        item.removeAttribute('data-animating');
        if (item.expanded)
          emitAccordionItemEvent(item, 'expand-end', { value: item.value });
      });
  }
  applyAccordionItemCompositorAnimation(item);
  if (item.expanded && item.scrollIntoViewOnExpand) {
    void item.transitionEnd().then(() => {
      if (item.expanded && item.isConnected)
        item.scrollIntoView?.({ block: 'nearest' });
    });
  }
}

/** Syncs attributes, styles, footer, trigger and the expand animation. */
export function handleAccordionItemUpdated(
  item: WarAccordionItem,
  changed: PropertyValues,
): void {
  syncAccordionItemAttributes(item);
  syncAccordionItemStyles(item, changed);
  syncAccordionItemFooter(item);
  syncAccordionItemCustomTrigger(item);
  if (changed.has('expanded')) handleAccordionItemExpandChange(item, changed);
}

/** Warns when the item is not inside a `war-accordion-list`. */
export function handleAccordionItemConnected(item: WarAccordionItem): void {
  const root = item.getRootNode();
  if (
    !item.closest('war-accordion-list') &&
    !(
      root instanceof ShadowRoot && root.host.localName === 'war-accordion-list'
    )
  )
    devWarn(
      'war-accordion-item',
      'war-accordion-item must be used inside war-accordion-list; it needs the list for mode, keyboard and ARIA context.',
    );
}
