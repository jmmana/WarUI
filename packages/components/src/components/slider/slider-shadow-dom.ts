import { getActiveRenderRoot } from './slider-observers.js';
import type { SliderHost } from './slider-host.js';

/** Executes syncInitialLightDomSlots for the slider. */
export function syncInitialLightDomSlots(host: SliderHost): void {
  const labelNode = host.querySelector('[slot="label"]');
  if (labelNode) {
    host.isSlottedLabel = true;
    host.slottedLabelText = (labelNode.textContent ?? '').replace(/\s+/g, ' ').trim();
  }
  const headerNode = host.querySelector('[slot="header"]');
  if (headerNode) {
    host.isSlottedHeader = true;
    host.slottedHeaderText = (headerNode.textContent ?? '').replace(/\s+/g, ' ').trim();
  }
  const tooltipNode = host.querySelector('[slot="tooltip"]');
  if (tooltipNode) {
    host.isSlottedTooltip = true;
  }
  const emptyNode = host.querySelector('[slot="empty"]');
  if (emptyNode) {
    host.isSlottedEmpty = true;
  }
}

/** Executes onSlotChange for the slider. */
export function handleSlotChange(host: SliderHost, event: Event): void {
  const slot = event.target as HTMLSlotElement;
  const nodes = slot.assignedNodes({ flatten: true });
  const text = nodes
    .map((n) => n.textContent ?? '')
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  const hasNodes = nodes.some(
    (n) => n.nodeType === 1 || (n.textContent?.trim() ?? '') !== '',
  );
  if (slot.name === 'label') {
    host.isSlottedLabel = hasNodes;
    host.slottedLabelText = text;
  } else if (slot.name === 'header') {
    host.isSlottedHeader = hasNodes;
    host.slottedHeaderText = text;
  } else if (slot.name === 'tooltip') {
    host.isSlottedTooltip = hasNodes;
  } else if (slot.name === 'empty') {
    host.isSlottedEmpty = hasNodes;
  }
}

/** Executes applyCssomMap for the slider. */
export function applyCssomMap(host: SliderHost, el: HTMLElement | null | undefined, props: Record<string, string>, clearKeys: readonly string[],): void {
  if (!el) return;
  for (const key of clearKeys) {
    if (!(key in props) && el.style.getPropertyValue(key)) {
      el.style.removeProperty(key);
    }
  }
  for (const [key, val] of Object.entries(props)) {
    if (el.style.getPropertyValue(key) !== val) {
      el.style.setProperty(key, val);
    }
  }
}

/** Executes syncShadowStyles for the slider. */
export function syncShadowStyles(host: SliderHost): void {
  const data = host.pendingShadowStyles;
  const root = getActiveRenderRoot(host);
  if (!data || !root) return;

  syncTrackAndCompareStyles(root, host, data);

  syncThumbAndRangeStyles(root, host, data);

  syncMarkAndTickStyles(root, host, data);

  syncPreviewStyles(root, data, host);
}

/** Syncs the track, compare and arc wrapper inline styles. */
function syncTrackAndCompareStyles(root: ShadowRoot, host: SliderHost, data: { trackTouchAction: string; compareRatio: string; arcSizePx: number; thumbStyle: Record<string, string>; arcThumbStyle: Record<string, string>; fillStyle: Record<string, string>; railMediaImage: string; bufferedStyles: Record<string, string>[]; zoneStyles: Record<string, string>[]; chapterLefts: string[]; markStyles: Record<string, string>[]; markerStyles: Record<string, string>[]; pendingMarkerLeft: string; tickLefts: string[]; zoneLabelLefts: string[]; stopLefts: string[]; compareClip: string; compareDividerLeft: string; effectFilter: string; effectOpacity: string; speedDur: string; }) {
  const track = root.querySelector<HTMLElement>('.track');
  applyCssomMap(host, track,
    { 'touch-action': data.trackTouchAction },
    ['touch-action']);

  const compareStage = root.querySelector<HTMLElement>('.compare-stage');
  if (compareStage) {
    const cProps: Record<string, string> = {
      'touch-action': data.trackTouchAction,
    };
    if (data.compareRatio) cProps['--_compare-ratio'] = data.compareRatio;
    applyCssomMap(host, compareStage, cProps, [
      'touch-action',
      '--_compare-ratio',
    ]);
  }

  const compareAfter = root.querySelector<HTMLElement>(
    '[part="compare-after"]'
  );
  applyCssomMap(host, compareAfter,
    data.compareClip ? { 'clip-path': data.compareClip } : {},
    ['clip-path']);

  const compareDivider = root.querySelector<HTMLElement>(
    '[part="compare-divider"]'
  );
  applyCssomMap(host, compareDivider,
    data.compareDividerLeft ? { left: data.compareDividerLeft } : {},
    ['left']);

  const arcWrap = root.querySelector<HTMLElement>('.arc-wrap');
  if (arcWrap) {
    applyCssomMap(host, arcWrap,
      {
        '--_arc-size': `${data.arcSizePx}px`,
        'touch-action': data.trackTouchAction,
      },
      ['--_arc-size', 'touch-action']);
  }
}

