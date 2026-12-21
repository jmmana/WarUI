import type { ButtonGroupHost } from './button-group-host.js';
import {
  syncInherited,
  positionsFor,
  overflowIndices,
  priorityOf,
  releaseInherited,
} from './group-layout.js';
import { detectShortcutConflicts } from './button-group-toolbar.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import type { WarButtonGroup } from './war-button-group.js';
import { applyRecoverFocusIfLost, emitMembershipDelta } from './button-group-focus-recovery.js';
import { applyRestoreButtonText, computeDescribeButton, syncContent } from './button-group-button-content.js';
import { getWindowedButtons } from './button-group-metrics.js';
import { applyButtonFormatter } from './button-group-error-recovery.js';
import { getAxis, isJoined, getVisibleButtons, isShortcutsEnabled } from './button-group-layout-state.js';
import { focusItem } from './button-group-menu.js';
import { buttonValue } from './button-group-value-queries.js';
import { applyClearVisible, applyUnmanage, syncSelection, applyPlaceIndicator } from './button-group-mixed-selection.js';
import { syncRoving } from './button-group-roving-keyboard.js';

/** Executes sync for WarButtonGroup. */
export function sync(host: ButtonGroupHost): void {
  const buttons = host.buttons();
  for (const old of host.known) if (!buttons.includes(old)) applyRelease(host, old);
  const visible = computeWindowed(host, buttons);
  syncRoving(host);
  applyRecoverFocusIfLost(host, buttons, visible);
  if (host.hasUpdated && host.baselineSnapshot) {
    emitMembershipDelta(host, buttons);
  }
  host.lastTrackedButtons = buttons;
}
/** Computes windowed for sync. */
function computeWindowed(host: ButtonGroupHost, buttons: HTMLElement[]) {
  host.known = new Set(buttons);
  const windowed = getWindowedButtons(host, buttons);
  const visibleSet = windowed.summarised
    ? new Set(windowed.visible)
    : undefined;
  const stretch = host.block || host.equalWidth;
  const compact = host.toolbar && host.toolbarState === 'compact';
  const shortcutPairs: { shortcut: string; value: unknown; }[] = [];
  for (const button of buttons) {
    computeFullText(host, button, shortcutPairs, compact, stretch, visibleSet);
    applyButtonFormatter(host, button);
  }
  if (isShortcutsEnabled(host) && shortcutPairs.length > 1) {
    for (const conflict of detectShortcutConflicts(shortcutPairs)) {
      devWarn(
        'war-button-group',
        `duplicate shortcut "${conflict.combo}" on multiple buttons.`,
        (host.constructor as unknown as typeof WarButtonGroup).development ||
        isDevMode()
      );
    }
  }
  syncSelection(host, buttons);
  const visible = getVisibleButtons(host);
  const positions = positionsFor(visible.length + getTrailing(host).length);
  visible.forEach((button, index) => {
    button.setAttribute('data-war-group-position', positions[index] ?? 'only');
    button.setAttribute('aria-posinset', String(index + 1));
    button.setAttribute('aria-setsize', String(visible.length));
    const divider = index > 0 &&
      (host.separator === 'all' ||
        (host.separator === 'sections' &&
          button.hasAttribute('data-group-section')));
    applyMark(host, button, 'data-war-group-separator', divider);
  });
  for (const button of buttons) {
    if (!visible.includes(button)) {
      button.removeAttribute('data-war-group-position');
      button.removeAttribute('data-war-group-separator');
      button.removeAttribute('aria-posinset');
      button.removeAttribute('aria-setsize');
    }
  }
  return visible;
}

/** Computes full text for sync. */
function computeFullText(host: ButtonGroupHost, button: HTMLElement, shortcutPairs: { shortcut: string; value: unknown; }[], compact: boolean, stretch: boolean, visibleSet: Set<HTMLElement> | undefined) {
  const fullText = host.text(button);
  const label = button.getAttribute('label')?.trim();
  const shortcut = button.getAttribute('shortcut')?.trim();
  if (isShortcutsEnabled(host) && shortcut) {
    shortcutPairs.push({ shortcut, value: buttonValue(host, button) });
  }
  const preserveLabel = (host.pseudoLocale ||
    (host.abbreviate !== undefined && host.abbreviate > 0)) &&
    fullText !== '';
  syncInherited(
    button,
    {
      size: host.size,
      variant: host.variant,
      tone: host.tone,
      appearance: host.appearance,
      'icon-only': host.iconOnly || compact ? '' : undefined,
      'full-width': stretch && getAxis(host) === 'y' ? '' : undefined,
      title: ((host.iconOnly || compact) &&
        (host.originalLabelAttr.get(button) ?? label)) ||
        (host.abbreviate && host.abbreviate > 0 && fullText
          ? fullText
          : undefined),
      'aria-label': preserveLabel ? fullText : undefined,
      dir: host.bidi === 'none' ? undefined : 'auto',
      disabled: host.disabled ? '' : undefined,
      loading: host.loading ? '' : undefined,
      description: computeDescribeButton(host, button),
      'aria-keyshortcuts': isShortcutsEnabled(host) && shortcut ? shortcut : undefined,
    },
    host.applied,
    { size: 'md', variant: 'primary' }
  );
  applyMark(host, button, 'data-war-group-overflowed', host.overflowed.has(button));
  applyMark(host, button, 'data-war-group-bidi', host.bidi !== 'none', host.bidi);
  applyMark(host, 
    button,
    'data-war-group-windowed',
    visibleSet !== undefined && !visibleSet.has(button)
  );
  syncContent(host, button);
}

