import type * as Layout from './features/layout.js';
import type * as Persistence from './features/persistence.js';
import { nearestDetent, parseSnapPoints, resolveDetents, type WarBottomSheetDetent, type WarBottomSheetSnapPoint } from './sheet-geometry.js';
import type { WarBottomSheetSnapDetail, WarBottomSheetGeometryDetail } from './sheet-types.js';
import { PRESETS } from './sheet-constants.js';
import type { BottomSheetHost } from './sheet-host.js';
import type { WarBottomSheet } from './war-bottom-sheet.js';

/** Computes surface for WarBottomSheet. */
export function surface(host: BottomSheetHost): HTMLElement | null {
  return host.renderRoot.querySelector<HTMLElement>('.panel');
}

/** Computes body for WarBottomSheet. */
export function body(host: BottomSheetHost): HTMLElement | null {
  if (host.headless)
    return host.querySelector<HTMLElement>('[data-war-body]');
  return host.renderRoot.querySelector<HTMLElement>('.body');
}

/** Computes hostSize for WarBottomSheet. */
export function hostSize(host: BottomSheetHost): { width: number; height: number } {
  const view = host.ownerDocument.defaultView;
  const parent = host.contained ? host.parentElement : null;
  return {
    width: parent?.clientWidth || view?.innerWidth || 0,
    height: parent?.clientHeight || view?.innerHeight || 0,
  };
}

/** Computes keyboard for WarBottomSheet. */
export function keyboard(host: BottomSheetHost): number {
  if (host.keyboardInset) return host.keyboardInset;
  const view = host.ownerDocument.defaultView;
  const viewport = view?.visualViewport;
  if (!host.adjustForKeyboard || !view || !viewport) return 0;
  return Math.max(
    0,
    Math.round(view.innerHeight - viewport.height - viewport.offsetTop),
  );
}

/** Computes points for WarBottomSheet. */
export function points(host: BottomSheetHost): WarBottomSheetSnapPoint[] {
  if (host.takeover) return [{ id: 'takeover', size: '100%' }];
  return parseSnapPoints(
    host.profile?.snapPoints ??
      (host.snapPoints || PRESETS[host.preset]?.snapPoints || 'content'),
  );
}

/** Executes selectProfile for WarBottomSheet. */
export function selectProfile(host: BottomSheetHost): void {
  const { width } = host.hostSize;
  host.profile =
    [...host.profiles]
      .sort((a, b) => b.minWidth - a.minWidth)
      .find((entry) => width >= entry.minWidth) ?? null;
}

/** Executes contentHeight for WarBottomSheet. */
export function contentHeight(host: BottomSheetHost): number {
  const panel = host.surface;
  if (!panel) return 0;
  let total = 0;
  for (const child of panel.children) {
    const element = child as HTMLElement;
    if (element.matches('.handle.outside,.live')) continue;
    if (element === host.body) {
      const style = getComputedStyle(element);
      const slot = element.querySelector('slot:not([name])');
      let inner = 0;
      const assigned =
        (slot as HTMLSlotElement | null)?.assignedElements() ?? [];
      for (const node of [...assigned, ...element.children])
        if (node.tagName !== 'SLOT' && node !== slot)
          inner += (node as HTMLElement).offsetHeight;
      total +=
        inner +
        parseFloat(style.paddingTop || '0') +
        parseFloat(style.paddingBottom || '0') +
        // Child margins are not part of offsetHeight.
        assigned.length * 8;
    } else total += element.offsetHeight;
  }
  return Math.ceil(total) + 2;
}

/** Executes initialSnap for WarBottomSheet. */
export function initialSnap(host: BottomSheetHost): string {
  host.resolveProfile();
  const points = host.points.filter((point) => !point.disabled);
  const stored = host.getStoredSnap();
  const wanted = [
    stored,
    host.defaultSnapPoint,
    host.profile?.initial,
    host.controlledSnap ? host.snapPoint : '',
  ];
  return (
    wanted.find((id) => id && points.some((point) => point.id === id)) ??
    points[0]?.id ??
    'content'
  );
}

