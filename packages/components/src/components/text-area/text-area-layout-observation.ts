import {
  type WarTextAreaContainerSize,
  normalizeResizeMode,
  parseMinSizeConstraint,
  resolveContainerTier,
  observeSharedResize,
} from './text-area-reliability-helpers.js';
import type { WarTextAreaContainerResizeDetail } from './text-area-feature-event-types.js';
import { WarUITestMode } from '../../base/dev-warn.js';
import { normalizeScrollbar } from './text-area-presentation-helpers.js';
import {
  resolveEffectiveBoxConfig,
  syncAutoGrow,
  syncGutterHeights,
} from './text-area-layout-sizing.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Current measured container dimensions and responsive tier. */
export function getContainerSize(
  host: WarTextAreaHost,
): WarTextAreaContainerSize {
  const mode = normalizeResizeMode(host.resizeMode);
  const tier = mode === 'compact' ? 'compact' : host.containerTierState;
  return {
    width: host.containerWidthPx,
    height: host.containerHeightPx,
    tier,
    hidden: host.isContainerHidden,
  };
}

/** Attach resize observation for the text area. @exception default-path */
export function applyResizeObservation(host: WarTextAreaHost): void {
  host.unobserveSharedResize?.();
  host.unobserveSharedResize = undefined;
  host.resizeObserver?.disconnect();
  host.resizeObserver = undefined;

  if (!host.isConnected) return;
  const mode = normalizeResizeMode(host.resizeMode);
  if (mode === 'none') return;

  const handleMeasurement = createMeasurementHandler(host, mode);

  if (host.sharedObservers) {
    host.unobserveSharedResize = observeSharedResize(host, handleMeasurement);
    return;
  }
  if (typeof ResizeObserver !== 'undefined') {
    host.resizeObserver = new ResizeObserver((entries) => {
      handleMeasurement(entries[0]);
    });
    host.resizeObserver.observe(host);
  }
}

/** Creates the callback that measures the host and reports container resizes. @exception default-path */
function createMeasurementHandler(host: WarTextAreaHost, mode: string) {
  return (entry?: ResizeObserverEntry): void => {
    if (!host.isConnected) return;
    const rect = entry?.contentRect;
    const width = rect
      ? Math.round(rect.width)
      : Math.round(host.getBoundingClientRect().width);
    const height = rect
      ? Math.round(rect.height)
      : Math.round(host.getBoundingClientRect().height);
    const hidden = width === 0 || height === 0;
    host.containerWidthPx = width;
    host.containerHeightPx = height;
    host.isContainerHidden = hidden;
    if (hidden) return;

    const { minWidthPx } = parseMinSizeConstraint(host.minSize);
    const nextTier = mode === 'compact' ? 'compact' : resolveContainerTier(width, minWidthPx);
    const sizeKey = `${width}x${height}:${nextTier}`;
    if (sizeKey === host.lastReportedSizeKey) return;
    host.lastReportedSizeKey = sizeKey;

    if (host.containerTierState !== nextTier) {
      host.containerTierState = nextTier;
    }
    host.emit<WarTextAreaContainerResizeDetail>('text-area-container-resize', {
      width,
      height,
      tier: nextTier,
      hidden: false,
    });
    applyBatchedLayoutSync(host, ['autogrow', 'scroll', 'gutter']);
  };
}

/** Schedule batched layout sync for the text area. */
export function applyBatchedLayoutSync(
  host: WarTextAreaHost,
  reasons: readonly ('autogrow' | 'scroll' | 'gutter')[],
): void {
  for (const r of reasons) host.layoutSyncPendingReasons.add(r);
  if (
    host.layoutSyncFrameId !== undefined ||
    host.isLayoutSyncMicrotaskPending
  ) {
    return;
  }
  host.perfTracker.batchedUpdates += 1;
  const win = host.ownerDocument.defaultView;
  if (
    win &&
    typeof win.requestAnimationFrame === 'function' &&
    !WarUITestMode.instantTransitions
  ) {
    host.layoutSyncFrameId = win.requestAnimationFrame(() => {
      host.layoutSyncFrameId = undefined;
      handleFlushBatchedLayoutSync(host);
    });
    return;
  }
  host.isLayoutSyncMicrotaskPending = true;
  queueMicrotask(() => {
    host.isLayoutSyncMicrotaskPending = false;
    handleFlushBatchedLayoutSync(host);
  });
}

/** Flush batched layout sync for the text area. */
export function handleFlushBatchedLayoutSync(host: WarTextAreaHost): void {
  if (!host.isConnected) {
    host.layoutSyncPendingReasons.clear();
    return;
  }
  const reasons = new Set(host.layoutSyncPendingReasons);
  host.layoutSyncPendingReasons.clear();
  if (reasons.has('autogrow') && resolveEffectiveBoxConfig(host).autoGrow) {
    syncAutoGrow(host);
  }
  if (reasons.has('scroll')) syncScrollCues(host);
  if (reasons.has('gutter')) syncGutterHeights(host);
}

/** Sync backdrop scroll for the text area. @exception default-path */
export function syncBackdropScroll(host: WarTextAreaHost): void {
  const textarea = host.textareaElement;
  if (!textarea) return;
  const backdrop = host.backdropElement;
  if (backdrop) {
    backdrop.scrollTop = textarea.scrollTop;
    backdrop.scrollLeft = textarea.scrollLeft;
  }
  const cursorLayer = host.shadowRoot?.querySelector<HTMLElement>(
    '[part="remote-cursors"]',
  );
  if (cursorLayer) {
    cursorLayer.scrollTop = textarea.scrollTop;
    cursorLayer.scrollLeft = textarea.scrollLeft;
  }
  const gutter = host.gutterElement;
  if (gutter) {
    gutter.scrollTop = textarea.scrollTop;
  }
}

/** Sync scroll cues for the text area. @exception default-path */
export function syncScrollCues(host: WarTextAreaHost): void {
  const textarea = host.textareaElement;
  const wrapper = host.shadowRoot?.querySelector<HTMLElement>(
    '[part="textarea-wrapper"]',
  );
  if (!textarea || !wrapper) return;
  const mode = normalizeScrollbar(host.scrollbar);
  if (mode === 'native' || mode === 'hidden') {
    wrapper.classList.remove('can-scroll-top', 'can-scroll-bottom');
    return;
  }
  host.perfTracker.layoutReadCount += 1;
  const maxScroll = textarea.scrollHeight - textarea.clientHeight;
  const scrollTop = textarea.scrollTop;
  const canTop = scrollTop > 1;
  const canBottom = maxScroll > 1 && scrollTop < maxScroll - 1;
  wrapper.classList.toggle('can-scroll-top', canTop);
  wrapper.classList.toggle('can-scroll-bottom', canBottom);
}
