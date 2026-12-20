import type { WarCheckboxGroup } from './war-checkbox-group.js';
import type * as Reorder from './features/reorder.js';
import type { WarCheckboxGroupOption } from './checkbox-group-types.js';
import { type TemplateResult, nothing, html } from 'lit';
import { formatOptionValue } from './checkbox-group-options.js';
import { buildOptionViewState, renderOptionInput, renderOptionContent } from './checkbox-group-option-view.js';
import { getCheckboxGroupHost } from './checkbox-group-host.js';
import { CheckboxGroupBaseToggle } from './checkbox-group-base-toggle.js';

/** Option templates of the checkbox group. */
export abstract class CheckboxGroupBaseOptionTemplate extends CheckboxGroupBaseToggle {
  private optionTemplate(
    option: WarCheckboxGroupOption,
    index: number,
  ): TemplateResult {
    const host = getCheckboxGroupHost(this);
    const state = buildOptionViewState(host, this.id, option, index);
    const { checked, disabled, optionIndex } = state;
    const group = this as unknown as WarCheckboxGroup;
    const getReorder = () => this.feature<typeof Reorder>('reorder');
    return html`<label
      part="option"
      data-value-index=${index}
      data-variant=${host.variant}
      data-swatch=${index % 5}
      data-testid=${host.testHooks ? `war-cbg-option-${formatOptionValue(option.value)}` : nothing}
      data-checked=${checked ? 'true' : 'false'}
      data-disabled=${disabled ? 'true' : 'false'}
      data-label-position=${host.labelPosition}
      ?draggable=${host.reorderable}
      @dragstart=${(event: DragEvent) => {
        event.dataTransfer?.setData('text/plain', String(optionIndex));
      }}
      @dragover=${(event: DragEvent) => {
        if (host.reorderable) event.preventDefault();
      }}
      @drop=${(event: DragEvent) => {
        if (!host.reorderable) return;
        event.preventDefault();
        getReorder()?.reorder(
          group,
          Number(event.dataTransfer?.getData('text/plain')),
          optionIndex,
        );
      }}
    >
      ${renderOptionInput(host, group, getReorder, state)}
      ${renderOptionContent(host, group, state)}
    </label>`;
  }

  private renderOptionTemplates(
    options: readonly WarCheckboxGroupOption[],
    depth = 0,
  ): { key: unknown; template: TemplateResult }[] {
    const host = getCheckboxGroupHost(this);
    const rendered: { key: unknown; template: TemplateResult }[] = [];
    let activeGroup: string | undefined;
    options.forEach((option) => {
      if (option.group && option.group !== activeGroup) {
        activeGroup = option.group;
        rendered.push({
          key: `heading:${activeGroup}`,
          // prettier-ignore
          template: html`<div part="heading" role="presentation">${activeGroup}</div>`,
        });
      }
      rendered.push({
        key: option.value,
        template: this.optionTemplate(option, host.renderedOptionIndex++),
      });
      if (option.children?.length)
        rendered.push(
          ...this.renderOptionTemplates(option.children, depth + 1),
        );
    });
    return rendered;
  }
}