/** Executes applyFit for WarButtonGroup. */
export function applyFit(host: ButtonGroupHost): void {
  const buttons = host.buttons().filter((button) => !button.hidden);
  const wanted = new Set<Element>();
  if (host.overflow === 'menu' && !host.narrow) {
    host.layoutReadCount += 1;
    const group = host.shadowRoot?.querySelector<HTMLElement>('[part="group"]');
    const more = host.shadowRoot?.querySelector<HTMLElement>(
      '.trigger[data-kind="overflow"]',
    );
    for (const button of buttons)
      button.removeAttribute('data-war-group-overflowed');
    const gap = group
      ? Number.parseFloat(
          host.ownerDocument.defaultView?.getComputedStyle(group).columnGap ??
            '0',
        ) || 0
      : 0;
    const menu = host.shadowRoot?.querySelector<HTMLElement>(
      '.trigger[data-kind="menu"]',
    );
    const hidden = overflowIndices(
      buttons.map((button) => ({
        width: button.getBoundingClientRect().width,
        priority: priorityOf(button),
      })),
      host.getBoundingClientRect().width,
      more?.getBoundingClientRect().width || 40,
      isJoined(host) ? 0 : gap,
      menu?.getBoundingClientRect().width ?? 0,
    );
    hidden.forEach((index) => {
      const button = buttons[index];
      if (button) wanted.add(button);
    });
    for (const button of wanted)
      button.setAttribute('data-war-group-overflowed', '');
  }
  const before = [...host.overflowed].filter((button) =>
    host.known.has(button as HTMLElement),
  );
  const same =
    before.length === wanted.size &&
    before.every((button) => wanted.has(button));
  if (same) return;
  host.overflowed = wanted;
  if (host.openMenu === 'overflow' && wanted.size === 0) host.openMenu = null;
  host.emit('overflow-change', { count: wanted.size });
}
/** Executes applyToggleCompletion for WarButtonGroup. */
export function applyToggleCompletion(host: ButtonGroupHost): void {
  const kind = host.openMenu;
  const focus = host.focusOnOpen;
  host.focusOnOpen = false;
  if (!kind) return;
  const panel = host.panel(kind);
  const trigger = host.trigger(kind);
  if (!panel || !trigger) return;
  panel.removeAttribute('data-flip-block');
  panel.removeAttribute('data-flip-inline');
  const view = host.ownerDocument.defaultView;
  const box = panel.getBoundingClientRect();
  const anchor = trigger.getBoundingClientRect();
  if (view && box.height > 0) {
    if (box.bottom > view.innerHeight && anchor.top >= box.height) {
      panel.setAttribute('data-flip-block', '');
    }
    if (box.left < 0 || box.right > view.innerWidth) {
      panel.setAttribute('data-flip-inline', '');
    }
  }
  if (focus) focusItem(host, kind, focus);
}
/** Computes isOverflowActive for WarButtonGroup. */
export function isOverflowActive(host: ButtonGroupHost): boolean {
  return host.overflow === 'menu' && host.overflowed.size > 0;
}
/** Computes getTrailing for WarButtonGroup. */
export function getTrailing(
  host: ButtonGroupHost,
): ('overflow' | 'menu' | 'clear')[] {
  const list: ('overflow' | 'menu' | 'clear')[] = [];
  if (isOverflowActive(host)) list.push('overflow');
  if (host.hasMenuTrigger) list.push('menu');
  if (applyClearVisible(host)) list.push('clear');
  return list;
}
/** Executes measure for WarButtonGroup. */
export function measure(host: ButtonGroupHost, width: number): void {
  applyPlaceIndicator(host);
  if (host.toolbar) host.evaluateToolbarCollapse(width);
  const next =
    host.responsive !== 'none' && width > 0 && width < host.breakpoint;
  if (next === host.narrow) return;
  host.narrow = next;
  if (host.responsive !== 'none') {
    host.emit('responsive-change', { mode: host.responsive, active: next });
  }
}
/** Executes applyRelease for WarButtonGroup. */
export function applyRelease(host: ButtonGroupHost, button: HTMLElement): void {
  applyRestoreButtonText(host, button);
  releaseInherited(button, host.applied);
  applyUnmanage(host, button);
  for (const extra of button.querySelectorAll(
    ':scope > [data-war-group-badge], :scope > [data-war-group-newtab], :scope > [data-war-group-palette-cue], :scope > [data-war-group-formatted], :scope > [data-war-group-display]',
  )) {
    extra.remove();
  }
  for (const name of [
    'aria-posinset',
    'aria-setsize',
    'data-war-group-badge-corner',
    'data-war-group-badge-place',
    'data-war-group-error',
    'data-war-group-position',
    'data-war-group-separator',
    'data-war-group-overflowed',
    'data-war-group-palette-index',
    'data-war-group-bidi',
    'data-war-group-windowed',
  ]) {
    button.removeAttribute(name);
  }
  button.style.removeProperty('--war-button-background');
  button.style.removeProperty('--war-button-foreground');
  button.style.removeProperty('--war-button-border');
}
/** Executes applyMark for WarButtonGroup. */
export function applyMark(
  host: ButtonGroupHost,
  element: Element,
  name: string,
  on: boolean,
  value = '',
): void {
  if (on) element.setAttribute(name, value);
  else element.removeAttribute(name);
}
