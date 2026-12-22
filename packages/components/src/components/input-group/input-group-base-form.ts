import {
  type WarInputGroupValues,
  phoneValid,
  patterns,
} from './input-group-model.js';
import type {
  WarInputGroupState,
  WarInputGroupStatus,
} from './input-group-types.js';
import { getInputGroupHost } from './input-group-host.js';
import { WarInputGroupBaseEditing } from './input-group-base-editing.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/** Form association, validation, state and diagnostics of the input group. */
export abstract class WarInputGroupBaseForm extends WarInputGroupBaseEditing {
  private readonly internals = this.attachInternals?.();
  private announceTimer?: ReturnType<typeof setTimeout>;
  private renders = 0;
  private lastRenderMs = 0;
  private syncForm(): void {
    const host = getInputGroupHost(this);
    const internals = this.internals;
    if (!internals?.setFormValue) return;
    setInternalsFormValue(internals, this.disabled ? null : this.formValue());
    const error = Object.values(this.errors())[0];
    setInternalsValidity(
      internals,
      error ? { customError: true } : {},
      error ?? '',
      host.control() ?? undefined,
    );
  }
  /** The value submitted with the form. */
  formValue(): string | FormData {
    if (!this.names && !this.nameTemplate) return this.value;
    const form = new FormData();
    for (const [part, value] of Object.entries(this.values))
      form.append(
        this.names?.[part] ??
          this.nameTemplate
            .replace('{name}', this.name)
            .replace('{part}', part),
        value,
      );
    return form;
  }
  formResetCallback(): void {
    this.reset();
  }
  formDisabledCallback(disabled: boolean): void {
    this.disabled = disabled;
  }
  // ---- validation ----------------------------------------------------------

  /** Errors by part name, without changing what is shown. */
  errors(): WarInputGroupValues {
    const host = getInputGroupHost(this);
    const values = this.values;
    const errors: WarInputGroupValues = {};
    for (const part of this.parts) {
      const value = values[part.name] ?? '';
      const message =
        (this.required || part.required) && !value && this.pattern !== 'tags'
          ? host.text('inputGroupRequired')
          : (this.validators?.[part.name]?.(value, values) ?? '');
      if (message) errors[part.name] = message;
    }
    if (this.range) {
      const [from, to] = this.parts;
      const a = values[from?.name ?? ''];
      const b = values[to?.name ?? ''];
      if (a && b && Number(a) > Number(b))
        errors[to!.name] = host.text('inputGroupRange');
    }
    if (
      this.pattern === 'phone' &&
      values.number &&
      !phoneValid(values.number, values.country ?? 'US')
    )
      errors.number = host.text('inputGroupInvalid');
    const custom = patterns.get(this.pattern)?.validate?.(values);
    if (custom) errors[this.parts[0]!.name] = custom;
    return { ...errors, ...(this.partErrors ?? {}) };
  }
  /** Validates, shows the errors and returns `true` when there are none. */
  validate(): boolean {
    const host = getInputGroupHost(this);
    host.isTouched = true;
    const errors = this.errors();
    this.requestUpdate();
    const first = Object.keys(errors)[0];
    if (first && this.focusOnError) host.focusPart(first);
    return !first;
  }
  checkValidity(): boolean {
    return Object.keys(this.errors()).length === 0;
  }
  /** Shows errors returned by a server, by part name. */
  setErrors(errors: WarInputGroupValues): void {
    this.partErrors = { ...errors };
  }
  get state(): WarInputGroupState {
    const host = getInputGroupHost(this);
    const shown =
      host.isTouched || this.partErrors ? this.errors() : ({} as never);
    const status: WarInputGroupStatus =
      this.invalid || this.errorState || Object.keys(shown).length
        ? 'error'
        : this.status;
    return {
      value: this.value,
      values: this.values,
      status,
      dirty: this.dirty,
      touched: host.isTouched,
      loading: this.loading,
      errors: shown,
      tags: [...this.tags],
      filters: [...this.activeFilters],
    };
  }
  getState(): WarInputGroupState {
    return this.state;
  }
  /** Render count, last render time and element count. */
  diagnostics(): { renders: number; lastRenderMs: number; nodes: number } {
    return {
      renders: this.renders,
      lastRenderMs: this.lastRenderMs,
      nodes: this.shadowRoot?.querySelectorAll('*').length ?? 0,
    };
  }
  /** Names and values of the group as one sentence. */
  describe(): string {
    const host = getInputGroupHost(this);
    const values = this.values;
    const list = this.parts.map((part) => {
      const value =
        part.type === 'password'
          ? '•'.repeat((values[part.name] ?? '').length)
          : (values[part.name] ?? '');
      return `${part.label ?? part.name}: ${value || '—'}`;
    });
    return [
      this.label || host.text('inputGroupLabel'),
      this.prefixText,
      ...list,
      this.suffixText,
      ...Object.values(this.state.errors),
    ]
      .filter(Boolean)
      .join('. ');
  }
  /** Spoken summary of the changes since the last call. */
  describeChanges(): string {
    const host = getInputGroupHost(this);
    const summary = host.changes.join('. ');
    host.changes = [];
    if (summary) this.announce(summary);
    return summary;
  }
  /** Says a message to screen readers; messages in a burst are grouped. */
  announce(message: string): void {
    const host = getInputGroupHost(this);
    if (this.announceLevel === 'off') return;
    host.queued.push(message);
    clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(() => {
      host.announcement = host.queued.splice(0).join('. ');
      host.fire('announce', { message: host.announcement });
    }, 150);
  }
  /** Current token values, ready to paste into a style sheet. */
  exportTokens(): string {
    const style = getComputedStyle(this);
    return [
      '--war-input-group-accent:var(--_accent)',
      '--war-input-group-border:var(--_border)',
      '--war-input-group-surface:var(--_surface)',
      '--war-input-group-addon-surface:var(--_addon)',
      '--war-input-group-radius:var(--_radius)',
      '--war-input-group-height:var(--_h)',
      '--war-input-group-padding:var(--_pad)',
    ]
      .map((entry) => {
        const [token, alias] = entry.split(':') as [string, string];
        const value = style.getPropertyValue(alias.slice(4, -1)).trim();
        return `${token}: ${value};`;
      })
      .join('\n');
  }
}
