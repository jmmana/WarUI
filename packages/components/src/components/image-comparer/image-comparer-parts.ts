import { html, nothing, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { ImageComparerHost } from './image-comparer-host.js';

type Side = 'before' | 'after';

/** Tells whether a placeholder value is an image address rather than a color. */
function isImageHolder(holder: string): boolean {
  return /^(data:|blob:|https?:|\/|\.)/.test(holder);
}

/** Renders the blurred placeholder shown while an image loads. */
export function renderImagePlaceholder(
  holder: string,
  label: string,
): TemplateResult {
  return html`<span
    class="placeholder"
    part="placeholder"
    role="status"
    aria-label=${label}
    style=${styleMap(
      isImageHolder(holder)
        ? { backgroundImage: `url(${holder})`, filter: 'blur(12px)' }
        : { background: holder },
    )}
  ></span>`;
}

/** Builds the inline style of an image: fit, orientation, fade and transform. */
export function buildImageStyle(
  host: ImageComparerHost,
  part: string,
  isFading: boolean,
  hasHolder: boolean,
) {
  const v = host.view;
  const isSecond = part === 'after';
  return styleMap({
    objectFit: host.fit,
    imageOrientation: host.respectOrientation ? 'from-image' : 'none',
    opacity: isFading ? '0' : undefined,
    transition: hasHolder ? 'opacity 0.3s' : undefined,
    filter: host.adjust || undefined,
    transform: `translate(${v.x + (isSecond ? host.offsetX : 0)}px, ${v.y + (isSecond ? host.offsetY : 0)}px) scale(${v.zoom * (isSecond ? host.scale : 1)}) rotate(${v.rotation}deg) scaleX(${v.flip ? -1 : 1})`,
  });
}

/** Renders the layers of the stage for the current mode. */
export function renderStageLayers(
  host: ImageComparerHost,
  layer: (side: Side) => unknown,
  tag: (side: Side, place: string) => TemplateResult,
  clip: string,
): TemplateResult {
  const first = host.swapped ? 'after' : 'before';
  const second = host.swapped ? 'before' : 'after';
  if (host.mode === 'side')
    return html`<div class="layer">${layer(first)}${tag(first, 'first')}</div>
      <div class="layer">${layer(second)}${tag(second, 'first')}</div>`;
  if (host.mode === 'toggle')
    return html`<div class="layer">
      ${layer(host.other ? second : first)}
      ${tag(host.other ? second : first, 'first')}
    </div>`;
  return html`<div class="layer">${layer(second)}</div>
    <div
      class="layer"
      data-top
      style=${styleMap({
        clipPath: clip,
        opacity: host.mode === 'overlay' ? String(host.opacity) : '1',
        mixBlendMode: host.mode === 'difference' ? 'difference' : 'normal',
      })}
    >
      ${layer(first)}
    </div>
    ${tag(first, 'first')}${tag(second, 'second')}`;
}

/** Renders the boxes over the regions found by the last comparison. */
export function renderHeatRegions(host: ImageComparerHost) {
  const size = { width: 200, height: 125 };
  if (!host.result) return nothing;
  return host.result.regions.map(
    (r) =>
      html`<span
        class="heat"
        part="heat"
        style=${styleMap({
          left: `${(r.x / size.width) * 100}%`,
          top: `${(r.y / size.height) * 100}%`,
          width: `${(r.width / size.width) * 100}%`,
          height: `${(r.height / size.height) * 100}%`,
          borderColor: host.heatColor || 'var(--_accent)',
          background: `color-mix(in srgb, ${host.heatColor || 'var(--_accent)'} ${host.heatOpacity * 100}%, transparent)`,
        })}
      ></span>`,
  );
}

/** Renders the draggable divider of the slider mode. */
export function renderSliderDivider(
  host: ImageComparerHost,
  label: string,
): TemplateResult {
  const vertical = host.orientation === 'vertical';
  const p = host.position;
  return html`<div
    class="divider"
    part="divider"
    role="slider"
    tabindex="0"
    aria-label=${label}
    aria-orientation=${host.orientation}
    aria-valuemin=${host.min}
    aria-valuemax=${host.max}
    aria-valuenow=${p}
    aria-valuetext=${host.valueText()}
    style=${vertical ? `top:${p}%` : `left:${p}%`}
  >
    <span class="knob" part="handle" aria-hidden="true"
      ><slot name="handle">${vertical ? '↕' : '↔'}</slot></span
    >
  </div>`;
}

/** Computes the clip path that reveals the top layer for the current mode. */
export function computeStageClip(host: ImageComparerHost): string {
  const vertical = host.orientation === 'vertical';
  const p = host.position;
  const at = host.pointerAt ?? { x: 50, y: 50 };
  if (host.mode === 'lens')
    return `circle(${host.lensSize / 2}px at ${at.x}% ${at.y}%)`;
  if (host.mode !== 'slider') return 'none';
  return vertical ? `inset(0 0 ${100 - p}% 0)` : `inset(0 ${100 - p}% 0 0)`;
}