/** Syncs the thumbs, fill, media rail, buffered ranges, zones and chapters. */
function syncThumbAndRangeStyles(root: ShadowRoot, host: SliderHost, data: { trackTouchAction: string; compareRatio: string; arcSizePx: number; thumbStyle: Record<string, string>; arcThumbStyle: Record<string, string>; fillStyle: Record<string, string>; railMediaImage: string; bufferedStyles: Record<string, string>[]; zoneStyles: Record<string, string>[]; chapterLefts: string[]; markStyles: Record<string, string>[]; markerStyles: Record<string, string>[]; pendingMarkerLeft: string; tickLefts: string[]; zoneLabelLefts: string[]; stopLefts: string[]; compareClip: string; compareDividerLeft: string; effectFilter: string; effectOpacity: string; speedDur: string; }) {
  const linearThumb = root.querySelector<HTMLElement>('.track > .thumb');
  applyCssomMap(host, linearThumb, data.thumbStyle, [
    'left',
    'top',
    'bottom',
    'transform',
  ]);

  const arcThumb = root.querySelector<HTMLElement>('.arc-wrap > .thumb');
  applyCssomMap(host, arcThumb, data.arcThumbStyle, ['left', 'top']);

  const fill = root.querySelector<HTMLElement>('.fill');
  applyCssomMap(host, fill, data.fillStyle, [
    'left',
    'right',
    'top',
    'bottom',
    'width',
    'height',
  ]);

  const railMedia = root.querySelector<HTMLElement>('.rail-media');
  applyCssomMap(host, railMedia,
    data.railMediaImage
      ? { 'background-image': data.railMediaImage }
      : {},
    ['background-image']);

  syncRangeListStyles(root, host, data);
}

/** Syncs the buffered ranges, zones and chapters. */
function syncRangeListStyles(root: ShadowRoot, host: SliderHost, data: { trackTouchAction: string; compareRatio: string; arcSizePx: number; thumbStyle: Record<string, string>; arcThumbStyle: Record<string, string>; fillStyle: Record<string, string>; railMediaImage: string; bufferedStyles: Record<string, string>[]; zoneStyles: Record<string, string>[]; chapterLefts: string[]; markStyles: Record<string, string>[]; markerStyles: Record<string, string>[]; pendingMarkerLeft: string; tickLefts: string[]; zoneLabelLefts: string[]; stopLefts: string[]; compareClip: string; compareDividerLeft: string; effectFilter: string; effectOpacity: string; speedDur: string; }) {
  root
    .querySelectorAll<HTMLElement>('.buffered-range')
    .forEach((node, idx) => {
      applyCssomMap(host, node, data.bufferedStyles[idx] ?? {}, [
        'left',
        'right',
        'top',
        'bottom',
        'width',
        'height',
      ]);
    });

  root.querySelectorAll<HTMLElement>('.zone').forEach((node, idx) => {
    applyCssomMap(host, node, data.zoneStyles[idx] ?? {}, [
      'left',
      'right',
      'top',
      'bottom',
      'width',
      'height',
    ]);
  });

  root.querySelectorAll<HTMLElement>('.chapter').forEach((node, idx) => {
    const left = data.chapterLefts[idx];
    applyCssomMap(host, node, left ? { left } : {}, ['left']);
  });
}

