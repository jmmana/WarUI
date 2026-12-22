import type { SidebarHost } from './sidebar-host.js';

/** Executes mediaBelow for WarSidebar. */
export function mediaBelow(host: SidebarHost, width: number): MediaQueryList | undefined {
  return width > 0
    ? host.ownerDocument.defaultView?.matchMedia?.(
        `(max-width: ${width - 0.02}px)`,
      )
    : undefined;
}

/** Handles onMedia callback for WarSidebar. */
export function onMedia(host: SidebarHost): void {
  host.put('narrow', host.media?.matches ?? false);
}

/** Executes watchBreakpoint for WarSidebar. */
export function watchBreakpoint(host: SidebarHost): void {
  host.media?.removeEventListener('change', host.onMedia);
  host.media =
    host.resizeMode === 'container'
      ? undefined
      : host.mediaBelow(host.breakpoint);
  host.media?.addEventListener('change', host.onMedia);
  host.onMedia();
}

/** Handles onAuto callback for WarSidebar. */
export function onAuto(host: SidebarHost): void {
  host.applyAuto(host.autoMedia?.matches ?? false);
}

/** Executes applyAuto for WarSidebar. */
export function applyAuto(host: SidebarHost, small: boolean): void {
  if (small && host.beforeAuto === undefined) {
    host.beforeAuto = host.collapsed;
    host.collapsed = true;
  } else if (!small && host.beforeAuto !== undefined) {
    host.collapsed = host.beforeAuto;
    host.beforeAuto = undefined;
  }
}

/** Executes watchAutoCollapse for WarSidebar. */
export function watchAutoCollapse(host: SidebarHost): void {
  host.autoMedia?.removeEventListener('change', host.onAuto);
  host.autoMedia = host.mediaBelow(host.autoCollapse);
  host.autoMedia?.addEventListener('change', host.onAuto);
  if (host.autoMedia) host.onAuto();
}

/** Executes onResize for WarSidebar. */
export function onResize(host: SidebarHost): void {
  const available = host.parentElement?.clientWidth ?? 0;
  if (host.resizeMode === 'container' && host.breakpoint > 0 && available)
    host.put('narrow', available < host.breakpoint);
  if (host.minContentWidth > 0 && available) host.fit(available);
  const width = host.offsetWidth;
  if (width !== host.lastWidth) {
    host.lastWidth = width;
    host.style.setProperty('--war-sidebar-current-width', `${width}px`);
    host.change('resize', '', { value: width, programmatic: true });
  }
}

/** Computes floating for WarSidebar. */
export function floating(host: SidebarHost): boolean {
  return host.overlay || host.ui.narrow;
}

/** Computes rail for WarSidebar. */
export function rail(host: SidebarHost): boolean {
  return (
    !host.floating &&
    (host.collapsed || (host.pinnable && !host.pinned && !host.ui.peek))
  );
}

/** Executes setWidth for WarSidebar. */
export function setWidth(host: SidebarHost, value: number): void {
  host.width = Math.round(
    Math.min(host.maxWidth, Math.max(host.minWidth, value)),
  );
  host.save({ width: host.width });
  host.change('change', '', { action: 'width', value: host.width });
}

export {
  applyDragWidth as dragTo,
  handleResizeStart as startResize,
  handleResizeKey as resizeKey,
} from './features/adjust.js';
