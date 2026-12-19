import { isCurrentlyInvalidState, isEmptyStateCheck } from './slider-validation-getters.js';
import { getEffectivePrecision, getEffectiveOrientation, getEffectiveStep } from './slider-scale-getters.js';
import { isPendingStatus, getBounds } from './slider-option-getters.js';
import { getEffectiveScale, getEffectiveType } from './slider-locale-props.js';
import { getEffectiveAnimate } from './slider-reliability-ops.js';
import { nothing, render } from 'lit';
import { scaledValueToPercent, type WarSliderDebugState } from './slider-model.js';
import type { SliderHost } from './slider-host.js';
import { getCurrentTime } from './slider-clock.js';

/** Executes resolvePortalContainer for the slider. */
export function resolvePortalContainer(host: SliderHost): HTMLElement | null {
  if (!host.container) return null;
  if (typeof host.container === 'string') {
    const sel = host.container.trim();
    if (!sel) return null;
    const root = host.getRootNode();
    if (root instanceof ShadowRoot || root instanceof Document) {
      const scoped = root.querySelector<HTMLElement>(sel);
      if (scoped) return scoped;
    }
    return host.ownerDocument?.querySelector<HTMLElement>(sel) ?? null;
  }
  if (typeof (host.container).appendChild === 'function') {
    return host.container;
  }
  return null;
}

/** Executes syncPortal for the slider. */
export function syncPortal(host: SliderHost): void {
  const target =
    host.floating && host.popoverOpen ? resolvePortalContainer(host) : null;
  if (!target || !host.isConnected) {
    closePortal(host);
    return;
  }
  const doc = host.ownerDocument;
  if (!doc) return;
  if (!host.portalHostEl || !host.portalShadowRoot) {
    const portalHost = doc.createElement('div');
    portalHost.setAttribute('data-war-slider-portal', '');
    const shadow = portalHost.attachShadow({ mode: 'open' });
    const styleEl = doc.createElement('style');
    styleEl.setAttribute('data-war-slider-portal-styles', '');
    styleEl.textContent = ((host.constructor as unknown as { getPortalCssText(): string }).getPortalCssText());
    shadow.appendChild(styleEl);
    host.portalHostEl = portalHost;
    host.portalShadowRoot = shadow;
  }
  if (host.portalTargetContainer !== target || !host.portalHostEl.isConnected) {
    target.appendChild(host.portalHostEl);
    host.portalTargetContainer = target;
  }
  host.portalCleanupTheme?.();
  host.portalCleanupTheme = host.inheritThemeTo(host.portalHostEl);
  host.portalHostEl.setAttribute('dir', host.resolvedDirection);
  const prefix = host.tagPrefix?.trim();
  if (prefix) {
    host.portalHostEl.setAttribute('data-tag-prefix', prefix);
  } else {
    host.portalHostEl.removeAttribute('data-tag-prefix');
  }
  render(host.lastPortalPopoverTemplate, host.portalShadowRoot, { host: host });
}

/** Executes cleanupPortal for the slider. */
export function closePortal(host: SliderHost): void {
  if (host.portalShadowRoot) {
    render(nothing, host.portalShadowRoot, { host: host });
  }
  host.portalCleanupTheme?.();
  host.portalCleanupTheme = null;
  if (host.portalHostEl) {
    host.portalHostEl.remove();
  }
  host.portalHostEl = null;
  host.portalShadowRoot = null;
  host.portalTargetContainer = null;
  host.lastPortalPopoverTemplate = nothing;
}

/** Executes getState for the slider. */
export function getState(host: SliderHost): WarSliderDebugState {
  const { min, max } = getBounds(host);
  const pct = computeValuePercent(host, min, max);
  return {
    value: host.getValue(),
    rawValue: host.internalRaw,
    defaultValue: host.getDefaultValue(),
    min,
    max,
    step: getEffectiveStep(host),
    precision: getEffectivePrecision(host),
    percent: pct,
    type: getEffectiveType(host),
    scale: getEffectiveScale(host),
    orientation: getEffectiveOrientation(host),
    direction: host.resolvedDirection,
    disabled: host.disabled,
    readOnly: host.readOnly,
    controlled: host.controlled,
    dirty: host.isDirty,
    touched: host.isTouched,
    valid: !isCurrentlyInvalidState(host),
    invalid: isCurrentlyInvalidState(host),
    busy: host.isBusy,
    pending: isPendingStatus(host),
    dragging: host.isDragging,
    hovering: host.isHovering,
    pressed: host.isPressed,
    focused: host.isFocused,
    muted: host.muted,
    scheduleActive: host.isScheduleActive,
    stats: host.getStats(),
    loading: host.loading,
    errorState: host.errorState || host.boundaryErrorState !== null,
    empty: isEmptyStateCheck(host),
    paused: host.paused,
    animate: getEffectiveAnimate(host),
    locale: host.resolvedLocale,
    clockTime: getCurrentTime(host),
    eventLogCount: host.eventLogEntries.length,
    perf: host.getPerfMetrics(),
    dataSummary: host.getDataSummary(),
    lazyFeatures: { ...host.lazyFeatureStatuses },
  };
}

/** Computes the rounded percent position of the current value. */
function computeValuePercent(host: SliderHost, min: number, max: number) {
  return Math.round(
    scaledValueToPercent(
      host.internalRaw,
      min,
      max,
      getEffectiveScale(host),
      host.scaleExponent,
      host.scaleFn
    ) * 100
  ) / 100;
}
