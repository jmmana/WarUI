import { css, html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';

export interface WarCheckboxGroupOption {
  value?: unknown;
  label?: string;
  description?: string;
  icon?: string;
  image?: string;
  group?: string;
  children?: readonly WarCheckboxGroupOption[];
  disabled?: boolean;
  hidden?: boolean;
  metadata?: Readonly<Record<string, unknown>>;
  tags?: readonly string[];
  [key: string]: unknown;
}

export interface WarCheckboxGroupFields {
  value?: string;
  label?: string;
  description?: string;
  disabled?: string;
  hidden?: string;
  group?: string;
  icon?: string;
  image?: string;
  tags?: string;
  metadata?: string;
  children?: string;
}

export interface WarCheckboxGroupSelectionDetail {
  value: readonly unknown[];
  previousValue: readonly unknown[];
  source: 'user' | 'options' | 'reset';
}

const DEFAULT_FIELDS: Required<WarCheckboxGroupFields> = {
  value: 'value',
  label: 'label',
  description: 'description',
  disabled: 'disabled',
  hidden: 'hidden',
  group: 'group',
  icon: 'icon',
  image: 'image',
  tags: 'tags',
  metadata: 'metadata',
  children: 'children',
};

function safeImageSource(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  const source = value.trim();
  if (/^(?:https?:|\/|\.\/|\.\.\/)/i.test(source)) return source;
  return undefined;
}

function displayValue(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') return String(value);
  return value === null || value === undefined ? '' : 'Option';
}

function uniqueOptions(options: readonly WarCheckboxGroupOption[]): WarCheckboxGroupOption[] {
  const seen = new Set<unknown>();
  return options.filter((option) => {
    if (!option || typeof option !== 'object' || option.value === undefined || seen.has(option.value)) return false;
    seen.add(option.value);
    return true;
  });
}

/** Accessible checkbox collection with declarative and data-mapped options.
 * @tag war-checkbox-group
 * @fires {CustomEvent<WarCheckboxGroupSelectionDetail>} war-checkbox-group-input - Cancelable selection request.
 * @fires {CustomEvent<WarCheckboxGroupSelectionDetail>} war-checkbox-group-change - Applied selection change.
 * @fires {CustomEvent<{ error: unknown }>} war-checkbox-group-load-error - Async option loading failed.
 * @slot - Declarative war-checkbox children used when options is not set.
 */
export class WarCheckboxGroup extends WarElement {
  static override properties = {
    options: { attribute: false },
    fields: { attribute: false },
    value: { attribute: false },
    defaultValue: { attribute: false },
    label: { type: String },
    name: { type: String },
    filterable: { type: Boolean, reflect: true },
    query: { type: String },
    loading: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    renderOption: { attribute: false },
  };

  static override styles = css`
    :host { display: block; color: inherit; }
    [part='group'] { display: grid; gap: var(--war-checkbox-group-gap, 0.5rem); }
    [part='heading'] { font: inherit; font-weight: 600; }
    [part='option'] { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: start; gap: 0.5rem; }
    [part='option']:has(input:disabled) { opacity: 0.65; }
    [part='content'] { display: grid; gap: 0.125rem; }
    [part='description'] { color: var(--war-color-muted, currentColor); font-size: 0.875em; }
    [part='visual'] { inline-size: 1.25rem; block-size: 1.25rem; object-fit: contain; }
    [part='tags'] { display: flex; flex-wrap: wrap; gap: 0.25rem; }
    [part='tag'] { border: 1px solid currentColor; border-radius: 999px; padding-inline: 0.4em; font-size: 0.75em; }
    [part='empty'], [part='loading'] { color: var(--war-color-muted, currentColor); }
    :host([disabled]) { opacity: 0.7; }
  `;

  declare options: readonly unknown[];
  declare fields: WarCheckboxGroupFields;
  declare value?: readonly unknown[];
  declare defaultValue: readonly unknown[];
  declare label: string;
  declare name: string;
  declare filterable: boolean;
  declare query: string;
  declare loading: boolean;
  declare disabled: boolean;
  declare renderOption?: (option: unknown) => string;

  private readonly localize = new LocalizeController(this);
  private internalValue: readonly unknown[] = [];
  private selectionTouched = false;
  private loader?: () => Promise<readonly unknown[]>;
  private normalizeCache?: { options: readonly unknown[]; fields: WarCheckboxGroupFields; normalized: WarCheckboxGroupOption[] };

  constructor() {
    super();
    this.options = [];
    this.fields = {};
    this.defaultValue = [];
    this.label = '';
    this.name = '';
    this.filterable = false;
    this.query = '';
    this.loading = false;
    this.disabled = false;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('defaultValue') && !this.selectionTouched && this.value === undefined)
      this.internalValue = [...this.defaultValue];
  }

  get selectedValues(): readonly unknown[] {
    const selected = this.value === undefined ? this.internalValue : this.value;
    const order: unknown[] = [];
    const visit = (items: readonly WarCheckboxGroupOption[]): void => {
      for (const item of items) {
        order.push(item.value);
        if (item.children) visit(item.children);
      }
    };
    if (this.options.length) visit(this.mappedOptions());
    return order.length
      ? [...selected].sort((left, right) => order.findIndex((item) => Object.is(item, left)) - order.findIndex((item) => Object.is(item, right)))
      : selected;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('war-change', this.handleSlottedChange as EventListener);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('war-change', this.handleSlottedChange as EventListener);
    super.disconnectedCallback();
  }

  private readonly handleSlottedChange = (event: CustomEvent<{ checked?: boolean }>): void => {
    if (this.options.length || !(event.target instanceof HTMLElement)) return;
    const checkbox = event.target as HTMLElement & { checked?: boolean; value?: unknown };
    if (typeof checkbox.checked !== 'boolean') return;
    const next = [...this.querySelectorAll<HTMLElement & { checked?: boolean; value?: unknown }>('war-checkbox')]
      .filter((item) => item.checked)
      .map((item) => item.value ?? item.getAttribute('value') ?? 'on');
    this.applyValue(next, 'user');
  };

  setOptionsLoader(loader: (() => Promise<readonly unknown[]>) | undefined): void {
    this.loader = loader;
  }

  async loadOptions(): Promise<void> {
    if (!this.loader) return;
    this.loading = true;
    try {
      this.options = await this.loader();
      this.normalizeCache = undefined;
      this.requestUpdate();
    } catch (error) {
      this.emit('checkbox-group-load-error', { error });
    } finally {
      this.loading = false;
    }
  }

  clearSelection(): void {
    this.applyValue([], 'reset');
  }

  private mappedOptions(): WarCheckboxGroupOption[] {
    if (this.normalizeCache?.options === this.options && this.normalizeCache.fields === this.fields)
      return this.normalizeCache.normalized;
    const fields = { ...DEFAULT_FIELDS, ...this.fields };
    const normalized = this.options.flatMap((raw) => {
      if (raw === null || typeof raw !== 'object') {
        return [{ value: raw, label: displayValue(raw) }];
      }
      const row = raw as Record<string, unknown>;
      const children = row[fields.children];
      const labelValue = row[fields.label];
      return [{
        ...row,
        value: row[fields.value],
        label: typeof labelValue === 'string' || typeof labelValue === 'number' ? String(labelValue) : '',
        description: typeof row[fields.description] === 'string' ? row[fields.description] : undefined,
        disabled: Boolean(row[fields.disabled]),
        hidden: Boolean(row[fields.hidden]),
        group: typeof row[fields.group] === 'string' ? row[fields.group] : undefined,
        icon: typeof row[fields.icon] === 'string' ? row[fields.icon] : undefined,
        image: typeof row[fields.image] === 'string' ? row[fields.image] : undefined,
        tags: Array.isArray(row[fields.tags]) ? row[fields.tags] as string[] : undefined,
        metadata: row[fields.metadata] && typeof row[fields.metadata] === 'object' ? row[fields.metadata] as Record<string, unknown> : undefined,
        children: Array.isArray(children) ? children : undefined,
      }];
    });
    this.normalizeCache = { options: this.options, fields: this.fields, normalized };
    return normalized;
  }

  private visibleOptions(options: readonly WarCheckboxGroupOption[]): WarCheckboxGroupOption[] {
    const query = this.query.trim().toLocaleLowerCase(this.localize.locale);
    return uniqueOptions(options).flatMap((option) => {
      if (option.hidden) return [];
      const children = option.children ? this.visibleOptions(option.children) : undefined;
      if (children && children.length) return [{ ...option, children }];
      if (query && !`${option.label ?? ''} ${option.description ?? ''} ${(option.tags ?? []).join(' ')}`.toLocaleLowerCase(this.localize.locale).includes(query)) return [];
      return [{ ...option, children }];
    });
  }

  private applyValue(next: readonly unknown[], source: WarCheckboxGroupSelectionDetail['source']): void {
    const previousValue = this.selectedValues;
    const detail = { value: next, previousValue, source } satisfies WarCheckboxGroupSelectionDetail;
    if (!this.emit('checkbox-group-input', detail, { cancelable: true })) return;
    if (this.value === undefined) {
      this.internalValue = [...next];
      this.selectionTouched = true;
    }
    this.emit('checkbox-group-change', detail);
    this.requestUpdate();
  }

  private toggle(value: unknown, checked: boolean): void {
    const previous = this.selectedValues;
    const next = checked
      ? previous.some((item) => Object.is(item, value)) ? previous : [...previous, value]
      : previous.filter((item) => !Object.is(item, value));
    this.applyValue(next, 'user');
  }

  private optionTemplate(option: WarCheckboxGroupOption, index: number): TemplateResult {
    const checked = this.selectedValues.some((value) => Object.is(value, option.value));
    const disabled = this.disabled || Boolean(option.disabled);
    const id = `${this.id || 'checkbox-group'}-option-${index}`;
    const descriptionId = `${id}-description`;
    const image = safeImageSource(option.image);
    const custom = this.renderOption?.(option);
    const customTemplate = custom && typeof custom === 'object' && 'strings' in custom
      ? custom as TemplateResult
      : nothing;
    return html`<label part="option" data-value-index=${index}>
      <input type="checkbox" .checked=${checked} .disabled=${disabled} .value=${displayValue(option.value)}
        aria-describedby=${option.description ? descriptionId : nothing}
        @change=${(event: Event) => this.toggle(option.value, (event.currentTarget as HTMLInputElement).checked)}>
      <span part="content">
        ${image ? html`<img part="visual" src=${image} alt="" loading="lazy">` : nothing}
        ${option.icon ? html`<span part="visual" aria-hidden="true">${option.icon}</span>` : nothing}
        <span part="label">${option.label || displayValue(option.value)}</span>
        ${option.description ? html`<span id=${descriptionId} part="description">${option.description}</span>` : nothing}
        ${option.tags?.length ? html`<span part="tags">${option.tags.map((tag) => html`<span part="tag">${tag}</span>`)}</span>` : nothing}
        ${option.metadata ? html`<span part="metadata">${Object.entries(option.metadata).map(([key, value]) => html`<span data-metadata-key=${key}>${key}: ${String(value)}</span>`)}</span>` : nothing}
        ${typeof custom === 'string' ? html`<span part="custom">${custom}</span>` : customTemplate}
      </span>
    </label>`;
  }

  private renderOptionTemplates(options: readonly WarCheckboxGroupOption[], depth = 0): TemplateResult[] {
    const rendered: TemplateResult[] = [];
    let activeGroup: string | undefined;
    options.forEach((option, index) => {
      if (option.group && option.group !== activeGroup) {
        activeGroup = option.group;
        rendered.push(html`<div part="heading" role="presentation">${activeGroup}</div>`);
      }
      rendered.push(this.optionTemplate(option, depth * 1000 + index));
      if (option.children?.length) rendered.push(...this.renderOptionTemplates(option.children, depth + 1));
    });
    return rendered;
  }

  protected override render(): TemplateResult {
    const hasOptions = this.options.length > 0;
    const options = this.visibleOptions(this.mappedOptions());
    return html`<div part="group" role="group" aria-label=${this.label || nothing} aria-disabled=${this.disabled ? 'true' : 'false'} lang=${this.localize.locale} dir=${this.localize.direction}>
      ${this.filterable ? html`<label part="search-label">${this.localize.message('checkboxGroupSearch')}<input type="search" .value=${this.query} @input=${(event: Event) => { this.query = (event.currentTarget as HTMLInputElement).value; }}></label>` : nothing}
      ${this.loading ? html`<div part="loading" role="status">${this.localize.message('checkboxGroupLoading')}</div>` : nothing}
      ${hasOptions ? options.length ? this.renderOptionTemplates(options) : html`<div part="empty">${this.localize.message('checkboxGroupEmpty')}</div>` : html`<slot></slot>`}
    </div>`;
  }
}

defineWarElement('checkbox-group', WarCheckboxGroup);
