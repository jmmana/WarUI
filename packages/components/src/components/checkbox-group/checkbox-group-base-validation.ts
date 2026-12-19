import type { WarCheckboxGroup } from './war-checkbox-group.js';
import type { WarCheckboxGroupSelectionDetail, WarCheckboxGroupValidator } from './checkbox-group-types.js';
import { getCheckboxGroupHost } from './checkbox-group-host.js';
import { CheckboxGroupBaseSelection } from './checkbox-group-base-selection.js';

/** Touched state, validation, focus and layout observation of the checkbox group. */
export abstract class CheckboxGroupBaseValidation extends CheckboxGroupBaseSelection {
  get dirty(): boolean {
    const host = getCheckboxGroupHost(this);
    const initial = Array.isArray(host.defaultValue) ? host.defaultValue : [];
    return (
      initial.length !== this.selectedValues.length ||
      initial.some(
        (value) =>
          !this.selectedValues.some((selected) => Object.is(value, selected)),
      )
    );
  }


  get touched(): boolean {
    const host = getCheckboxGroupHost(this);
    return host.touchedState;
  }


  private readonly handleTouched = (): void => {
    const host = getCheckboxGroupHost(this);
    host.touchedState = true;
    this.requestUpdate();
    if (host.validateOn === 'blur') void this.validate();
  };


  private readonly handleInteraction = (event: FocusEvent): void => {
    const host = getCheckboxGroupHost(this);
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    host.emit('checkbox-group-interaction', {
      type: 'focus',
      target:
        target.getAttribute('data-value-index') ?? target.tagName.toLowerCase(),
    });
  };


  private readonly handleSubmit = (): void => {
    const host = getCheckboxGroupHost(this);
    if (host.validateOn === 'submit') void this.validate();
  };


  private readonly handleLinkedChange = (
    event: CustomEvent<WarCheckboxGroupSelectionDetail>,
  ): void => {
    const host = getCheckboxGroupHost(this);
    if (
      event.target instanceof HTMLElement &&
      event.target.id === host.linkedTo
    )
      this.requestUpdate();
  };


  async validate(): Promise<boolean> {
    const host = getCheckboxGroupHost(this);
    const run = ++host.validationRun;
    const errors: string[] = [];
    if (!this.valid) errors.push(host.limitMessage());
    const configuredValidators: unknown = host.validators;
    for (const candidate of Array.isArray(configuredValidators)
      ? (configuredValidators as unknown[])
      : []) {
      if (typeof candidate !== 'function') continue;
      const validator = candidate as WarCheckboxGroupValidator;
      try {
        const result = await validator(this.selectedValues, this as unknown as WarCheckboxGroup);
        if (typeof result === 'string' && result) errors.push(result);
      } catch (error) {
        host.emit('checkbox-group-validation-error', { error });
      }
    }
    if (run !== host.validationRun) return false;
    host.error = errors.join(' ');
    this.requestUpdate();
    host.emit('checkbox-group-validity-change', {
      valid: errors.length === 0,
      errors,
    });
    return errors.length === 0;
  }


  focus(options?: FocusOptions): void {
    const host = getCheckboxGroupHost(this);
    this.renderRoot
      .querySelector<HTMLElement>(
        'input[type="checkbox"]:not(:disabled), input[type="search"]',
      )
      ?.focus(options);
    host.emit('checkbox-group-interaction', {
      type: 'focus',
      target: 'imperative-api',
    });
  }


  resetState(): void {
    const host = getCheckboxGroupHost(this);
    host.touchedState = false;
    host.selectionTouched = false;
    host.error = '';
    host.reset();
  }


  /** Reads `<script type="application/json">` children for build-free pages. */
  private readMarkupData(): void {
    const host = getCheckboxGroupHost(this);
    if (host.optionItems.length) return;
    const script = this.querySelector(
      ':scope > script[type="application/json"]',
    );
    if (!script) return;
    try {
      const data: unknown = JSON.parse(script.textContent ?? '');
      if (Array.isArray(data)) host.options = data;
    } catch (error) {
      host.emit('checkbox-group-load-error', { error });
    }
  }


  private observeLayout(): void {
    const host = getCheckboxGroupHost(this);
    if (host.lazy && typeof IntersectionObserver !== 'undefined') {
      host.visibility = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        host.visibleOnScreen = true;
        host.visibility?.disconnect();
        this.requestUpdate();
      });
      host.visibility.observe(this);
    }
    if (typeof ResizeObserver !== 'undefined') {
      host.resize = new ResizeObserver((entries) =>
        host.applyWidth(entries[0]?.contentRect.width ?? 0),
      );
      host.resize.observe(this);
    }
  }
}
