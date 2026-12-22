import type { WarPagerState } from './data-pager-types.js';
import { sizeOptions } from './paging.js';
import { html } from 'lit';
import { getDataPagerHost } from './data-pager-host.js';
import { DataPagerBaseExtras } from './data-pager-base-extras.js';

/** Retry, tooltip and the main render of the data pager. */
export abstract class DataPagerBaseRender extends DataPagerBaseExtras {
  /**
   * Retries the failed request.
   * @exception sync-public-contract Synchronous element member; callers: data-pager-base-extras.ts, war-data-pager-a09.test.ts.
   */
  retry(): void {
    const host = getDataPagerHost(this);
    const target = host.failed;
    host.error = undefined;
    host.emit('page-retry', { page: target?.page ?? this.state.page });
    if (target)
      host.change('goto', target.page - host.base, target.pageSize, 'ui');
  }


  private showTip(open: boolean): void {
    const host = getDataPagerHost(this);
    if (!host.tooltip || host.tipOpen === open) return;
    host.tipOpen = open;
    this.requestUpdate();
  }


  /** @exception default-path */
  protected override render() {
    const host = getDataPagerHost(this);
    const state = this.state;
    const empty = state.pageCount === 0;
    const placeholder = this.renderPlaceholder(empty);
    if (placeholder) return placeholder;
    const tokens = this.getLayoutTokens();
    return html`<nav
      part="base"
      aria-label=${this.accessibleName}
      aria-busy=${host.loading ? 'true' : 'false'}
      aria-description=${this.accessibleDescription}
      dir=${host.i18n.direction}
      data-appearance=${host.appearance}
      data-bidi=${host.bidi ?? ''}
      @mouseenter=${() => this.showTip(true)}
      @mouseleave=${() => this.showTip(false)}
      @focusin=${() => this.showTip(host.showOnFocus)}
      @focusout=${() => this.showTip(false)}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Escape') this.showTip(false);
      }}
      @click=${(e: Event) => host.interact(e)}
      @change=${(e: Event) => host.interact(e)}
    >
      ${tokens.map((token) => this.renderSection(token, state, empty))}${host.renderExtras(state)}${this.renderDescriptions()}
      <span role="status" aria-live="polite" class="live"
        >${host.announcement}</span
      >
    </nav>`;
  }

  /** The layout parts to show, in order: `nav`, `size` and `summary`. @exception default-path */
  private getLayoutTokens(): string[] {
    const host = getDataPagerHost(this);
    const known = ['nav', 'size', 'summary'];
    const tokens = (host.layout || 'nav size')
      .split(/\s+/)
      .filter((t) => known.includes(t));
    if (host.summary && !tokens.includes('summary')) tokens.unshift('summary');
    return tokens;
  }

  /** The invalid-configuration or empty-content nav that replaces the pager, if one applies. @exception default-path */
  private renderPlaceholder(empty: boolean) {
    const host = getDataPagerHost(this);
    if (this.invalid)
      return html`<nav part="base" aria-label=${this.accessibleName}>
        <span part="invalid" role="alert">${host.text('pagerInvalid')}</span>
      </nav>`;
    if (empty && host.emptyContent)
      return html`<nav part="base" aria-label=${this.accessibleName}>
        <slot name="empty"
          ><span part="status">${host.text('pagerEmpty')}</span></slot
        >
        <span role="status" aria-live="polite" class="live"
          >${host.announcement}</span
        >
      </nav>`;
    return undefined;
  }

  /** One part of the layout: the page buttons, the summary text or the page size select. @exception default-path */
  private renderSection(token: string, state: WarPagerState, empty: boolean) {
    const host = getDataPagerHost(this);
    if (token === 'nav')
      return html`${host.renderNav(state, empty)}${
        host.jumper && state.pageCount !== undefined
          ? host.renderJumper(state)
          : ''
      }`;
    if (token === 'summary')
      return state.range && state.total
        ? html`<span part="summary"
            >${host.text('pagerSummary', {
              first: host.num(state.range.first),
              last: host.num(state.range.last),
              total: host.num(state.total),
            })}</span
          >`
        : '';
    const options = sizeOptions(host.pageSizes, state.pageSize);
    return html`<label part="size">
      ${host.text('pagerRowsPerPage')}
      <select @change=${(event: Event) => host.onSize(event)}>
        ${options.map(
          (size) =>
            html`<option value=${size} ?selected=${size === state.pageSize}>
              ${size === 0 ? host.text('pagerAll') : size}
            </option>`,
        )}
      </select>
    </label>`;
  }

  /** The text alternative and the tooltip that describe the pager. @exception default-path */
  private renderDescriptions() {
    const host = getDataPagerHost(this);
    return html`${
      host.textAlternative
        ? html`<span part="description">${this.describe()}</span>`
        : ''
    }${
      host.tooltip && host.tipOpen
        ? html`<span part="tooltip" role="tooltip"
            ><slot name="tooltip">${this.describe()}</slot></span
          >`
        : ''
    }`;
  }
}
