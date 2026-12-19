import type { Item, WarStepperVariant } from './stepper-types.js';
import { marker, type WarStepperStatus, collapseSteps } from './stepper-model.js';
import { html, type TemplateResult, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { getStepperHost } from './stepper-host.js';
import { WarStepperBaseKeyboard } from './stepper-base-keyboard.js';

/** Marker, header, list and mobile rendering of the stepper. */
export abstract class WarStepperBaseRenderHeader extends WarStepperBaseKeyboard {
  // ------------------------------------------------------------ render

  get shownOrientation(): 'horizontal' | 'vertical' {
    return this.verticalBelow &&
      this.hostWidth &&
      this.hostWidth < this.verticalBelow
      ? 'vertical'
      : this.orientation;
  }
  get shownVariant(): WarStepperVariant {
    return this.mobileBelow &&
      this.hostWidth &&
      this.hostWidth < this.mobileBelow
      ? 'mobile-text'
      : this.variant;
  }
  private marker(index: number, status: WarStepperStatus): unknown {
    const host = getStepperHost(this);
    const item = host.items[index]!;
    const own =
      item.template ?? this.stateTemplates?.[status] ?? this.indicatorTemplate;
    const custom = host.templateValue(own, index);
    if (custom !== undefined) return custom;
    if (status === 'loading') return html`<span class="spinner"></span>`;
    const icons: Record<string, string> = {
      completed: '✓',
      error: '!',
      warning: '!',
      skipped: '↷',
      ...this.statusIcons,
    };
    const glyph =
      this.statuses?.[status]?.icon ??
      icons[status] ??
      item.icon ??
      marker(
        index + 1,
        this.numbering,
        this.markerFormat ?? ((value) => this.format(value)),
      );
    return html`<span class="glyph" aria-hidden="true">${glyph}</span>`;
  }
  private renderHeaderContent(
    item: Item,
    index: number,
    status: WarStepperStatus,
    colour: string | undefined,
  ): TemplateResult {
    const host = getStepperHost(this);
    return html`<span
        class="marker"
        part="indicator"
        style=${colour ? `border-color:${colour}` : nothing}
      >
        ${
          item.progress === undefined
            ? nothing
            : html`<span class="ring" style="--_p:${item.progress}"></span>`
        }
        ${this.marker(index, status)}
        ${
          item.badge === undefined
            ? nothing
            : html`<span class="badge">${item.badge}</span>`
        }
      </span>
      <span class="texts" part="label">
        <span class="label">
          ${host.templateValue(this.labelTemplate, index) ?? this.isolate(host.name(index))}
        </span>
        ${this.renderHeaderMeta(item)}
      </span>`;
  }
  private renderHeaderMeta(item: Item): TemplateResult {
    return html`${
        item.sublabel
          ? html`<span class="sub">${this.isolate(item.sublabel)}</span>`
          : nothing
      }
      ${
        item.optional
          ? html`<span class="sub">${this.text('stepperOptional')}</span>`
          : nothing
      }
      ${
        item.description
          ? html`<span class="sub">${this.isolate(item.description)}</span>`
          : nothing
      }
      ${
        typeof item.error === 'string'
          ? html`<span class="sub">${item.error}</span>`
          : item.warning
            ? html`<span class="sub">${item.warning}</span>`
            : nothing
      }`;
  }
  private header(index: number, position: number): TemplateResult {
    const host = getStepperHost(this);
    const item = host.items[index]!;
    const status = this.statusOf(index);
    const active = index === this.activeStep;
    const tabs = this.pattern === 'tabs';
    const reachable = this.canGoTo(index) && this.headerClickable;
    const colour = this.statuses?.[status]?.color;
    const custom = host.templateValue(this.headerTemplate, index);
    return html`<button
      type="button"
      class="header ${item.className ?? ''} ${this.stateClasses?.[status] ?? ''}"
      part="header"
      style=${item.style ?? nothing}
      id=${host.domId(item.id, 'header')}
      aria-controls=${host.domId(item.id, 'panel')}
      data-war-a11y-test="header"
      data-header=${item.id}
      role=${tabs ? 'tab' : nothing}
      aria-selected=${tabs ? String(active) : nothing}
      aria-current=${!tabs && active ? 'step' : nothing}
      aria-disabled=${item.disabled ? 'true' : nothing}
      ?data-locked=${!reachable}
      tabindex=${active || (position === 0 && host.done) ? '0' : '-1'}
      title=${item.tooltip ?? nothing}
      @click=${() => {
        if (reachable) void this.goTo(index, 'header');
      }}
    >
      ${custom ?? this.renderHeaderContent(item, index, status, colour)}
      <span class="sr-only">${host.statusText(status)}</span>
    </button>`;
  }
  private list(): TemplateResult {
    const host = getStepperHost(this);
    const count = host.items.length;
    const vertical = this.shownOrientation === 'vertical';
    const { order, before, after } = this.getVisibleOrder(count);
    return html`<ol
      part="list"
      role=${this.pattern === 'tabs' ? 'tablist' : nothing}
      aria-label=${this.label || this.text('stepperLabel')}
      style=${this.virtualize && vertical ? 'max-block-size:20rem;overflow:auto' : nothing}
      @keydown=${(event: KeyboardEvent) => host.onKey(event)}
      @scroll=${(event: Event) => {
        if (!this.virtualize) return;
        const list = event.target as HTMLElement;
        host.scrolled = Math.floor(
          vertical ? list.scrollTop / 48 : list.scrollLeft / 140,
        );
        this.requestUpdate();
      }}
    >
      ${this.renderSpacer(before, vertical)}
      ${repeat(
        order,
        (index) =>
          index < 0 ? `gap-${order.indexOf(index)}` : host.items[index]!.id,
        (index, position) => {
          if (index < 0) return html`<li class="gap" aria-hidden="true">…</li>`;
          return this.renderListItem(index, position, count, vertical);
        },
      )}
      ${this.renderSpacer(after, vertical)}
    </ol>`;
  }
  private getVisibleOrder(count: number): {
    order: number[];
    before: number;
    after: number;
  } {
    const host = getStepperHost(this);
    let order = collapseSteps(count, this.activeStep, this.maxVisible);
    let before = 0;
    let after = 0;
    if (this.virtualize && count > 40) {
      const first = host.scrolled || Math.max(0, this.activeStep - 10);
      const start = Math.max(0, Math.min(count - 30, first));
      order = Array.from({ length: 30 }, (_, i) => start + i);
      before = start;
      after = count - start - 30;
    }
    return { order, before, after };
  }
  private renderSpacer(n: number, vertical: boolean): unknown {
    return n > 0
      ? html`<li
          aria-hidden="true"
          style=${vertical ? `block-size:${n * 48}px` : `inline-size:${n * 140}px;flex:none`}
        ></li>`
      : nothing;
  }
  private renderListItem(
    index: number,
    position: number,
    count: number,
    vertical: boolean,
  ): TemplateResult {
    const host = getStepperHost(this);
    const item = host.items[index]!;
    const fill = item.progress ?? (host.completedIds.has(item.id) ? 100 : 0);
    return html`<li
      part="item"
      role=${this.pattern === 'tabs' ? 'presentation' : nothing}
      data-status=${this.statusOf(index)}
    >
      ${this.header(index, position)}
      ${this.inlineContent && vertical ? host.panel(index) : nothing}
      ${index < count - 1 ? this.renderConnector(index, fill) : nothing}
    </li>`;
  }
  private renderConnector(index: number, fill: number): unknown {
    const host = getStepperHost(this);
    if (this.connectorTemplate)
      return (
        host.templateValue(this.connectorTemplate, index) ??
        html`<span class="connector" part="connector" aria-hidden="true"></span>`
      );
    return html`<span
      class="connector"
      part="connector"
      aria-hidden="true"
      style="--_c:${fill}"
    ></span>`;
  }
  private mobile(variant: WarStepperVariant): TemplateResult {
    return this.renderFeature('mobile', variant) as TemplateResult;
  }
}
