import type { ButtonGroupHost } from './button-group-host.js';
import { buttons } from './button-group-layout-state.js';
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
import { focus } from './button-group-selection-bulk.js';
import { panel, trigger } from './button-group-menu.js';

/** Executes sync for WarButtonGroup. */
export function sync(host: ButtonGroupHost): void {
  const buttons = host.buttons();
  for (const old of host.known) if (!buttons.includes(old)) host.release(old);
  const visible = computeWindowed(host, buttons);
  host.syncRoving();
  host.recoverFocusIfLost(buttons, visible);
  if (host.hasUpdated && host.baselineSnapshot) {
    host.announceMembershipDelta(buttons);
  }
  host.lastTrackedButtons = buttons;
}
/** Computes windowed for sync. */
function computeWindowed(host: ButtonGroupHost, buttons: HTMLElement[]) {
  host.known = new Set(buttons);
  const windowed = host.windowedButtons(buttons);
  const visibleSet = windowed.summarised
    ? new Set(windowed.visible)
    : undefined;
  const stretch = host.block || host.equalWidth;
  const compact = host.toolbar && host.toolbarState === 'compact';
  const shortcutPairs: { shortcut: string; value: unknown; }[] = [];
  for (const button of buttons) {
    computeFullText(host, button, shortcutPairs, compact, stretch, visibleSet);
    host.applyButtonFormatter(button);
  }
  if (host.isShortcutsEnabled && shortcutPairs.length > 1) {
    for (const conflict of detectShortcutConflicts(shortcutPairs)) {
      devWarn(
        'war-button-group',
        `duplicate shortcut "${conflict.combo}" on multiple buttons.`,
        (host.constructor as unknown as typeof WarButtonGroup).development ||
        isDevMode()
      );
    }
  }
  host.syncSelection(buttons);
  const visible = host.visibleButtons();
  const positions = positionsFor(visible.length + host.trailing.length);
  visible.forEach((button, index) => {
    button.setAttribute('data-war-group-position', positions[index] ?? 'only');
    button.setAttribute('aria-posinset', String(index + 1));
    button.setAttribute('aria-setsize', String(visible.length));
    const divider = index > 0 &&
      (host.separator === 'all' ||
        (host.separator === 'sections' &&
          button.hasAttribute('data-group-section')));
    host.mark(button, 'data-war-group-separator', divider);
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
  if (host.isShortcutsEnabled && shortcut) {
    shortcutPairs.push({ shortcut, value: host.buttonValue(button) });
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
      'full-width': stretch && host.axis === 'y' ? '' : undefined,
      title: ((host.iconOnly || compact) &&
        (host.originalLabelAttr.get(button) ?? label)) ||
        (host.abbreviate && host.abbreviate > 0 && fullText
          ? fullText
          : undefined),
      'aria-label': preserveLabel ? fullText : undefined,
      dir: host.bidi === 'none' ? undefined : 'auto',
      disabled: host.disabled ? '' : undefined,
      loading: host.loading ? '' : undefined,
      description: host.describeButton(button),
      'aria-keyshortcuts': host.isShortcutsEnabled && shortcut ? shortcut : undefined,
    },
    host.applied,
    { size: 'md', variant: 'primary' }
  );
  host.mark(button, 'data-war-group-overflowed', host.overflowed.has(button));
  host.mark(button, 'data-war-group-bidi', host.bidi !== 'none', host.bidi);
  host.mark(
    button,
    'data-war-group-windowed',
    visibleSet !== undefined && !visibleSet.has(button)
  );
  host.syncContent(button);
}

/** Executes fit for WarButtonGroup. */
export function fit(host: ButtonGroupHost): void {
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
      host.joined ? 0 : gap,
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
/** Executes afterToggle for WarButtonGroup. */
export function afterToggle(host: ButtonGroupHost): void {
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
  if (focus) host.focusItem(kind, focus);
}
/** Computes overflowActive for WarButtonGroup. */
export function overflowActive(host: ButtonGroupHost): boolean {
  return host.overflow === 'menu' && host.overflowed.size > 0;
}
/** Computes trailing for WarButtonGroup. */
export function trailing(
  host: ButtonGroupHost,
): ('overflow' | 'menu' | 'clear')[] {
  const list: ('overflow' | 'menu' | 'clear')[] = [];
  if (host.overflowActive) list.push('overflow');
  if (host.hasMenuTrigger) list.push('menu');
  if (host.clearVisible) list.push('clear');
  return list;
}
/** Executes measure for WarButtonGroup. */
export function measure(host: ButtonGroupHost, width: number): void {
  host.placeIndicator();
  if (host.toolbar) host.evaluateToolbarCollapse(width);
  const next =
    host.responsive !== 'none' && width > 0 && width < host.breakpoint;
  if (next === host.narrow) return;
  host.narrow = next;
  if (host.responsive !== 'none') {
    host.emit('responsive-change', { mode: host.responsive, active: next });
  }
}
/** Executes release for WarButtonGroup. */
export function release(host: ButtonGroupHost, button: HTMLElement): void {
  host.restoreButtonText(button);
  releaseInherited(button, host.applied);
  host.unmanage(button);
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
/** Executes mark for WarButtonGroup. */
export function mark(
  host: ButtonGroupHost,
  element: Element,
  name: string,
  on: boolean,
  value = '',
): void {
  if (on) element.setAttribute(name, value);
  else element.removeAttribute(name);
}
