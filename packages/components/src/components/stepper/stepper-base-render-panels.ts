import { type TemplateResult, html, nothing } from 'lit';
import type { WarStepperIssue } from './stepper-model.js';
import { STEPPER_FIELDS } from './stepper-shared.js';
import { getStepperHost } from './stepper-host.js';
import { WarStepperBaseRenderHeader } from './stepper-base-render-header.js';

/** Panel, feedback and action bar rendering of the stepper. */
export abstract class WarStepperBaseRenderPanels extends WarStepperBaseRenderHeader {
  private panel(index: number): TemplateResult {
    const host = getStepperHost(this);
    const item = host.items[index]!;
    const active = index === this.activeStep && !host.done;
    return html`<div
      class="panel"
      part="panel"
      id=${host.domId(item.id, 'panel')}
      aria-labelledby=${host.domId(item.id, 'header')}
      data-war-a11y-test="panel"
      data-panel=${item.id}
      role=${this.pattern === 'tabs' ? 'tabpanel' : 'group'}
      aria-label=${host.name(index)}
      tabindex="-1"
      ?hidden=${!active}
      ?inert=${!active}
    >
      ${item.element ? html`<slot name="panel-${item.id}"></slot>` : nothing}
      ${
        item.render || this.panelTemplate
          ? html`<div data-content=${item.id}></div>`
          : html`<div data-content=${item.id}>${active || (host.ready && !this.lazy && this.panelMode === 'keep') || (host.ready && host.visitedIds.has(item.id) && this.panelMode !== 'unmount') ? item.content : nothing}</div>`
      }
    </div>`;
  }
  /** Builds, keeps or removes the content of data-driven panels. */
  private placePanels(): void {
    const host = getStepperHost(this);
    for (const [index, item] of host.items.entries()) {
      const region = this.renderRoot.querySelector<HTMLElement>(
        `[data-content="${item.id}"]`,
      );
      if (!region) continue;
      const active = index === this.activeStep && !host.done;
      const make = item.render ?? this.panelTemplate;
      if (!make && !item.element) continue;
      if (
        this.hydration === 'progressive' &&
        !host.hydratedRegions.has(item.id)
      )
        continue;
      const visible =
        (!this.lazy && this.panelMode === 'keep') ||
        (this.panelMode === 'lazy' && host.visitedIds.has(item.id)) ||
        active;
      if (item.element) {
        const template = item.element.querySelector(':scope > template');
        if (!template) continue;
        const stamped = item.element.querySelector(':scope > [data-stamped]');
        if (active && !stamped) {
          const box = this.ownerDocument.createElement('div');
          box.setAttribute('data-stamped', '');
          box.append((template as HTMLTemplateElement).content.cloneNode(true));
          item.element.append(box);
        } else if (!active && stamped && this.panelMode === 'unmount')
          stamped.remove();
        continue;
      }
      if (!visible) {
        if (this.panelMode === 'unmount') host.panels.delete(item.id);
        region.replaceChildren();
        continue;
      }
      let node = host.panels.get(item.id);
      if (!node) {
        const made = host.templateValue(make, index) ?? item.content ?? '';
        node =
          typeof made === 'string'
            ? this.ownerDocument.createTextNode(made)
            : made;
        host.panels.set(item.id, node);
      }
      if (node.parentNode !== region) region.replaceChildren(node);
    }
  }
  private feedback(): TemplateResult | typeof nothing {
    const host = getStepperHost(this);
    const item = host.current;
    const result = item ? host.results.get(item.id) : undefined;
    if (!result) return nothing;
    const list = (issues: WarStepperIssue[]) =>
      html`<ul>
        ${issues.map(
          (found) =>
            html`<li>
              <a
                href="#"
                @click=${(event: Event) => {
                  event.preventDefault();
                  host.panelElement(item!.id)
                    ?.querySelector<HTMLElement>(
                      found.field
                        ? `[name="${found.field}"],#${found.field}`
                        : STEPPER_FIELDS,
                    )
                    ?.focus();
                }}
                >${found.message}</a
              >
            </li>`,
        )}
      </ul>`;
    return html`${
      result.errors.length
        ? html`<div class="errors" part="errors" role="alert" tabindex="-1">
            ${list(result.errors)}
          </div>`
        : nothing
    }${
      result.warnings.length && !host.acknowledged.has(item!.id)
        ? html`<div class="warnings" part="errors" role="status">
            ${list(result.warnings)}
            <button type="button" @click=${() => this.acknowledge()}>
              ${this.text('stepperAcknowledge')}
            </button>
          </div>`
        : nothing
    }`;
  }
  private actionBar(): unknown {
    const host = getStepperHost(this);
    if (this.actionsTemplate && host.current) {
      const custom = host.templateValue(this.actionsTemplate, this.activeStep);
      if (custom !== undefined) return custom;
    }
    if (!this.actions) return nothing;
    const labels = this.actionLabels ?? {};
    const last = this.activeStep === host.items.length - 1;
    return html`<div class="actions" part="actions">
      <button
        type="button"
        ?disabled=${this.activeStep === 0 || host.done}
        @click=${() => void this.back()}
      >
        ${labels.back ?? this.text('stepperBack')}
      </button>
      ${
        host.current?.optional && !last
          ? html`<button type="button" @click=${() => void this.skip()}>
              ${labels.skip ?? this.text('stepperSkip')}
            </button>`
          : nothing
      }
      <button
        type="button"
        class="primary"
        ?disabled=${host.busy || host.done}
        @click=${() => void this.next()}
      >
        ${
          host.busy
            ? this.text('kitLoading')
            : last
              ? (labels.finish ?? this.text('stepperFinish'))
              : (labels.next ?? this.text('stepperNext'))
        }
      </button>
    </div>`;
  }
}
