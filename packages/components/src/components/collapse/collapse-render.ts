import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { clamp } from '../../base/variants.js';
import { copy } from './collapse-constants.js';
import type { CollapseHost } from './collapse-host.js';
import type { WarCollapse } from './war-collapse.js';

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

/** Executes render for WarCollapse. */
export function render(host: CollapseHost) {
  const title = host.headerTitle;
  const shownTitle = host.shortenTitle(title);
  const meta = host.metaText(false);
  const spokenMeta = host.metaText(true);
  const details = html`
    ${meta ? html`<span part="meta" aria-hidden="true">${meta}</span>` : nothing}
    ${
      host.pseudoLocale !== 'off'
        ? html`<span part="pseudo" aria-hidden="true"
            >${host.pseudoLocale}</span
          >`
        : nothing
    }
  `;
  const slottedLabel = Array.from(host.children).find(
    (node) => node.getAttribute('slot') === 'label',
  );
  const subtitle = copy(host.subtitle);
  const status = copy(host.status);
  const reason = host.disabled === true ? copy(host.disabledReason) : '';
  const hint = host.usesHeaderTooltip ? copy(host.hint) : '';
  const tooltipText = copy(host.tooltip);
  const level =
    Number.isInteger(host.headingLevel) &&
    host.headingLevel >= 0 &&
    host.headingLevel <= 6
      ? host.headingLevel
      : 3;
  const iconOnly = host.triggerArea === 'icon' && host.icon !== 'none';
  const progress = Number.isFinite(host.progress)
    ? clamp(host.progress, 0, 100)
    : undefined;
  const labelCopy = html`<span class=${iconOnly ? 'copy icon-only' : 'copy'}>
    <span class="title" part="title"
      ><slot name="label">${host.renderName(shownTitle, title)}</slot></span
    >
    ${subtitle ? html`<span class="subtitle" id="subtitle" part="subtitle">${subtitle}</span>` : nothing}
  </span>`;
  const icon = host.icon === 'none' ? nothing : host.renderIcon();
  const describedBy = [
    subtitle && 'subtitle',
    status && 'status',
    reason && 'disabled-reason',
    hint && 'hint',
    'description',
    tooltipText && 'tooltip',
    host.textAlternative !== 'none' ? 'alternative' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const showPreview = host.preview && !host.open;
  const staticPreview = showPreview && host.autoToggle && !host.overflows;
  const validation = Math.floor(clamp(host.validation, 0, 10000));
  const layoutStyles = styleMap({
    '--war-collapse-sticky-offset': host.stickyHeader
      ? `${clamp(host.stickyOffset, 0, 1000)}px`
      : undefined,
    '--war-collapse-collapsed-size':
      host.collapsedSize === undefined
        ? undefined
        : `${clamp(host.collapsedSize, 44, 600, 44)}px`,
  });
  const panelStyles = styleMap({
    '--war-collapse-max-height':
      host.maxHeight === undefined
        ? undefined
        : `${clamp(host.maxHeight, 0, 2000)}px`,
    '--war-collapse-preview-lines': String(host.previewLines),
  });
  return html`
    <div
      part="header"
      data-trigger-area=${iconOnly ? 'icon' : 'header'}
      ?data-disabled=${host.disabled === true}
      style=${layoutStyles}
      ?hidden=${staticPreview}
      @click=${host.onHeaderClick}
      @pointerenter=${(event: PointerEvent) => {
        if (host.usesHeaderTooltip) host.tipEnter('hover', event);
      }}
      @pointerleave=${() => {
        if (host.usesHeaderTooltip) host.tipLeave('hover');
      }}
    >
      ${iconOnly ? html`${labelCopy}${details}` : nothing}
      <div
        class=${`heading ${iconOnly ? `icon-only icon-${host.iconPosition}` : ''}`}
        role=${level ? 'heading' : nothing}
        aria-level=${level || nothing}
      >
        <button
          id="trigger"
          data-testid=${host.testHooks ? 'collapse-trigger' : nothing}
          type="button"
          part="trigger base"
          data-state=${host.open === true ? 'open' : 'closed'}
          aria-label=${
            copy(slottedLabel?.textContent) ||
            (iconOnly || shownTitle !== host.displayName || !host.triggerName
              ? host.displayName
              : nothing)
          }
          aria-describedby=${describedBy || nothing}
          aria-expanded=${String(host.open === true)}
          aria-controls="panel"
          ?disabled=${host.disabled === true}
          @click=${host.onTrigger}
          @pointerenter=${(event: PointerEvent) => {
            if (!host.usesHeaderTooltip) host.tipEnter('hover', event);
          }}
          @pointerleave=${() => {
            if (!host.usesHeaderTooltip) host.tipLeave('hover');
          }}
          @focus=${host.onTriggerFocus}
          @blur=${host.onTriggerBlur}
        >
          ${host.iconPosition === 'start' ? icon : nothing}
          ${iconOnly ? nothing : html`${labelCopy}${details}`}
          ${host.iconPosition === 'end' ? icon : nothing}
        </button>
      </div>
      <span class="extras"><slot name="header"></slot></span>
      ${status ? html`<span part="status" id="status">${status}</span>` : nothing}
      ${
        progress === undefined
          ? nothing
          : html`<span part="progress">
              <progress
                max="100"
                value=${progress}
                aria-label=${copy(host.progressLabel) || 'Progress'}
              ></progress>
              <span aria-hidden="true"
                >${new Intl.NumberFormat(host.numberLocale, { style: 'percent', maximumFractionDigits: 1 }).format(progress / 100)}</span
              >
            </span>`
      }
      <span part="actions"><slot name="actions"></slot></span>
      ${validation ? html`<span part="validation">${validation} ${validation === 1 ? 'error' : 'errors'}</span>` : nothing}
      ${reason ? html`<p id="disabled-reason" class="reason">${reason}</p>` : nothing}
      ${hint ? html`<span id="hint" hidden>${hint}</span>` : nothing}
      ${
        host.usesHeaderTooltip || tooltipText
          ? html`<div
              id="tooltip"
              part="tooltip"
              role="tooltip"
              aria-hidden=${host.usesHeaderTooltip ? 'true' : nothing}
              ?hidden=${!host.tooltipVisible}
              @pointerenter=${(event: PointerEvent) => host.tipEnter('tooltip', event)}
              @pointerleave=${() => host.tipLeave('tooltip')}
            >
              ${
                tooltipText ||
                html`<p>${title}</p>
                  ${subtitle ? html`<p>${subtitle}</p>` : nothing}
                  ${hint ? html`<p>${hint}</p>` : nothing}`
              }
            </div>`
          : nothing
      }
    </div>
    <span id="description" part="description" class="visually-hidden"
      >${host.summaryText}${spokenMeta ? `. ${spokenMeta}` : ''}${
        host.keyHelp ? `. ${host.i18n.message('collapseKeyHelp')}` : ''
      }</span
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
