import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { clamp, enumOr } from '../../base/variants.js';
import type { WarEmptyStateType } from './empty-state-types.js';
import { presets, images, icons, text } from './empty-state-constants.js';
import type { EmptyStateHost } from './empty-state-host.js';
import type { WarEmptyState } from './war-empty-state.js';

/** Executes render for WarEmptyState. */
export function render(host: EmptyStateHost) {
  const announcement = html`<span
    id="announcement"
    class="sr-only"
    aria-live="polite"
    aria-atomic="true"
  ></span>`;
  return html`${announcement}${host.canRender ? host.renderView() : nothing}`;
}

/** Executes renderView for WarEmptyState. */
export function renderView(host: EmptyStateHost) {
  const state = host.dataState;
  const loading = state === 'loading';
  const dataMessage =
    state === 'partial' ||
    state === 'invalid' ||
    state === 'loading' ||
    state === 'empty'
      ? state
      : undefined;
  const customMessage = dataMessage
    ? host.emptyBodies?.[dataMessage]
    : undefined;
  const testId = (part: string) =>
    host.testHooks ? `war-empty-state-${part}` : nothing;
  const scoped = host.presetsByContext.get(host.context);
  const audience =
    host.audiencePresets && Object.hasOwn(host.audiencePresets, host.audience)
      ? host.audiencePresets[host.audience]
      : undefined;
  const type =
    state === 'error' || state === 'no-results'
      ? state
      : (audience?.type ?? scoped?.type ?? host.type);
  const preset =
    typeof type === 'string' && Object.hasOwn(presets, type)
      ? presets[type as WarEmptyStateType]
      : undefined;
  const [heading, message, label, action] = preset ?? [
    state === 'empty' ? 'noItems' : '',
    '',
    '',
    '',
  ];
  const restricted = action === 'create' && host.canCreate === false;
  const actionLabel =
    action === 'clear-filters' && host.filterCount > 0
      ? host.message('clearCount', {
          count: Math.floor(clamp(host.filterCount, 0, 10000)),
        })
      : label
        ? host.message(label)
        : '';
  const title =
    text(customMessage?.title) ||
    (state === 'partial'
      ? 'Some data is unavailable'
      : state === 'invalid'
        ? 'Data could not be read'
        : '') ||
    text(host.title) ||
    text(audience?.title) ||
    text(scoped?.title) ||
    (heading ? host.message(heading) : '');
  const description =
    text(customMessage?.description) ||
    (state === 'partial'
      ? 'Review what is available or try again.'
      : state === 'invalid'
        ? 'Check the source and try again.'
        : '') ||
    text(host.description) ||
    text(audience?.description) ||
    text(scoped?.description) ||
    (message ? host.message(message) : '');
  const query = type === 'no-results' ? text(host.query) : '';
  const metric = host.formattedMetric;
  const help = type === 'error' ? host.safeUrl(host.helpUrl) : '';
  const details = type === 'error' ? text(host.details) : '';
  const date = type === 'coming-soon' ? host.formattedDate : '';
  const icon = enumOr(
    host.icon,
    ['check', 'error', 'no-data', 'no-results', 'offline'],
    undefined,
  );
  const image = enumOr(
    host.illustration,
    ['no-data', 'no-results', 'offline'],
    undefined,
  );
  const art = icon ? icons[icon] : image ? images[image] : undefined;

  const styles = styleMap({
    '--war-empty-state-line-height':
      host.lineHeight === undefined
        ? undefined
        : String(clamp(host.lineHeight, 1.2, 3, 1.5)),
    '--war-empty-state-max-width':
      host.maxWidth === undefined
        ? undefined
        : `${clamp(host.maxWidth, 12, 100, 65)}ch`,
  });
  const loadingTitle = text(customMessage?.title) || host.message('loading');
  const loadingDescription = text(customMessage?.description);
  return html`<section
    lang=${host.activeLocale}
    dir=${host.messageDirection}
    part="base"
    class=${host.compact ? 'compact' : nothing}
    data-testid=${testId('base')}
    role="region"
    tabindex="-1"
    aria-describedby="text-alternative"
    aria-busy=${String(loading)}
    style=${styles}
  >
    <span
      id="text-alternative"
      ?hidden=${host.textAlternative !== 'visible' && host.textAlternative !== 'assistive'}
    ></span>
    ${
      host.errorState && !loading
        ? html`<div>
            <p role="alert">Content could not be updated.</p>
            <button type="button" @click=${() => void host.retry()}>
              Retry content update
            </button>
          </div>`
        : nothing
    }
    ${
      loading
        ? html`<p
              class="message"
              role="status"
              aria-live="off"
              data-testid=${testId('status')}
            >
              ${loadingTitle} ${loadingDescription}
            </p>
            ${host.showSkeleton ? html`<div class="skeleton" aria-hidden="true"></div>` : nothing}`
        : host.filled === true && state !== 'invalid' && state !== 'partial'
          ? html`<div class="filled"><slot></slot></div>`
          : html` <div class="image" part="image illustration">
                <slot name="image"
                  >${
                    art && host.readyArt
                      ? html` <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="1.5"
                          aria-hidden="true"
                          focusable="false"
                        >
                          <path d=${art}></path>
                        </svg>`
                      : nothing
                  }</slot
                >
              </div>
              <div
                class="message"
                role="status"
                aria-live="off"
                data-testid=${testId('status')}
              >
                <slot name="title"
                  >${title ? html`<h2 part="title">${title}</h2>` : nothing}</slot
                >
                <slot name="empty"
                  ><slot name="body"
                    >${description ? html`<p part="description">${description}</p>` : nothing}</slot
                  ></slot
                >
                ${metric ? html`<p part="metric" data-unit-system=${host.unitSystem ?? nothing}>${host.isolate(metric)}</p>` : nothing}
                ${query ? html`<p>${host.isolate(query)}</p>` : nothing}
                ${date ? html`<p><time datetime=${host.date}>${date}</time></p>` : nothing}
              </div>
              ${
                details
                  ? html`<details>
                      <summary>${host.message('details')}</summary>
                      <p>${details}</p>
                    </details>`
                  : nothing
              }
              <div
                part="actions action"
                class="actions"
                data-testid=${testId('actions')}
              >
                <slot name="actions">
                  ${
                    action && (!restricted || host.createDenied === 'disable')
                      ? html`
                          <button
                            type="button"
                            ?disabled=${restricted}
                            @click=${() => host.action(action, 'user')}
                          >
                            ${actionLabel}
                          </button>
                        `
                      : nothing
                  }
                  ${help ? html`<a href=${help}>${host.message('getHelp')}</a>` : nothing}
                </slot>
              </div>
              ${restricted && text(host.createReason) ? html`<p class="restriction">${host.createReason}</p>` : nothing}
              <slot name="tooltip"></slot>
              ${
                text(host.tooltip).trim()
                  ? html` <div
                      @pointerenter=${(event: PointerEvent) => {
                        if (event.pointerType === 'touch') return;
                        host.tooltipHovered = true;
                        host.tooltipOpen = true;
                      }}
                      @pointerleave=${() => {
                        host.tooltipHovered = false;
                        if (!host.tooltipFocused) host.tooltipOpen = false;
                      }}
                    >
                      <button
                        type="button"
                        aria-describedby="empty-state-tooltip"
                        @focus=${() => {
                          host.tooltipFocused = true;
                          if (host.showOnFocus) host.tooltipOpen = true;
                        }}
                        @blur=${() => {
                          host.tooltipFocused = false;
                          if (!host.tooltipHovered) host.tooltipOpen = false;
                        }}
                        @click=${(event: MouseEvent) => {
                          host.tooltipOpen =
                            event.detail > 0 && !host.tooltipHovered
                              ? true
                              : !host.tooltipOpen;
                        }}
                      >
                        ${host.message('information')}
                      </button>
                      <div
                        role="tooltip"
                        id="empty-state-tooltip"
                        ?hidden=${!host.tooltipOpen}
                      >
                        ${host.tooltip}
                      </div>
                    </div>`
                  : nothing
              }
              <div class="guidance">${host.renderGuidance()}</div>`
    }
  </section>`;
}
