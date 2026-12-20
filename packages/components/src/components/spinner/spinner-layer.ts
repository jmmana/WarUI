import type { TemplateResult } from 'lit';
import { html,nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { WarUITestMode } from '../../base/dev-warn.js';
import { clamp,enumOr } from '../../base/variants.js';
import { DEFAULT_BACKDROP_OPACITY,DEFAULT_ENTER_MS,DEFAULT_LEAVE_MS,SCRIMS,TRANSITIONS,supportsColor } from './spinner-constants.js';
import type { SpinnerHost } from './spinner-host.js';
import { ms } from './spinner-shared.js';
import type { LayerMode } from './spinner-types.js';
import { hasRect } from './spinner-cover-diagnostics.js';

/** Executes renderLayer for WarSpinner. */
export function renderLayer(host: SpinnerHost, mode: LayerMode, unit: TemplateResult) {
  const color = host.backdropColor?.trim();
  const customColor = color && supportsColor(color) ? color : undefined;
  const enter = WarUITestMode.instantTransitions
    ? 0
    : clamp(host.enterDuration, 0, 10000, DEFAULT_ENTER_MS);
  const leave = WarUITestMode.instantTransitions
    ? 0
    : clamp(host.leaveDuration, 0, 10000, DEFAULT_LEAVE_MS);
  const style = styleMap({
    '--war-spinner-layer-z':
      typeof host.zIndex === 'number' && Number.isFinite(host.zIndex)
        ? String(Math.round(host.zIndex))
        : undefined,
    '--war-spinner-backdrop-color': customColor,
    '--war-spinner-backdrop-opacity': String(
      clamp(host.backdropOpacity, 0, 1, DEFAULT_BACKDROP_OPACITY),
    ),
    '--war-spinner-backdrop-blur': `${clamp(host.backdropBlur, 0, 40, 0)}px`,
    '--war-spinner-enter': ms(enter),
    '--war-spinner-leave': ms(leave),
  });
  const classes = [
    'layer',
    mode === 'fullscreen' ? 'fullscreen' : '',
    hasRect(host) ? 'rect' : '',
  ]
    .filter(Boolean)
    .join(' ');
  return html`${host.wrapped ? html`<slot></slot>` : nothing}<span
      part="overlay"
      class=${classes}
      style=${style}
      data-transition=${enumOr(host.transition, TRANSITIONS, 'fade')}
      data-scrim=${enumOr(host.scrim, SCRIMS, 'dim')}
      ?data-open=${host.presented}
      ?data-block=${host.blockInteraction !== false}
      ><span part="backdrop" class="backdrop"></span
      ><span
        part=${host.showCard ? 'panel card' : 'panel'}
        class="panel"
        role=${mode === 'wrap' ? 'status' : nothing}
        aria-label=${mode === 'wrap' ? (host.bridgedLabelText || host.userAriaLabel?.trim() || nothing) : nothing}
        ?data-chip=${customColor !== undefined}
        ?data-card=${host.showCard}
        >${unit}</span
      ></span
    >`;
}
