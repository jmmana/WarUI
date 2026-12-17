/**
 * Label overflow (`overflow`, `max-lines`, `label-lines`, a breakpoint map or
 * the provider value): ellipsis, clip, wrap and line clamping, and the
 * truncation measurement that reports `war-button-overflow-change`.
 */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import { enumOr } from '../../../base/variants.js';
import {
  applyListeners,
  emitButtonEvent,
  getButtonBase,
  getButtonRuntime,
  setBaseStyles,
} from '../button-host.js';
import { BUTTON_OVERFLOWS } from '../button-layout.js';
import {
  applyLayoutFallback,
  getBaseLayoutValue,
  getLayoutValue,
} from '../button-layout-rules.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    :host [part='base'][data-overflow='wrap']:not([data-variant='link']) {
      block-size: auto;
    }

    [part='base'][data-overflow='ellipsis'] [part='label'] {
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    [part='base'][data-overflow='clip'] [part='label'] {
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: clip;
      white-space: nowrap;
    }

    [part='base'][data-overflow='wrap'] [part='label'] {
      white-space: normal;
      overflow-wrap: anywhere;
      word-break: normal;
      line-height: max(1.2, var(--war-button-line-height, 1.35));
    }

    [part='base'][data-overflow='wrap'][data-max-lines='1'] [part='label'] {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    [part='base'][data-overflow='wrap'][data-clamped] [part='label'] {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: var(--_btn-max-lines, 2);
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
`;

/** Measures whether the label is truncated or spans several lines; reports changes. */
export function measureLabelOverflow(host: WarButton): void {
  const label = host.renderRoot?.querySelector<HTMLElement>('[part=label]');
  if (!label) return;
  const runtime = getButtonRuntime(host);
  const overflow = getButtonBase(host)?.dataset['overflow'] ?? 'visible';
  const isClamped =
    overflow === 'wrap' && host.maxLines !== undefined && host.maxLines >= 1;
  const truncated =
    overflow === 'ellipsis' || overflow === 'clip' || isClamped
      ? label.scrollWidth > label.clientWidth + 0.5 ||
        (isClamped && label.scrollHeight > label.clientHeight + 0.5)
      : false;
  let isChanged = false;
  if (truncated !== Boolean(runtime.isLabelTruncated)) {
    isChanged = true;
    runtime.isLabelTruncated = truncated;
    if (!truncated) runtime.tooltipOpen = runtime.tooltipDismissed = false;
    host.onOverflowChange?.(truncated);
    emitButtonEvent(host, 'button-overflow-change', { truncated });
  }
  let isMultiline = false;
  if (overflow === 'wrap' && !isClamped) {
    const lineHeight = Number.parseFloat(
      host.ownerDocument.defaultView?.getComputedStyle(label).lineHeight ?? '',
    );
    isMultiline =
      lineHeight > 0 && label.getBoundingClientRect().height > lineHeight * 1.5;
  }
  if (isMultiline !== Boolean(runtime.isMultiline)) {
    isChanged = true;
    runtime.isMultiline = isMultiline;
  }
  if (isChanged) host.requestUpdate();
}

/** Writes the overflow, line clamp and multiline marks on the base part. */
function writeOverflowMarks(host: WarButton): void {
  const base = getButtonBase(host);
  const overflow = getBaseLayoutValue(
    host,
    getLayoutValue(host, 'overflow'),
    'visible',
    (value) => enumOr(value, BUTTON_OVERFLOWS, undefined),
  );
  const lines = host.maxLines ?? host.labelLines;
  const clamped =
    overflow === 'wrap' &&
    lines !== undefined &&
    Number.isFinite(lines) &&
    lines > 1
      ? String(Math.round(lines))
      : undefined;
  setAttributeValue(base, 'data-overflow', overflow);
  setAttributeValue(
    base,
    'data-max-lines',
    host.maxLines === undefined ? undefined : String(host.maxLines),
  );
  setAttributeValue(base, 'data-clamped', clamped !== undefined);
  setAttributeValue(
    base,
    'data-multiline',
    Boolean(getButtonRuntime(host).isMultiline),
  );
  setBaseStyles(host, 'overflow', { '--_btn-max-lines': clamped });
}

/** Repairs the mode, writes the overflow marks and re-measures on resize, fonts and slot changes. */
export function createController(host: WarButton): WarFeatureController {
  let observer: ResizeObserver | undefined;
  const measure = () => measureLabelOverflow(host);
  return {
    hostConnected() {
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(measure);
        observer.observe(host);
      }
      void host.ownerDocument.fonts?.ready?.then(() => {
        if (host.isConnected) measure();
      });
    },
    hostDisconnected() {
      observer?.disconnect();
      observer = undefined;
    },
    willUpdate(changed) {
      applyLayoutFallback(host, changed, 'overflow', BUTTON_OVERFLOWS, 'visible');
    },
    updated() {
      writeOverflowMarks(host);
      applyListeners(
        host.renderRoot?.querySelector('[part=label] slot:not([name])'),
        'overflow',
        { slotchange: () => queueMicrotask(measure) },
      );
      measure();
    },
  };
}