/** Executes layout for WarBottomSheet. */
export function layout(host: BottomSheetHost): void {
  const panel = host.surface;
  if (!panel || !host.isTarget) return;
  host.resolveProfile();
  const bottom = host.bottomOffset + host.keyboard;
  const available = Math.max(
    0,
    host.hostSize.height - host.topClearance - bottom,
  );
  const next = resolveDetents(host.points, {
    available,
    content: host.getContentHeight() || available * 0.5,
    min: host.minHeight,
    max: host.maxHeight || available,
  });
  const previous = host.resolved.find(
    (detent) => detent.id === host.snapPoint,
  );
  host.resolved = next;
  let active = next.find(
    (detent) => detent.id === host.snapPoint && !detent.disabled,
  );
  active ??= nearestDetent(
    next,
    previous?.height ?? host.lastHeight ?? next[0]!.height,
  );
  if (!active) return;
  panel.style.setProperty('--war-sheet-bottom', `${bottom}px`);
  const signature = JSON.stringify([next, bottom]);
  const changed = signature !== host.signature;
  const first = host.signature === '';
  host.signature = signature;
  if (!host.gesture || host.gesture.mode === 'pending') {
    const moved = active.id !== host.snapPoint;
    host.snapPoint = active.id;
    host.renderValue(active.height);
    if (first || moved) host.applySettled(active);
  }
  if (changed) {
    host.emit<WarBottomSheetGeometryDetail>('geometry-change', {
      getDetents: host.detents,
    });
    host.requestUpdate();
  }
}

/** Executes paint for WarBottomSheet. */
export function paint(host: BottomSheetHost, height: number): void {
  host.lastHeight = height;
  const panel = host.surface;
  if (!panel) return;
  panel.style.setProperty('height', `${height}px`);
  panel.style.removeProperty('--war-sheet-offset');
  panel.classList.toggle(
    'flat',
    host.flattenOnFullHeight && height >= host.hostSize.height - 1,
  );
  host.applyReserve(height);
}

/** Executes rest for WarBottomSheet. */
export function rest(host: BottomSheetHost, restore: boolean): void {
  const root = host.renderRoot.querySelector<HTMLElement>('.root');
  root?.removeAttribute('data-dragging');
  root?.removeAttribute('data-swipe-x');
  host.surface?.style.removeProperty('--war-sheet-x');
  host.renderRoot
    .querySelector<HTMLElement>('.scrim')
    ?.style.removeProperty('--war-sheet-scrim-progress');
  const active = host.resolved.find((detent) => detent.id === host.snapPoint);
  if (restore && active) host.renderValue(active.height);
}

/** Executes settle for WarBottomSheet. */
export function settle(host: BottomSheetHost, detent: WarBottomSheetDetent): void {
  const moved = detent.id !== host.snapPoint;
  host.snapPoint = detent.id;
  host.renderValue(detent.height);
  host.syncHooks();
  if (moved) host.applySettled(detent);
  host.requestUpdate();
}

/** Executes settled for WarBottomSheet. */
export function settled(host: BottomSheetHost, detent: WarBottomSheetDetent): void {
  host.emit<WarBottomSheetSnapDetail>('snap-settle', {
    id: detent.id,
    getHeight: detent.height,
  });
  host.announcement = host.announceDetents ? host.getValueText(detent) : '';
  host.feature<typeof Persistence>('persistence')?.saveSnap(host as unknown as WarBottomSheet, detent.id);
  host.syncHooks();
  host.requestUpdate();
}

/** Executes storedSnap for WarBottomSheet. */
export function storedSnap(host: BottomSheetHost): string {
  return (
    host.feature<typeof Persistence>('persistence')?.storedSnap(host as unknown as WarBottomSheet) ?? ''
  );
}

/** Executes reserve for WarBottomSheet. */
export function reserve(host: BottomSheetHost, height: number): void {
  host.feature<typeof Layout>('layout')?.reserve(host as unknown as WarBottomSheet, height);
}

/** Executes proposeSnap for WarBottomSheet. */
export function proposeSnap(host: BottomSheetHost, detent: WarBottomSheetDetent): void {
  host.emit<WarBottomSheetSnapDetail>('snap-change', {
    id: detent.id,
    getHeight: detent.height,
  });
  // Controlled snap: the owner answers by setting `snapPoint`.
  if (host.controlledSnap) host.applyRest(true);
  else host.applySettle(detent);
}
