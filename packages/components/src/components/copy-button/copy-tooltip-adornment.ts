import type { CopyButtonHost } from './copy-button-host.js';
import type * as Adorn from './features/adorn.js';
import { type WarCopyKeymapEntry, COPY_BUTTON_KEYMAP } from './copy-a11y.js';
import { hasSlotContent } from './copy-manual-fallback.js';
import { getActiveClock } from './copy-diagnostics-control.js';

/** Executes syncReveal for WarCopyButton. */
export function syncReveal(host: CopyButtonHost): void {
  host.stopWatching?.();
  host.stopWatching = undefined;
  host.parentActive = false;
  if (host.overlay || host.revealOnHover)
    host.stopWatching = host
      .feature<typeof Adorn>('adorn')
      ?.watchParentActivity(host, (active) => {
        host.parentActive = active;
      });
}
/** Executes syncAdornment for WarCopyButton. */
export function syncAdornment(host: CopyButtonHost): void {
  host.stopAdorning?.();
  host.stopAdorning = undefined;
  if (!host.adornment || !host.for) return;
  try {
    const field = host.resolve(host.for);
    if (field instanceof HTMLElement)
      host.stopAdorning = host
        .feature<typeof Adorn>('adorn')
        ?.adaptFieldPadding(host, field);
  } catch {
    // unresolved target: copying reports it, the layout just stays as is
  }
}
/** Handles handleBasePointerEnter callback for WarCopyButton. */
export function handleBasePointerEnter(
  host: CopyButtonHost,
  event: Event,
): void {
  if ((event as PointerEvent).pointerType === 'touch') return;
  if (!host.partsVisible) host.partsVisible = true;
  host.tipHovered = true;
  getActiveClock(host).clearTimeout(host.nameTipTimer!);
  const delay = Math.max(0, Number(host.tooltipDelay) || 0);
  if (host.tooltip.trim()) {
    if (delay === 0) setTooltipOpen(host, true);
    else
      host.nameTipTimer = getActiveClock(host).setTimeout(
        () => setTooltipOpen(host, true),
        delay,
      );
    return;
  }
  if (host.iconOnly || hasSlotContent(host, 'tooltip')) {
    if (delay === 0) host.nameTip = true;
    else
      host.nameTipTimer = getActiveClock(host).setTimeout(
        () => (host.nameTip = true),
        delay,
      );
  }
}
/** Handles handleBasePointerLeave callback for WarCopyButton. */
export function handleBasePointerLeave(
  host: CopyButtonHost,
  event: Event,
): void {
  host.tipHovered = false;
  getActiveClock(host).clearTimeout(host.nameTipTimer!);
  const related = (event as PointerEvent).relatedTarget;
  const pop = host.renderRoot?.querySelector('.pop');
  if (related instanceof Node && pop?.contains(related)) {
    host.tipPopHovered = true;
    return;
  }
  host.nameTip = false;
  if (host.tooltip.trim() && !(host.tipFocused && host.showOnFocus)) {
    setTooltipOpen(host, false);
  }
}
/** Handles handlePopPointerEnter callback for WarCopyButton. */
export function handlePopPointerEnter(host: CopyButtonHost): void {
  host.tipPopHovered = true;
  getActiveClock(host).clearTimeout(host.nameTipTimer!);
}
/** Handles handlePopPointerLeave callback for WarCopyButton. */
export function handlePopPointerLeave(
  host: CopyButtonHost,
  event: Event,
): void {
  host.tipPopHovered = false;
  const related = (event as PointerEvent).relatedTarget;
  const base = host.renderRoot?.querySelector('[part=base]');
  if (related instanceof Node && base?.contains(related)) return;
  if (
    host.tooltip.trim() &&
    !host.tipHovered &&
    !(host.tipFocused && host.showOnFocus)
  ) {
    setTooltipOpen(host, false);
  }
}
/** Handles handleBaseFocus callback for WarCopyButton. */
export function handleBaseFocus(host: CopyButtonHost, event: Event): void {
  const related = (event as FocusEvent).relatedTarget;
  if (related instanceof HTMLElement) host.previousFocus = related;
  if (!host.partsVisible) host.partsVisible = true;
  host.tipFocused = true;
  getActiveClock(host).clearTimeout(host.nameTipTimer!);
  if (host.tooltip.trim()) {
    if (host.showOnFocus) setTooltipOpen(host, true);
  } else if (host.iconOnly || hasSlotContent(host, 'tooltip')) {
    host.nameTip = true;
  }
}
/** Handles handleBaseBlur callback for WarCopyButton. */
export function handleBaseBlur(host: CopyButtonHost): void {
  host.tipFocused = false;
  getActiveClock(host).clearTimeout(host.nameTipTimer!);
  host.nameTip = false;
  if (!host.tipHovered && !host.tipPopHovered) {
    setTooltipOpen(host, false);
  }
}
/** Handles hideNameTip callback for WarCopyButton. */
export function closeNameTip(host: CopyButtonHost): void {
  getActiveClock(host).clearTimeout(host.nameTipTimer!);
  host.nameTip = false;
}
/** Executes setTooltipOpen for WarCopyButton. */
export function setTooltipOpen(host: CopyButtonHost, open: boolean): void {
  if (host.tooltipOpen === open) return;
  host.tooltipOpen = open;
  host.emit('copy-button-tooltip-change', { open });
}
/** Executes showTooltip for WarCopyButton. */
export function openTooltip(host: CopyButtonHost): void {
  if (host.tooltip.trim()) setTooltipOpen(host, true);
}
/** Executes hideTooltip for WarCopyButton. */
export function closeTooltip(host: CopyButtonHost): void {
  host.hideNameTip();
  setTooltipOpen(host, false);
}
/** Computes keymap for WarCopyButton. */
export function keymap(): readonly WarCopyKeymapEntry[] {
  return COPY_BUTTON_KEYMAP;
}
