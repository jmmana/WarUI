import type { PropertyValues } from 'lit';
import type { WarIconButton } from './war-icon-button.js';
import type { IconButtonGroupHost } from './icon-button-group-host.js';
import type { WarIconButtonGroup } from './war-icon-button-group.js';

/** Executes isDisabled for WarIconButtonGroup. */
export function isDisabled(host: IconButtonGroupHost, b: WarIconButton): boolean {
  return b.disabled || b.hasAttribute('hidden');
}

/** Executes updated for WarIconButtonGroup. */
export function updated(host: IconButtonGroupHost, changed: PropertyValues<WarIconButtonGroup>): void {
  if (!host.hasAttribute('role') || changed.has('toolbar'))
    host.setAttribute('role', host.toolbar ? 'toolbar' : 'group');
  if (changed.has('label')) {
    if (host.label) host.setAttribute('aria-label', host.label);
    else host.removeAttribute('aria-label');
  }
  if (host.toolbar)
    host.setAttribute('aria-orientation', host.orientation ?? 'horizontal');
  else host.removeAttribute('aria-orientation');
  host.layout();
  host.syncTabStops();
}

/** Executes layout for WarIconButtonGroup. */
export function layout(host: IconButtonGroupHost): void {
  const all = host.buttons;
  for (const b of all) b.removeAttribute('data-overflow');
  let visible = all.length;
  const limit = Number(host.overflowLimit);
  if (host.overflow === 'menu') {
    if (Number.isFinite(limit) && limit >= 0)
      visible = Math.min(limit, all.length);
    else if (host.clientWidth > 0) {
      const room = host.clientWidth - 40;
      let used = 0;
      visible = 0;
      for (const b of all) {
        used += b.offsetWidth;
        if (used > room && visible > 0) break;
        visible++;
      }
      if (visible === all.length && used <= host.clientWidth)
        visible = all.length;
    }
  }
  const keep = new Set(
    all
      .map((b, i) => ({ b, i, p: Number(b.getAttribute('priority')) || 0 }))
      .sort((x, y) => y.p - x.p || x.i - y.i)
      .slice(0, visible)
      .map((x) => x.b),
  );
  let hidden = 0;
  for (const b of all)
    if (!keep.has(b)) {
      b.setAttribute('data-overflow', '');
      hidden++;
    }
  for (const b of all)
    b.toggleAttribute('hidden', b.hasAttribute('data-overflow'));
  if (hidden !== host.hiddenCount) {
    host.hiddenCount = hidden;
    host.emit('overflow-change', { hidden });
  }
}

/** Executes syncTabStops for WarIconButtonGroup. */
export function syncTabStops(host: IconButtonGroupHost): void {
  if (!host.toolbar) {
    for (const b of host.buttons) b.removeAttribute('tab-stop');
    return;
  }
  const usable = host.buttons.filter((b) => !host.isDisabled(b));
  const stop =
    host.current && usable.includes(host.current as WarIconButton)
      ? host.current
      : usable[0];
  for (const b of host.buttons)
    b.setAttribute('tab-stop', b === stop ? 'auto' : 'none');
}

/** Handles onFocusIn callback for WarIconButtonGroup. */
export function onFocusIn(host: IconButtonGroupHost, event: Event): void {
  const target = (event.target as HTMLElement).closest?.('war-icon-button');
  if (
    host.toolbar &&
    target &&
    host.buttons.includes(target as WarIconButton)
  ) {
    host.current = target as HTMLElement;
    host.syncTabStops();
  }
}

/** Handles onKey callback for WarIconButtonGroup. */
export function onKey(host: IconButtonGroupHost, event: KeyboardEvent): void {
  if (event.key === 'Escape' && host.moreOpen) {
    host.moreOpen = false;
    return;
  }
  if (!host.toolbar) return;
  const usable = host.buttons.filter((b) => !host.isDisabled(b));
  const at = usable.findIndex(
    (b) => b === (event.target as HTMLElement).closest('war-icon-button'),
  );
  if (at < 0) return;
  const vertical = host.orientation === 'vertical';
  let rtl = false;
  try {
    rtl = host.matches(':dir(rtl)');
  } catch {
    rtl = host.closest('[dir]')?.getAttribute('dir') === 'rtl';
  }
  const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
  const prev = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
  let to = at;
  if (event.key === next) to = at + 1;
  else if (event.key === prev) to = at - 1;
  else if (event.key === 'Home') to = 0;
  else if (event.key === 'End') to = usable.length - 1;
  else return;
  if (to >= usable.length) to = host.wrap ? 0 : usable.length - 1;
  if (to < 0) to = host.wrap ? usable.length - 1 : 0;
  event.preventDefault();
  const target = usable[to]!;
  host.current = target;
  host.syncTabStops();
  target.focus();
}

/** Handles onSlot callback for WarIconButtonGroup. */
export function onSlot(host: IconButtonGroupHost): void {
  host.layout();
  host.syncTabStops();
}
