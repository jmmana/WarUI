import { type TemplateResult, html, nothing } from 'lit';
import type {
  WarInputGroupPart,
  WarInputGroupValues,
  WarInputGroupOption,
} from './input-group-model.js';
import type { WarInputGroupPartView } from './input-group-types.js';
import { getInputGroupHost } from './input-group-host.js';
import { WarInputGroupBaseSuggestions } from './input-group-base-suggestions.js';

/** Template rendering of parts, icons and addons of the input group. */
export abstract class WarInputGroupBaseRenderParts extends WarInputGroupBaseSuggestions {
  private button(
    action: string,
    label: string,
    content: unknown,
    options: {
      onClick?: () => void;
      primary?: boolean;
      pressed?: boolean;
      expanded?: boolean;
      disabled?: boolean;
    } = {},
  ): TemplateResult {
    const host = getInputGroupHost(this);
    return html`<button
      type="button"
      part="button ${options.primary ? 'primary' : ''}"
      data-action=${action}
      aria-label=${label}
      title=${host.hint(action, label)}
      aria-keyshortcuts=${host.combo(action) ?? nothing}
      aria-pressed=${options.pressed ?? nothing}
      aria-expanded=${options.expanded ?? nothing}
      ?disabled=${this.disabled || options.disabled}
      @click=${options.onClick ?? (() => void this.run(action))}
    >
      ${content}
    </button>`;
  }
  private renderPart(
    part: WarInputGroupPart,
    index: number,
    errors: WarInputGroupValues,
  ): TemplateResult {
    const view = this.resolvePartView(part, errors);
    if (part.options) return this.renderPartSelect(part, part.options, view);
    return this.renderPartInput(part, index, view);
  }
  private resolvePartView(
    part: WarInputGroupPart,
    errors: WarInputGroupValues,
  ): WarInputGroupPartView {
    const host = getInputGroupHost(this);
    const off =
      this.disabled ||
      part.disabled ||
      part.loading ||
      !!this.disabledParts?.includes(part.name);
    const name =
      part.label ??
      (this.parts.length > 1
        ? part.name
        : this.label || part.placeholder || host.text('inputGroupLabel'));
    return {
      off,
      name,
      value: host.partValue(part),
      invalid: errors[part.name] || this.invalid ? 'true' : nothing,
      width: part.width ? `flex:0 0 ${part.width}` : '',
    };
  }
  private renderPartSelect(
    part: WarInputGroupPart,
    options: readonly WarInputGroupOption[],
    view: WarInputGroupPartView,
  ): TemplateResult {
    const host = getInputGroupHost(this);
    return html`<select
      part="input"
      style=${view.width || 'flex:0 0 auto'}
      data-part=${part.name}
      data-testid=${this.testId ? `${this.testId}-${part.name}` : nothing}
      aria-label=${view.name}
      aria-invalid=${view.invalid}
      ?disabled=${view.off || this.readOnly}
      @change=${(event: Event) => {
        event.stopPropagation();
        const target = event.target as HTMLInputElement;
        host.handlePartInput(part, target);
        host.onPartChange(part);
      }}
    >
      ${options.map(
        (option) =>
          html`<option
            value=${option.value}
            ?selected=${option.value === view.value}
          >
            ${option.label}
          </option>`,
      )}
    </select>`;
  }
  private renderPartInput(
    part: WarInputGroupPart,
    index: number,
    view: WarInputGroupPartView,
  ): TemplateResult {
    const host = getInputGroupHost(this);
    const type =
      host.revealed && part.type === 'password'
        ? 'text'
        : (part.type ?? 'text');
    return html`<input
      part="input"
      style=${view.width}
      data-part=${part.name}
      data-testid=${this.testId ? `${this.testId}-${part.name}` : nothing}
      type=${type}
      min=${part.min ?? nothing}
      max=${part.max ?? nothing}
      step=${part.step ?? nothing}
      .value=${view.value}
      placeholder=${part.placeholder ?? nothing}
      inputmode=${part.inputmode ?? nothing}
      autocomplete=${part.autocomplete ?? nothing}
      maxlength=${part.maxLength && this.pattern !== 'otp' ? part.maxLength : nothing}
      aria-label=${this.parts.length === 1 && this.label ? nothing : view.name}
      aria-labelledby=${this.parts.length === 1 && this.label ? 'label' : nothing}
      aria-describedby="message addons"
      aria-invalid=${view.invalid}
      aria-posinset=${this.pattern === 'otp' ? index + 1 : nothing}
      aria-setsize=${this.pattern === 'otp' ? this.length : nothing}
      aria-busy=${part.loading ? 'true' : nothing}
      ?autofocus=${index === 0 && this.hasAttribute('autofocus')}
      ?disabled=${view.off}
      ?readonly=${this.readOnly || part.readOnly}
      ?required=${this.required || part.required}
      @input=${(event: Event) => {
        event.stopPropagation();
        host.handlePartInput(part, event.target as HTMLInputElement);
      }}
      @change=${(event: Event) => {
        event.stopPropagation();
        host.onPartChange(part);
      }}
    />`;
  }
  private renderIcon(side: 'start' | 'end', icon: string): unknown {
    const host = getInputGroupHost(this);
    if (!icon) return nothing;
    if (!this.iconClickable)
      return html`<span part="addon icon" aria-hidden="true">${icon}</span>`;
    return this.button(
      `icon-${side}`,
      side === 'start' ? `${this.label} ${icon}` : `${icon} ${this.label}`,
      icon,
      { onClick: () => host.fire('icon-click', { side }) },
    );
  }
  private renderAddons(side: 'start' | 'end'): unknown {
    return (this.addons ?? [])
      .filter((addon) => (addon.side ?? 'start') === side && !addon.hidden)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map(
        (addon) =>
          html`<span
            part="addon"
            data-addon=${addon.id}
            aria-label=${addon.label ?? nothing}
            >${addon.content}</span
          >`,
      );
  }
}
