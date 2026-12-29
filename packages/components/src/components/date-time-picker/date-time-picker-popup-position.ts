import { handleWarnOnce } from './date-time-picker-validation.js';
import { featureModule, loadFeature } from '../../base/features.js';
import { getEscapeTaken } from './date-time-picker-escape-owner.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { isoDay } from './day-rules.js';
import { formatTodayWall } from './date-time-picker-formatting.js';

export type WarDateTimePickerPlacement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'right';

export type WarDateTimePickerCollisionPadding =
  number | Partial<Record<'top' | 'right' | 'bottom' | 'left', number>>;

/** The asked placement; `left` and `right` are honoured until 3.0.0, with one warning. */
function getAskedPlacement(host: DateTimePickerHost): NonNullable<DateTimePickerHost['placement']> {
  const placement = host.placement ?? 'bottom-start';
  if (/left|right/.test(placement))
    handleWarnOnce(host, 'placement', `war-date-time-picker: placement "${placement}" is physical and 3.0.0 will refuse it; use a -start or -end value`);
  return placement;
}

/** `bottom-start` as the screen has it: the side and the edge it lines up with. */
function getPhysicalPlacement(host: DateTimePickerHost, placement: string): string {
  const [side = 'bottom', align] = placement.split('-');
  if (!align || side === 'left' || side === 'right') return placement;
  const isRight = (align === 'end') !== (host.direction === 'rtl');
  return `${side}-${isRight ? 'right' : 'left'}`;
}

/** Executes syncPopupOptions for WarDateTimePicker. */
export function syncPopupOptions(host: DateTimePickerHost): void {
  Object.assign(host.popupOptions, {
    mode: 'popover',
    placement: getAskedPlacement(host),
    offset: host.popupOffset ?? 4,
    crossOffset: host.crossOffset ?? 0,
    topLayer: !host.disablePortal && host.portalTarget !== 'inline',
    strategy: host.positionStrategy ?? 'fixed',
    autoReposition: host.repositionOnResize !== false,
    ...(host.layerZIndex === undefined ? {} : { zIndex: host.layerZIndex }),
    flip: host.popupCollision ? host.popupCollision === 'flip' : host.flip,
    fallbackPlacements: host.fallbackPlacements,
    flipStrategy: host.flipStrategy,
    shift: host.popupCollision ? host.popupCollision !== 'none' : host.shift,
    limitShift: host.limitShift,
    boundary: host.collisionBoundary,
    collisionPadding: host.collisionPadding,
    onPlacement: (placement: string) => {
      host.resolvedPlacement = placement;
      host.emit('placement-change', { placement, physical: getPhysicalPlacement(host, placement) });
    },
    arrow: () =>
      host.showArrow
        ? (host.renderRoot.querySelector<HTMLElement>('[part=arrow]') ??
          undefined)
        : undefined,
    anchor: () => handleAnchorElement(host),
    dismissPointer:
      !host.keepOnOutside &&
      !host.modalPopup &&
      !(host.backdrop && host.closeOnBackdropClick === false),
    dismissFocus: !!host.closeOnTabOut,
    ignore: host.outsideIgnore,
  });
  // Read at the key press: the answer depends on what has the focus then.
  Object.defineProperty(host.popupOptions, 'dismissEscape', {
    configurable: true,
    enumerable: true,
    get: () => !host.keepOnEscape && !getEscapeTaken(host),
  });
}

/** Executes anchorElement for WarDateTimePicker. */
export function handleAnchorElement(host: DateTimePickerHost): HTMLElement | undefined {
  const target = host.positionTarget
    ? (host.ownerDocument.querySelector<HTMLElement>(host.positionTarget) ??
      undefined)
    : undefined;
  return (
    target ??
    host.renderRoot.querySelector<HTMLElement>('[part=base]') ??
    undefined
  );
}

