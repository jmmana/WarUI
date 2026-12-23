import { html, nothing, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { clamp, enumOr } from '../../base/variants.js';
import { ms, normalizeAngle, normalizeDirection } from './spinner-shared.js';
import { formatEta } from './spinner-control.js';
import { spinnerProviderValues } from './spinner-config.js';
import { EASINGS, DEFAULT_DURATION_MS, STEP_COUNT } from './spinner-constants.js';
import type { SpinnerHost } from './spinner-host.js';
import { resolvedButtonLabelMode, getResolvedButtonLoadingText } from './spinner-button-anchor.js';
import { renderDrawing } from './spinner-frames-drawing.js';
import { getStatusMessages, hasLiveRegions, renderMark, resolvedCycleMs, resolvedMessages } from './spinner-messages-render-state.js';
import { getResolvedTransition } from './spinner-progress-state.js';
import { cancelText, getRetryText } from './spinner-role-semantics.js';

/** The shared values every spinner render path needs. */
export interface SpinnerRenderContext {
  vars: ReturnType<typeof createSpinnerStageVars>['vars']; easing: string | undefined; direction: string; marked: boolean; kind: SpinnerHost['resolvedKind'];
  locale: { explicitLocale: string | undefined; autoDirection: string | undefined };
}

/** Builds the inline style vars of the spinner stage with its easing and direction. */
export function createSpinnerStageVars(host: SpinnerHost) {
  const arc = clamp(host.arcLength, 0, 360, 90);
  const easing = enumOr(host.easing, EASINGS, undefined);
  const speed = clamp(host.speed, 0.1, 10, 1);
  const baseDuration =
    typeof host.duration === 'number' &&
    Number.isFinite(host.duration) &&
    host.duration > 0
      ? clamp(host.duration, 16, 600000)
      : undefined;
  const relative = host.hasAttribute('data-relative');
  const direction = normalizeDirection(host.spinDirection);
  const phaseDeg = normalizeAngle(host.phase);
  const cycleMs = resolvedCycleMs(host);
  const phaseMs = (phaseDeg / 360) * cycleMs;
  const totalDelayMs = Math.round((host.syncOffsetMs + phaseMs) % cycleMs);
  const hasDelay = host.syncOffsetMs > 0 || phaseDeg !== 0;
  const vars = styleMap({
    '--war-spinner-play-state':
      host.spinning && !host.paused && !host.pageHidden
        ? 'running'
        : 'paused',
    '--war-spinner-transition': ms(getResolvedTransition(host)),
    '--war-spinner-arc': String(arc / 3.6),
    '--war-spinner-size': relative ? '100%' : undefined,
    '--war-spinner-duration':
      baseDuration !== undefined || speed !== 1
        ? ms(Math.round((baseDuration ?? DEFAULT_DURATION_MS) / speed))
        : undefined,
    '--war-spinner-easing':
      easing === undefined
        ? undefined
        : easing === 'steps'
          ? `steps(${STEP_COUNT})`
          : easing,
    '--war-spinner-direction': direction === 'ccw' ? 'reverse' : undefined,
    '--war-spinner-delay': hasDelay ? ms(-totalDelayMs) : undefined,
    '--war-spinner-track': host.trackColor?.trim() || undefined,
  });
  return { vars, easing, direction };
}

/** Renders the value text shown inside or next to the spinner. */
export function renderSpinnerValueLabel(host: SpinnerHost, position: string): TemplateResult | typeof nothing {
  const text = host.valueText;
  return host.showValue && host.isProgress
      ? html`<span
          part="value"
          class=${`value ${position}`}
          style=${styleMap({
            '--war-spinner-value-scale': String(
              Math.min(1, 4 / Math.max(text.length, 1)),
            ),
          })}
          aria-hidden="true"
          >${text}</span
        >`
      : nothing;
}

/** Resolves the explicit locale and the automatic text direction. */
export function resolveSpinnerLocale(host: SpinnerHost) {
  const config = WarUIConfig.get();
  const provider = host.isConnected ? spinnerProviderValues(host) : undefined;
  const explicitLocale =
    host.locale?.trim() ||
    host.i18n?.locale?.trim() ||
    provider?.locale?.trim() ||
    config.locale?.trim();
  const autoDirection =
    host.getAttribute('dir')?.trim().toLowerCase() === 'auto'
      ? host.resolvedDirection
      : undefined;
  return { explicitLocale, autoDirection };
}

/** Renders the live regions announcing polite and assertive messages. */
function renderSpinnerLiveRegions(host: SpinnerHost): TemplateResult {
  const messages = getStatusMessages(host);
  return html`${hasLiveRegions(host)
    ? html`<span
          part="message"
          class="message"
          role="status"
          aria-live="polite"
          >${messages.polite}</span
        ><span
          part="alert"
          class="message"
          role="alert"
          aria-live="assertive"
          >${messages.assertive}</span
        >`
    : nothing}`;
}

/** Renders the eta text and the retry and cancel buttons. */
function renderSpinnerEtaActions(host: SpinnerHost): TemplateResult {
  const eta = host.etaFormat?.trim() ? host.eta : undefined;
  return html`${eta !== undefined
    ? html`<span part="eta" class="eta" aria-hidden="true"
        >${formatEta(host.etaFormat ?? '', eta)}</span
      >`
    : nothing}${host.retryAvailable
    ? html`<button
        part="retry"
        class="retry"
        type="button"
        @click=${host.handleRetry}
        >${getRetryText(host)}</button
      >`
    : nothing}${host.cancelVisible
    ? html`<button
        part="cancel cancel-button"
        class="cancel"
        type="button"
        aria-disabled=${String(host.cancelSent)}
        @click=${host.handleCancel}
        >${cancelText(host)}</button
      >`
    : nothing}`;
}

/** Renders the slow hint shown after the configured elapsed time. */
function renderSpinnerSlowHint(host: SpinnerHost): TemplateResult {
  const hintAfter = Number.isFinite(host.showElapsedAfterMs) && typeof host.showElapsedAfterMs === 'number' ? host.showElapsedAfterMs : undefined;
  return html`${hintAfter !== undefined
    ? html`<span
        part="hint"
        class="message hint"
        role="status"
        aria-live="polite"
        >${host.slowHintShown && host.spinning && host.presented
          ? host.slowHintLabel?.trim() || host.strings.slowHint
          : ''}</span
      >`
    : nothing}`;
}

/** Renders the label node: visible when named, screen reader only otherwise. */
export function renderSpinnerNamedLabel(host: SpinnerHost, side: string | undefined, labelText: string) {
  const srLabelText =
    host.bridgedLabelText && !host.hasAttribute('label') && host.label === 'Loading'
      ? host.bridgedLabelText
      : labelText;
  const content = host.isolateBidi
    ? html`<bdi>${labelText}</bdi>`
    : labelText;
  const srContent = host.isolateBidi
    ? html`<bdi>${srLabelText}</bdi>`
    : srLabelText;
  const hasSlottedLabel =
    host.querySelector(':scope > [slot="label"]') !== null;
  host.slottedLabel = hasSlottedLabel;
  const named =
    (side !== undefined && labelText !== '') || hasSlottedLabel
      ? html`<span
          part="label"
          class="label"
          aria-hidden=${host.isProgress ? 'true' : nothing}
          ><slot name="label">${content}</slot></span
        >`
      : host.isProgress
        ? nothing
        : html`<span part="label" class="sr-only"
            ><slot name="label">${srContent}</slot></span
          >`;
  return named;
}

/** Renders the spinner unit: stage, value label, name and extras. */
export function renderSpinnerUnit(host: SpinnerHost, context: SpinnerRenderContext, layout: { position: string; side: string | undefined; labelText: string }): TemplateResult {
  const { vars, easing, direction, marked, kind } = context;
  const { explicitLocale, autoDirection } = context.locale;
  const { position, side, labelText } = layout;
  const label = renderSpinnerValueLabel(host, position);
  const named = renderSpinnerNamedLabel(host, side, labelText);
  const extras = html`${renderSpinnerLiveRegions(host)}${renderSpinnerEtaActions(host)}${renderSpinnerSlowHint(host)}`;
  const unit = html`<span
    class=${`unit ${side ?? ''}`.trim()}
    dir=${autoDirection ?? nothing}
    lang=${explicitLocale || nothing}
    ><span
      part="base"
      class="stage"
      style=${vars}
      data-easing=${easing === undefined ? nothing : easing}
      data-direction=${direction === 'ccw' ? 'ccw' : nothing}
      >${marked ? renderMark(host) : renderDrawing(host, kind)}${host.renderArtwork(
        marked,
      )}${position === 'center' && !marked ? label : nothing}</span
    >${position === 'outside' && !marked ? label : nothing}${marked ? nothing : named}${extras}</span
  >`;
  return unit;
}

/** Renders the tip next to the unit when a message is current. */
export function renderSpinnerTipWrapper(host: SpinnerHost, unit: TemplateResult) {
  const tip = host.currentMessage;
  const tipNode =
    tip !== undefined
      ? html`<span
          part="tip"
          class="tip"
          role=${host.decorative ? nothing : 'status'}
          aria-live=${host.decorative ? nothing : 'polite'}
          aria-atomic=${host.decorative ? nothing : 'true'}
          data-index=${host.messageIndex % Math.max(1, resolvedMessages(host).length)}
          >${tip}</span
        >`
      : nothing;
  const contentUnit =
    tipNode === nothing
      ? unit
      : html`<span class="with-tip">${unit}${tipNode}</span>`;
  return contentUnit;
}

/** Renders the screen reader announcement of the spinner. */
export function renderSpinnerAnnouncer(host: SpinnerHost) {
  return host.announces
    ? html`<span
        part="announcer"
        class="sr-only"
        aria-live="polite"
        aria-atomic="true"
        >${host.announcement}</span
      >`
    : nothing;
}

/** Renders the spinner stage used inside a button. */
function renderSpinnerButtonStage(host: SpinnerHost, context: SpinnerRenderContext) {
  const { vars, easing, direction, marked, kind } = context;
  return html`<span
    part="base"
    class="stage button-spinner"
    style=${vars}
    data-easing=${easing === undefined ? nothing : easing}
    data-direction=${direction === 'ccw' ? 'ccw' : nothing}
    aria-hidden="true"
    ?hidden=${!host.presented}
    >${marked ? renderMark(host) : renderDrawing(host, kind)}${host.renderArtwork(
      marked,
    )}</span
  >`;
}

/** Renders the spinner in button mode, directly or into the portal. */
export function renderSpinnerButtonMode(host: SpinnerHost, context: SpinnerRenderContext, speaker: TemplateResult | typeof nothing) {
  const { explicitLocale, autoDirection } = context.locale;
  const btnMode = resolvedButtonLabelMode(host);
  const replaceText = getResolvedButtonLoadingText(host);
  const buttonStage = renderSpinnerButtonStage(host, context);
  const buttonTemplate = html`<span
    class="button-wrap"
    dir=${autoDirection ?? nothing}
    lang=${explicitLocale || nothing}
    >${buttonStage}${host.wrapped
      ? html`<span
          class="button-content"
          ?hidden=${host.presented && btnMode !== 'keep'}
          ><slot></slot
        ></span>`
      : nothing}${host.presented && btnMode === 'replace'
      ? html`<span part="button-label" class="button-label"
          >${replaceText}</span
        >`
      : nothing}</span
  >${speaker}`;
  if (host.portal && !host.hasPortalFailed) {
    host.portalTemplate = buttonTemplate;
    return host.wrapped ? html`<slot></slot>` : nothing;
  }
  host.portalTemplate = nothing;
  return buttonTemplate;
}
