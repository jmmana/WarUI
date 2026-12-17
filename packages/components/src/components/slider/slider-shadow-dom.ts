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

  const track = root.querySelector<HTMLElement>('.track');
  host.applyCssomMap(
    track,
    { 'touch-action': data.trackTouchAction },
    ['touch-action'],
  );

  const compareStage = root.querySelector<HTMLElement>('.compare-stage');
  if (compareStage) {
    const cProps: Record<string, string> = {
      'touch-action': data.trackTouchAction,
    };
    if (data.compareRatio) cProps['--_compare-ratio'] = data.compareRatio;
    host.applyCssomMap(compareStage, cProps, [
      'touch-action',
      '--_compare-ratio',
    ]);
  }

  const compareAfter = root.querySelector<HTMLElement>(
    '[part="compare-after"]',
  );
  host.applyCssomMap(
    compareAfter,
    data.compareClip ? { 'clip-path': data.compareClip } : {},
    ['clip-path'],
  );

  const compareDivider = root.querySelector<HTMLElement>(
    '[part="compare-divider"]',
  );
  host.applyCssomMap(
    compareDivider,
    data.compareDividerLeft ? { left: data.compareDividerLeft } : {},
    ['left'],
  );

  const arcWrap = root.querySelector<HTMLElement>('.arc-wrap');
  if (arcWrap) {
    host.applyCssomMap(
      arcWrap,
      {
        '--_arc-size': `${data.arcSizePx}px`,
        'touch-action': data.trackTouchAction,
      },
      ['--_arc-size', 'touch-action'],
    );
  }

  const linearThumb = root.querySelector<HTMLElement>('.track > .thumb');
  host.applyCssomMap(linearThumb, data.thumbStyle, [
    'left',
    'top',
    'bottom',
    'transform',
  ]);

  const arcThumb = root.querySelector<HTMLElement>('.arc-wrap > .thumb');
  host.applyCssomMap(arcThumb, data.arcThumbStyle, ['left', 'top']);

  const fill = root.querySelector<HTMLElement>('.fill');
  host.applyCssomMap(fill, data.fillStyle, [
    'left',
    'right',
    'top',
    'bottom',
    'width',
    'height',
  ]);

  const railMedia = root.querySelector<HTMLElement>('.rail-media');
  host.applyCssomMap(
    railMedia,
    data.railMediaImage
      ? { 'background-image': data.railMediaImage }
      : {},
    ['background-image'],
  );

  root
    .querySelectorAll<HTMLElement>('.buffered-range')
    .forEach((node, idx) => {
      host.applyCssomMap(node, data.bufferedStyles[idx] ?? {}, [
        'left',
        'right',
        'top',
        'bottom',
        'width',
        'height',
      ]);
    });

  root.querySelectorAll<HTMLElement>('.zone').forEach((node, idx) => {
    host.applyCssomMap(node, data.zoneStyles[idx] ?? {}, [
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
    host.applyCssomMap(node, left ? { left } : {}, ['left']);
  });

  root.querySelectorAll<HTMLElement>('.mark').forEach((node, idx) => {
    host.applyCssomMap(node, data.markStyles[idx] ?? {}, [
      'left',
      'top',
      'bottom',
      'transform',
    ]);
  });

  root.querySelectorAll<HTMLElement>('.marker').forEach((node, idx) => {
    host.applyCssomMap(node, data.markerStyles[idx] ?? {}, [
      'left',
      'top',
      'bottom',
      'transform',
    ]);
  });

  const pendingMarker = root.querySelector<HTMLElement>('.pending-marker');
  host.applyCssomMap(
    pendingMarker,
    data.pendingMarkerLeft ? { left: data.pendingMarkerLeft } : {},
    ['left'],
  );

  root.querySelectorAll<HTMLElement>('.tick').forEach((node, idx) => {
    const left = data.tickLefts[idx];
    host.applyCssomMap(node, left ? { left } : {}, ['left']);
  });

  root.querySelectorAll<HTMLElement>('.zone-label').forEach((node, idx) => {
    const left = data.zoneLabelLefts[idx];
    host.applyCssomMap(node, left ? { left } : {}, ['left']);
  });

  root.querySelectorAll<HTMLElement>('.stop').forEach((node, idx) => {
    const left = data.stopLefts[idx];
    host.applyCssomMap(node, left ? { left } : {}, ['left']);
  });

  const effectPreview = root.querySelector<HTMLElement>('.effect-preview');
  if (effectPreview) {
    const eProps: Record<string, string> = {};
    if (data.effectFilter) eProps.filter = data.effectFilter;
    if (data.effectOpacity) eProps.opacity = data.effectOpacity;
    host.applyCssomMap(effectPreview, eProps, ['filter', 'opacity']);
  }

  const speedPreview = root.querySelector<HTMLElement>('.speed-preview');
  host.applyCssomMap(
    speedPreview,
    data.speedDur ? { '--_speed-dur': data.speedDur } : {},
    ['--_speed-dur'],
  );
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