/** Executes syncPopupBox for WarDateTimePicker. */
export function syncPopupBox(host: DateTimePickerHost): void {
  const box = host.renderRoot.querySelector<HTMLElement>('[part=popup]');
  if (box) {
    box.style.zIndex = host.zIndex === undefined ? '' : String(host.zIndex);
    box.style.maxHeight =
      host.maxPopupHeight === undefined ? '' : `${host.maxPopupHeight}px`;
    box.style.overflowY = host.maxPopupHeight === undefined ? '' : 'auto';
    box.style.setProperty('--_arrow-size', `${host.arrowSize ?? 8}px`);
  }
  const active =
    host.open && host.display === 'popup' && !!host.resizeBehavior;
  if (!active) {
    host.resizeCleanup?.();
    host.resizeCleanup = undefined;
    return;
  }
  if (host.resizeCleanup) return;
  const win = host.ownerDocument.defaultView;
  if (!win) return;
  const onResize = () => {
    if (host.resizeBehavior === 'close') host.hide();
    else host.reposition();
  };
  win.addEventListener('resize', onResize);
  host.resizeCleanup = () => win.removeEventListener('resize', onResize);
}

/** Executes reposition for WarDateTimePicker. */
export function handleReposition(host: DateTimePickerHost): void {
  host.popup?.update();
}

/** Executes syncScrollPolicy for WarDateTimePicker. */
export function syncScrollPolicy(host: DateTimePickerHost): void {
  const active = host.open && host.display === 'popup' && !!host.scrollPolicy;
  if (!active) {
    host.scrollCleanup?.();
    host.scrollCleanup = undefined;
    return;
  }
  if (host.scrollCleanup || host.scrollPolicy === 'reposition') return;
  const doc = host.ownerDocument;
  const inside = (e: Event) => e.composedPath().includes(host);
  if (host.scrollPolicy === 'close') {
    const close = (e: Event) => {
      if (!inside(e)) host.hide();
    };
    doc.addEventListener('scroll', close, true);
    host.scrollCleanup = () => {
      doc.removeEventListener('scroll', close, true);
    };
    return;
  }
  const block = (e: Event) => {
    if (!inside(e)) e.preventDefault();
  };
  const options = { passive: false, capture: true };
  doc.addEventListener('wheel', block, options);
  doc.addEventListener('touchmove', block, options);
  host.scrollCleanup = () => {
    doc.removeEventListener('wheel', block, options);
    doc.removeEventListener('touchmove', block, options);
  };
}

/** Executes focusOnOpenTarget for WarDateTimePicker. */
export function focusOnOpenTarget(host: DateTimePickerHost): void {
  if (host.focusOnOpen === false || host.initialFocus === 'none') return;
  const mode = host.initialFocus;
  if (mode === undefined) return;
  void host.updateComplete.then(() => {
    const root = host.renderRoot;
    const day =
      mode === 'selection-start'
        ? (host.rangeValue?.start ?? isoDay(formatTodayWall(host)))
        : mode === 'today'
          ? isoDay(formatTodayWall(host))
          : undefined;
    const target =
      (day ? root.querySelector<HTMLElement>(`[data-day="${day}"]`) : null) ??
      root.querySelector<HTMLElement>(
        '[data-cell]:not([aria-disabled="true"])',
      );
    target?.focus();
  });
}

/** Executes getResolvedPlacement for WarDateTimePicker. */
export function getResolvedPlacement(host: DateTimePickerHost): string {
  return host.resolvedPlacement ?? getAskedPlacement(host);
}

/** Lets the direction module, when the picker uses it, apply and watch the direction. */
export function syncDirectionObserver(host: DateTimePickerHost): void {
  const rules = featureModule<typeof import('./features/direction.js')>(host, 'direction');
  if (rules) rules.syncDirection(host);
  // `dir` is not a property that loads features, so a later `dir="auto"` asks here.
  else if ((host as unknown as HTMLElement).getAttribute('dir') === 'auto') void loadFeature(host, 'direction');
}

/** Executes rtlSign for WarDateTimePicker. */
export function handleRtlSign(host: DateTimePickerHost): number {
  return host.keyboardMode !== 'logical' && host.direction === 'rtl' ? -1 : 1;
}

/** Executes getResolvedDirection for WarDateTimePicker. */
export function getResolvedDirection(host: DateTimePickerHost): 'ltr' | 'rtl' {
  return host.direction;
}

/** Executes getComputedDirection for WarDateTimePicker. */
export function getComputedDirection(host: DateTimePickerHost): 'ltr' | 'rtl' {
  return host.direction;
}
