import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { clamp } from '../../base/variants.js';
import { copy } from './collapse-constants.js';
import type { CollapseHost } from './collapse-host.js';
import { computeRenderState, type RenderState } from './collapse-render-state.js';
import { renderHeader } from './collapse-render-header.js';

/** Executes renderName for WarCollapse. */
export function renderName(host: CollapseHost, shownTitle: string, title: string) {
  const text =
    shownTitle === title && !host.triggerName
      ? host.i18n.visible('collapseDetails')
      : shownTitle;
  return host.isolate === false
    ? text
    : html`<bdi part="label" dir=${host.bidi}>${text}</bdi>`;
}

/** Executes renderIcon for WarCollapse. */
export function renderIcon(host: CollapseHost) {
  const state = host.loading ? 'loading' : host.open ? 'open' : 'close';
  const custom = copy(
    host.loading
      ? host.loadingIcon
      : host.open
        ? host.openIcon
        : host.closeIcon,
  );
  const fallback = host.loading
    ? '…'
    : host.icon === 'chevron'
      ? html`<svg
          class="chevron"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          focusable="false"
        >
          <path d="m3 6 5 5 5-5" stroke="currentColor" stroke-width="1.5" />
        </svg>`
      : host.open
        ? '−'
        : '+';
  return html`<span part="icon" aria-hidden="true">
    <span part="indicator" aria-hidden="true">
      <slot name=${`${state}-icon`}>${custom || fallback}</slot>
    </span>
  </span>`;
}

/** Renders the description and the text alternative. */
function renderDescription(host: CollapseHost, spokenMeta: string) {
  // The name comes from the trigger and the state from aria-expanded.
  // The summary is "name, state, position"; only the position is kept.
  const described = [
    host.summaryText.slice(`${host.displayName}, ${host.stateText}, `.length),
    spokenMeta,
    host.keyHelp ? host.i18n.message('collapseKeyHelp') : '',
  ]
    .filter(Boolean)
    .join('. ');
  return html`
    <span id="description" part="description" class="visually-hidden"
      >${described}</span
    >
    ${
      host.textAlternative !== 'none'
        ? html`<div
            id="alternative"
            part="alternative"
            class=${host.textAlternative === 'assistive' ? 'visually-hidden' : ''}
          >
            ${host.describe()}
          </div>`
        : nothing
    }
  `;
}

/** Renders the content panel. */
function renderPanel(host: CollapseHost, state: RenderState) {
  const { showPreview, staticPreview } = state;
  const panelStyles = styleMap({
    '--war-collapse-max-height':
      host.maxHeight === undefined
        ? undefined
        : `${clamp(host.maxHeight, 0, 2000)}px`,
    '--war-collapse-preview-lines': String(host.previewLines),
  });
  return html`
    <div
      id="panel"
      part="panel"
      data-testid=${host.testHooks ? 'collapse-panel' : nothing}
      role="region"
      aria-labelledby="trigger"
      ?hidden=${!host.revealed && !showPreview}
      ?data-preview=${showPreview}
      style=${panelStyles}
      ?inert=${host.open !== true && !staticPreview}
      aria-busy=${String(host.loading === true)}
    >
      ${
        (host.mounted || host.revealed || host.preview || host.printExpand) &&
        (host.lazyParts !== true || host.partsReady || host.open === true)
          ? html`<div
              part="content"
              data-testid=${host.testHooks ? 'collapse-content' : nothing}
            >
              ${host.loading || host.providing ? html`<div role="status"><slot name="loading">${host.i18n.visible('loading')}…</slot></div>` : html`${host.invalid ? html`<div role="alert" part="invalid"><slot name="invalid">${host.i18n.visible('collapseInvalid')}</slot></div>` : nothing}<slot @slotchange=${() => host.updatePreview()}></slot>${host.empty ? html`<slot name="empty">${host.emptyText || 'No content.'}</slot>` : nothing}`}
            </div>`
          : nothing
      }
    </div>
  `;
}

/** Executes render for WarCollapse. */
export function render(host: CollapseHost) {
  const state = computeRenderState(host);
  return html`
    ${renderHeader(host, state)}
    ${renderDescription(host, state.spokenMeta)}
    ${renderPanel(host, state)}
    <div
      part="live"
      data-testid=${host.testHooks ? 'collapse-live' : nothing}
      class="visually-hidden"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      ${host.liveText}
    </div>
  `;
}
