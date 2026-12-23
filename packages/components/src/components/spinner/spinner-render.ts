import { html, nothing } from 'lit';
import { enumOr } from '../../base/variants.js';
import { LABEL_POSITIONS, LABEL_SIDES } from './spinner-constants.js';
import { createSpinnerStageVars, resolveSpinnerLocale, renderSpinnerUnit, renderSpinnerTipWrapper, renderSpinnerAnnouncer, renderSpinnerButtonMode } from './spinner-render-templates.js';
import type { SpinnerHost } from './spinner-host.js';
import { renderLayer } from './spinner-layer.js';
import { labelText as runLabelText } from './spinner-messages-render-state.js';
import { getLayerMode, resolvedPlacement } from './spinner-visibility-requests.js';

/** Executes render for WarSpinner. */
export function handleRender(host: SpinnerHost) {
  const position = enumOr(host.labelPosition, LABEL_POSITIONS, 'center');
  const { vars, easing, direction } = createSpinnerStageVars(host);
  const side =
    enumOr(host.labelPlacement, LABEL_SIDES, undefined) ??
    enumOr(host.labelPosition, LABEL_SIDES, undefined);
  const labelText = runLabelText(host);
  const marked = host.resolvedOutcome !== undefined;
  const locale = resolveSpinnerLocale(host);
  const context = { vars, easing, direction, marked, locale, kind: host.resolvedKind };
  const speaker = renderSpinnerAnnouncer(host);
  const mode = getLayerMode(host);
  if (host.buttonMode && mode === undefined) return renderSpinnerButtonMode(host, context, speaker);
  const unit = renderSpinnerUnit(host, context, { position, side, labelText });
  const contentUnit = renderSpinnerTipWrapper(host, unit);
  const body =
    mode !== undefined
      ? renderLayer(host, mode, contentUnit)
      : host.hasAnchor
        ? html`<span
            part="anchored"
            class="anchored"
            data-placement=${resolvedPlacement(host)}
            ?data-interactive=${host.cancelVisible || host.retryAvailable}
            >${contentUnit}</span
          >`
        : contentUnit;
  const output = html`${body}${speaker}`;
  if (host.portal && !host.hasPortalFailed) {
    host.portalTemplate = output;
    return host.wrapped ? html`<slot></slot>` : nothing;
  }
  host.portalTemplate = nothing;
  return output;
}
