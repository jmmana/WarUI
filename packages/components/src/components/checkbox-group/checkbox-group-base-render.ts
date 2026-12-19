import { type TemplateResult, nothing, html } from 'lit';
import {
  buildRenderContext,
  renderGroupHeader,
  renderToolbar,
  renderOptionList,
  renderMoreControls,
  renderSummary,
  renderStatusAreas,
  type RenderContext,
} from './checkbox-group-view.js';
import { getCheckboxGroupHost } from './checkbox-group-host.js';
import { CheckboxGroupBaseOptionTemplate } from './checkbox-group-base-option-template.js';

/** Template of the checkbox group. */
export abstract class CheckboxGroupBaseRender extends CheckboxGroupBaseOptionTemplate {
  protected override render(): TemplateResult {
    const host = getCheckboxGroupHost(this);
    const ctx = buildRenderContext(host);
    const { options, flatOptions, size, page, pages, remainingCount, limit } =
      ctx;
    const { allOptions, hasOptions } = ctx;
    const describedBy =
      [
        this.getAttribute('aria-describedby') ?? '',
        host.caption ? `${this.id || 'checkbox-group'}-caption` : '',
        host.error ? `${this.id || 'checkbox-group'}-error` : '',
        host.warning ? `${this.id || 'checkbox-group'}-warning` : '',
        host.success ? `${this.id || 'checkbox-group'}-success` : '',
        host.textAlternative !== 'off'
          ? `${this.id || 'checkbox-group'}-text-alternative`
          : '',
      ]
        .filter(Boolean)
        .join(' ') || nothing;
    host.renderedOptionIndex = size ? page * size : 0;
    if (host.lazy && !host.visibleOnScreen && host.visibility)
      return html`<div part="placeholder" role="status">
        ${host.text('checkboxGroupLoading')}
      </div>`;
    return html`<fieldset
      part="fieldset"
      ?disabled=${host.disabled}
      aria-label=${this.getAttribute('aria-label') || host.label || nothing}
      aria-labelledby=${this.getAttribute('aria-labelledby') || nothing}
      aria-describedby=${describedBy}
      aria-invalid=${host.error || host.limitError ? 'true' : nothing}
      lang=${host.localize.locale}
    >
      ${renderGroupHeader(ctx)}
      <div
        part="group"
        role="group"
        aria-label=${host.label || nothing}
        aria-disabled=${host.disabled ? 'true' : 'false'}
        dir=${host.textDirection}
      >
        ${renderToolbar(ctx)} ${renderOptionList(ctx)}
        ${renderMoreControls(ctx)} ${renderSummary(ctx)}
        ${renderStatusAreas(ctx)}
        <slot name="footer"></slot>
      </div>
    </fieldset>`;
  }

  private showPage(page: number): void {
    const host = getCheckboxGroupHost(this);
    host.page = Math.max(0, page);
    this.requestUpdate();
  }

  private limitMessage(): string {
    const host = getCheckboxGroupHost(this);
    if (this.selectedCount < host.effectiveMinimum) {
      return host.required
        ? host.text('checkboxGroupRequired')
        : host.text('checkboxGroupMinimum', {
            count: host.effectiveMinimum,
          });
    }
    return host.text('checkboxGroupMaximum', {
      count: host.effectiveMaximum,
    });
  }
}