/** Syncs the marks, markers, ticks, labels and stops. */
function syncMarkAndTickStyles(root: ShadowRoot, host: SliderHost, data: { trackTouchAction: string; compareRatio: string; arcSizePx: number; thumbStyle: Record<string, string>; arcThumbStyle: Record<string, string>; fillStyle: Record<string, string>; railMediaImage: string; bufferedStyles: Record<string, string>[]; zoneStyles: Record<string, string>[]; chapterLefts: string[]; markStyles: Record<string, string>[]; markerStyles: Record<string, string>[]; pendingMarkerLeft: string; tickLefts: string[]; zoneLabelLefts: string[]; stopLefts: string[]; compareClip: string; compareDividerLeft: string; effectFilter: string; effectOpacity: string; speedDur: string; }) {
  root.querySelectorAll<HTMLElement>('.mark').forEach((node, idx) => {
    applyCssomMap(host, node, data.markStyles[idx] ?? {}, [
      'left',
      'top',
      'bottom',
      'transform',
    ]);
  });

  root.querySelectorAll<HTMLElement>('.marker').forEach((node, idx) => {
    applyCssomMap(host, node, data.markerStyles[idx] ?? {}, [
      'left',
      'top',
      'bottom',
      'transform',
    ]);
  });

  const pendingMarker = root.querySelector<HTMLElement>('.pending-marker');
  applyCssomMap(host, pendingMarker,
    data.pendingMarkerLeft ? { left: data.pendingMarkerLeft } : {},
    ['left']);

  root.querySelectorAll<HTMLElement>('.tick').forEach((node, idx) => {
    const left = data.tickLefts[idx];
    applyCssomMap(host, node, left ? { left } : {}, ['left']);
  });

  root.querySelectorAll<HTMLElement>('.zone-label').forEach((node, idx) => {
    const left = data.zoneLabelLefts[idx];
    applyCssomMap(host, node, left ? { left } : {}, ['left']);
  });

  root.querySelectorAll<HTMLElement>('.stop').forEach((node, idx) => {
    const left = data.stopLefts[idx];
    applyCssomMap(host, node, left ? { left } : {}, ['left']);
  });
}

/** Syncs the effect and speed preview styles. */
function syncPreviewStyles(root: ShadowRoot, data: { trackTouchAction: string; compareRatio: string; arcSizePx: number; thumbStyle: Record<string, string>; arcThumbStyle: Record<string, string>; fillStyle: Record<string, string>; railMediaImage: string; bufferedStyles: Record<string, string>[]; zoneStyles: Record<string, string>[]; chapterLefts: string[]; markStyles: Record<string, string>[]; markerStyles: Record<string, string>[]; pendingMarkerLeft: string; tickLefts: string[]; zoneLabelLefts: string[]; stopLefts: string[]; compareClip: string; compareDividerLeft: string; effectFilter: string; effectOpacity: string; speedDur: string; }, host: SliderHost) {
  const effectPreview = root.querySelector<HTMLElement>('.effect-preview');
  if (effectPreview) {
    const eProps: Record<string, string> = {};
    if (data.effectFilter) eProps.filter = data.effectFilter;
    if (data.effectOpacity) eProps.opacity = data.effectOpacity;
    applyCssomMap(host, effectPreview, eProps, ['filter', 'opacity']);
  }

  const speedPreview = root.querySelector<HTMLElement>('.speed-preview');
  applyCssomMap(host, speedPreview,
    data.speedDur ? { '--_speed-dur': data.speedDur } : {},
    ['--_speed-dur']);
}

/** Executes syncNonce for the slider. */
export function syncNonce(host: SliderHost): void {
  const effectiveNonce =
    host.nonce?.trim() ||
    (
      globalThis as unknown as {
        litNonce?: string;
      }
    ).litNonce?.trim() ||
    '';
  if (!effectiveNonce) return;
  for (const root of [host.shadowRoot, host.portalShadowRoot]) {
    if (!root) continue;
    for (const styleEl of root.querySelectorAll('style')) {
      if (styleEl.getAttribute('nonce') !== effectiveNonce) {
        styleEl.setAttribute('nonce', effectiveNonce);
      }
    }
  }
}
