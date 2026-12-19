import type * as Formatting from './features/formatting.js';
import type * as Spotlight from './features/spotlight.js';
import { css, html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { enumOr } from '../../base/variants.js';
import { WAR_BACKDROP_ALIGNS, WAR_BACKDROP_CORNERS } from './backdrop-interaction.js';
import { WAR_BACKDROP_LAYERS, WAR_BACKDROP_STACKS, WAR_BACKDROP_TRANSITIONS, parseBackground, parseBlur, parseColor, parseEasing, parseOpacity, parseZIndex, type WarBackdropLayer } from './backdrop-values.js';
import { stackPosition } from './backdrop-stack.js';
import { edgeOf } from './backdrop-constants.js';
import type { BackdropHost } from './backdrop-host.js';
import { getBackdropInternals } from './backdrop-internals.js';
import type { WarBackdrop } from './war-backdrop.js';
import { visible, scope, show, dismiss, isTop } from './backdrop-visibility.js';
import { t, num, eta, short, describe } from './backdrop-locale.js';
import { pending, container } from './backdrop-status.js';
import { onBaseClick, onPointerDown, onPointerUp, onContentLeave, onContentEnter } from './backdrop-events.js';
import { motionMs } from './backdrop-motion.js';

/** Builds the inline style map and returns the parsed blur radius. */
function buildStyle(host: BackdropHost): { style: ReturnType<typeof styleMap>; blur: number } {
  const internals = getBackdropInternals(host);
  const layer = enumOr(
    host.layer,
    Object.keys(WAR_BACKDROP_LAYERS) as WarBackdropLayer[],
    'overlay',
  );
  const explicit = parseZIndex(host.zIndex);
  const position =
    stackPosition(host) >= 0 ? stackPosition(host) : internals.lastPosition;
  const baseZ =
    explicit === undefined
      ? `var(--war-z-${layer}, ${WAR_BACKDROP_LAYERS[layer]})`
      : `${explicit}`;
  const color = parseColor(host.color);
  const blur = parseBlur(host.blurRadius);
  const fill = parseBackground(host.background);
  const image =
    fill?.kind === 'image'
      ? host.loadedImage === fill.url
        ? `url("${fill.url}")`
        : undefined
      : fill?.css;
  const style = styleMap({
    'z-index': `calc(${baseZ} + ${position})`,
    '--_opacity': String(host.lightDim ?? parseOpacity(host.opacity)),
    '--_duration': `${motionMs(host)}ms`,
    '--_easing': parseEasing(host.easing),
    ...(color ? { '--_color': color } : {}),
    ...(blur > 0 ? { '--_blur': `${blur}px` } : {}),
    ...(image ? { '--_image': image } : {}),
  });
  return { style, blur };
}

/** Builds the class list of the base element. */
function buildClasses(host: BackdropHost): string {
  const transition = enumOr(
    host.transition,
    WAR_BACKDROP_TRANSITIONS,
    'fade',
  );
  const align =
    edgeOf(host.edge) ?? enumOr(host.align, WAR_BACKDROP_ALIGNS, 'center');
  const through = host.passive || host.pointer === 'pass';
  const classes = [
    host.phase,
    transition,
    host.visible ? 'visible' : '',
    host.scope === 'container' || !host.fixed ? 'absolute' : '',
    host.safeArea ? 'safe' : '',
    edgeOf(host.edge) ? `edge-${edgeOf(host.edge)}` : '',
    host.print === 'show' ? 'print-show' : '',
  ]
    .filter(Boolean)
    .join(' ');
  return classes + ` align-${align}${through ? ' through' : ''}`;
}

/** Renders the status and tour feature slots. */
function renderFeatureSlots(host: BackdropHost) {
  return html`${host.renderFeature('status', {
    t: (k: string, v?: Record<string, string | number>) => t(host, k, v),
    num: (value: number, percent?: boolean) => num(host, value, percent),
    eta: () => eta(host),
    quantity: () =>
      host.feature<typeof Formatting>('formatting')?.formatQuantity(
        host as unknown as WarBackdrop,
        host.i18n.locale,
      ) ?? '',
    pending: (count: number) => pending(host, count),
    short: (label: string) => short(host, label),
    onCancel: () => host.emit('cancel', {}),
  })}
      ${host.renderFeature('tour', {
        t: (k: string, v?: Record<string, string | number>) => t(host, k, v),
        num: (value: number, percent?: boolean) => num(host, value, percent),
      })}`;
}

/** Renders the close button and its hint tooltip. */
function renderCloseButton(host: BackdropHost, corner: string | undefined) {
  if (!corner) return nothing;
  return html`<button
        part="close"
        type="button"
        class=${'close ' + corner}
        aria-label=${host.closeLabel || t(host, 'backdropClose')}
        aria-describedby=${host.closeHint ? 'hint' : nothing}
        @mouseenter=${() => (host.hintOpen = true)}
        @mouseleave=${() => (host.hintOpen = false)}
        @focus=${() => (host.hintOpen = true)}
        @blur=${() => (host.hintOpen = false)}
        @click=${() => void dismiss(host, 'close-button')}
      >
        &times;
      </button>
      ${
        host.closeHint
          ? html`<span
              id="hint"
              part="hint"
              role="tooltip"
              class=${'hint ' + corner}
              ?hidden=${!host.hintOpen}
              >${host.closeHint}</span
            >`
          : nothing
      }`;
}

/** Renders the description and alternative text spans. */
function renderTexts(host: BackdropHost) {
  return html`${
    host.description
      ? html`<span id="desc" class="sr">${host.description}</span>`
      : nothing
  }
      ${
        host.textAlt
          ? html`<span
              part="text-alt"
              class=${host.textAlt === 'sr' ? 'sr' : ''}
              >${host.describe()}</span
            >`
          : nothing
      }`;
}

/** Executes render for WarBackdrop. */
export function render(host: BackdropHost) {
  const internals = getBackdropInternals(host);
  const stack = enumOr(host.stack, WAR_BACKDROP_STACKS, 'shared');
  const { style, blur } = buildStyle(host);
  const dim = [
    blur > 0 ? 'blurred' : '',
    stack === 'shared' && !isTop(host) ? 'covered' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const clip = host.feature<typeof Spotlight>('spotlight')?.clipPath(host as unknown as WarBackdrop);
  const corner = enumOr(host.closeButton, WAR_BACKDROP_CORNERS, undefined);
  return html`<div
    part="base"
    class=${buildClasses(host)}
    style=${style}
    @click=${internals.onBaseClick}
    @pointerdown=${internals.onPointerDown}
    @pointerup=${internals.onPointerUp}
  >
    <div class="motion">
      <div
        part="dim"
        class=${dim}
        aria-hidden="true"
        style=${clip ? `clip-path: ${clip}` : nothing}
      ></div>
      <div
        part="content"
        role=${host.modal ? 'dialog' : 'group'}
        aria-modal=${host.modal ? 'true' : nothing}
        aria-label=${host.label || nothing}
        aria-describedby=${host.description ? 'desc' : nothing}
        @pointerout=${internals.onContentLeave}
        @pointerover=${internals.onContentEnter}
      >
        <slot></slot>
      </div>
      ${renderFeatureSlots(host)}
      ${renderTexts(host)}
      ${renderCloseButton(host, corner)}
    </div>
  </div>`;
}
