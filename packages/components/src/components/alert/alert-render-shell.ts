import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import { clamp, enumOr, WAR_APPEARANCES } from '../../base/variants.js';
import { pluralMessage } from './format.js';
import { ALERT_POLITENESS, severityFor } from './severity.js';
import { DENSITIES, POSITIONS, SURFACES } from './alert-constants.js';
import type { AlertHost } from './alert-host.js';
import './alert-rules-api.js';
import './alert-theming.js';
import './alert-render.js';
import './alert-visibility.js';
import './alert-timer.js';
import './alert-icons.js';

/** Executes render for WarAlert. */
export function render(host: AlertHost) {
  const visible =
    host.open &&
    !host.collapsed &&
    !host.waiting &&
    !host.rateLimited &&
    !host.getRules?.blocked;
  if (visible) host.realized = true;
  else if (host.releaseContent) host.realized = false;
  const name = host.effectiveSeverity;
  const definition = severityFor(name);
  const { tone } = definition;
  const appearance = enumOr(
    host.appearance,
    WAR_APPEARANCES,
    enumOr(host.variant, WAR_APPEARANCES, 'soft'),
  );
  const density = host.compact
    ? 'compact'
    : enumOr(host.density, DENSITIES, 'comfortable');
  const politeness = enumOr(
    host.politeness,
    ALERT_POLITENESS,
    definition.politeness,
  );
  const surface = enumOr(
    host.surface,
    SURFACES,
    host.gradient ? 'gradient' : 'flat',
  );
  const indicatorLabel =
    typeof host.indicatorLabel === 'string' ? host.indicatorLabel.trim() : '';
  const color = `var(--war-color-${tone})`;
  return html`
    <span class="sr-only" data-announce></span>
    <div
      data-testid=${host.getPartTestId('base') ?? nothing}
      ?data-inactive=${!visible}
      part="base"
      data-severity=${name}
      data-state=${host.lifecycle}
      data-appearance=${appearance}
      data-density=${density}
      data-elevation=${Math.round(clamp(host.elevation, 0, 2))}
      data-shadow=${String(host.shadow)}
      ?data-monochrome=${host.monochrome}
      ?data-inverse=${host.inverse}
      data-surface=${surface}
      style=${styleMap({
        '--alert-tone': color,
        '--alert-on-tone': `var(--war-color-on-${tone})`,
        '--alert-soft': `var(--war-color-${tone}-container)`,
        '--alert-on-soft': `var(--war-color-on-${tone}-container)`,
      })}
    >
      ${visible && host.accent ? html`<span part="accent" aria-hidden="true" data-position=${enumOr(host.accentPosition, POSITIONS, 'start')}></span>` : nothing}
      <div
        part="message"
        role=${ifDefined(politeness === 'assertive' ? 'alert' : politeness === 'polite' ? 'status' : undefined)}
        aria-live=${politeness}
        aria-atomic="true"
        aria-label=${host.getAttribute('aria-label') ?? nothing}
      >
        ${
          visible
            ? html`${host.renderIcon(definition.icon)}
                <div
                  part="content"
                  data-media-position=${host.media ? host.mediaPosition : nothing}
                  ?data-single-line=${host.singleLine}
                  ?data-code=${host.code}
                  aria-busy=${host.loading ? 'true' : nothing}
                >
                  ${
                    host.media
                      ? html`<img
                          part="media"
                          src=${host.media}
                          alt=${host.mediaAlt}
                        />`
                      : nothing
                  }
                  <div part="text">
                    <span class="sr-only"
                      >${host.getSeverityLabel(name, definition)}.
                      ${host.statusText}</span
                    >${
                      host.loading
                        ? html`<span part="skeleton" aria-hidden="true"
                            ><i></i><i></i
                          ></span>`
                        : html`${
                              host.heading
                                ? html`<strong part="title" id="title"
                                    >${host.heading}</strong
                                  >`
                                : nothing
                            }${
                              host.description
                                ? html`<span
                                    part="description"
                                    id="description"
                                    >${host.description}</span
                                  >`
                                : nothing
                            }<span
                              part="body"
                              data-clamped=${host.isClamped() ? 'true' : nothing}
                              style=${host.isClamped() ? `--alert-lines:${host.maxLines}` : nothing}
                              ><span ?hidden=${host.failed}
                                >${
                                  host.lazyContent && !host.realized
                                    ? nothing
                                    : html`<slot></slot>`
                                }</span
                              >${
                                host.failed
                                  ? html`<span part="fallback"
                                      >${
                                        host.fallback ||
                                        host.localize.message('alertFallback')
                                      }</span
                                    >`
                                  : nothing
                              }${
                                host.count !== undefined && host.countMessages
                                  ? html`<span part="count"
                                      >${pluralMessage(
                                        host.count,
                                        host.countMessages,
                                        host.getLocale,
                                      )}</span
                                    >`
                                  : nothing
                              }${
                                host.validationText
                                  ? html`<span part="validation"
                                      >${host.validationText}</span
                                    >`
                                  : nothing
                              }${host.renderBody()}</span
                            >${
                              host.expandable && host.maxLines > 0
                                ? html`<button
                                    type="button"
                                    part="expand"
                                    aria-expanded=${String(host.expanded)}
                                    @click=${() => {
                                      host.expanded = !host.expanded;
                                    }}
                                  >
                                    ${host.expanded ? host.getLessLabel() : host.getMoreLabel()}
                                  </button>`
                                : nothing
                            }${host.renderSecondary()}${
                              host.timestamp || host.meta
                                ? html`<span part="meta"
                                    >${
                                      host.timestamp
                                        ? html`<time
                                            datetime=${host.timestamp}
                                            >${
                                              host.formatTimestamp
                                                ? host.formatDate(
                                                    host.timestamp,
                                                  )
                                                : host.timestamp
                                            }</time
                                          >`
                                        : nothing
                                    }${host.timestamp && host.meta ? ' · ' : ''}${host.meta}</span
                                  >`
                                : nothing
                            }`
                    }
                  </div>
                </div>`
            : nothing
        }
      </div>
      ${
        visible
          ? html`<span part="actions"><slot name="actions"></slot></span
              >${host.renderFeature('actions')}`
          : nothing
      }
      ${
        visible && (host.dismissible || host.closable) && host.closeButton
          ? html`<button
              part="close"
              type="button"
              data-testid=${host.getPartTestId('close') ?? nothing}
              @click=${host.handleDismiss}
              aria-label=${host.localize.message('alertDismiss')}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.75"
                stroke-linecap="round"
                aria-hidden="true"
              >
                <path d="m6 6 12 12M18 6 6 18"></path>
              </svg>
            </button>`
          : nothing
      }
    </div>
    ${
      visible &&
      host.showProgress &&
      host.autoClose &&
      host.getEffectiveDuration() > 0
        ? html`<span
            part="progress"
            data-type=${host.progressType}
            ?data-paused=${host.paused}
            style=${`--alert-duration:${host.testMode ? 0 : host.getEffectiveDuration()}ms`}
            role="progressbar"
            aria-label=${host.localize.message('alertDismiss')}
            aria-valuemin="0"
            aria-valuemax=${host.getEffectiveDuration()}
            aria-valuenow=${
              host.testMode
                ? host.getEffectiveDuration()
                : host.remainingTime || host.getEffectiveDuration()
            }
            aria-valuetext=${`${host.formatNumber(
              Math.ceil(
                (host.testMode
                  ? host.getEffectiveDuration()
                  : host.remainingTime || host.getEffectiveDuration()) / 1000,
              ),
              { style: 'unit', unit: 'second' },
            )}`}
          ></span>`
        : nothing
    }
    ${
      host.open && host.statusIndicator && !host.getTarget
        ? html` <span
            part="indicator"
            data-severity=${name}
            ?data-monochrome=${host.monochrome}
            style=${styleMap({ '--alert-tone': color })}
            role=${ifDefined(indicatorLabel ? 'img' : undefined)}
            aria-label=${ifDefined(indicatorLabel || undefined)}
            aria-hidden=${ifDefined(indicatorLabel ? undefined : 'true')}
          ></span>`
        : nothing
    }
  `;
}
