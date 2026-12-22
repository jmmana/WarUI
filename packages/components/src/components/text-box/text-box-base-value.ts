import { inherited } from './text-box-layout.js';
import type * as Timing from './features/timing.js';
import type * as Validation from './features/validation.js';
import type * as Suggestions from './features/suggestions.js';
import { reflectStates, applyTheme, applyAssist, applyPartClasses, shownText, maskHint, inputElement } from './text-box-appearance.js';
import { getTextBoxHost } from './text-box-host.js';
import { warn } from './text-box-warnings.js';
import { normaliseLineEndings } from './text-box-logic.js';
import { form, validity, messagesBySeverity, errors, pending, validationState, customMessage, checkValidity, reportValidity } from './text-box-validity.js';
import { type WarTextBoxValidity, type WarTextBoxProblem } from './text-box-types.js';
import { type WarTextBoxMessage } from './text-box-validation.js';
import { graphemes, messageKeys } from './text-box-constants.js';
import { textBoxGlobals } from './text-box-shared-state.js';
import { TextBoxStateBase } from './text-box-base-state.js';
import type { WarTextBox } from './war-text-box.js';

/** Holds the lifecycle, value and validation members of the text box. */
export class TextBoxValueBase extends TextBoxStateBase {
  override connectedCallback(): void {
    super.connectedCallback();
    inherited(this);
    const root = this.getRootNode();
    getTextBoxHost(this).listening = root;
    root.addEventListener('war-input', getTextBoxHost(this).dependency);
    if (typeof ResizeObserver !== 'function') return;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width ?? 0;
      getTextBoxHost(this).narrow = width > 0 && width < getTextBoxHost(this).placementBreakpoint;
    });
    getTextBoxHost(this).observer = observer;
    observer.observe(this);
  }

  override disconnectedCallback(): void {
    getTextBoxHost(this).observer?.disconnect();
    getTextBoxHost(this).listening?.removeEventListener('war-input', getTextBoxHost(this).dependency);
    // Nothing may be emitted after the field leaves the page.
    this.feature<typeof Timing>('timing')?.cancel(this as unknown as WarTextBox);
    this.feature<typeof Validation>('validation')?.cancel(this as unknown as WarTextBox);
    this.feature<typeof Suggestions>('suggestions')?.stop(this as unknown as WarTextBox);
    cancelAnimationFrame(getTextBoxHost(this).writeFrame);
    getTextBoxHost(this).writeFrame = 0;
    cancelAnimationFrame(getTextBoxHost(this).frame);
    getTextBoxHost(this).frame = 0;
    clearTimeout(getTextBoxHost(this).announceTimer);
    super.disconnectedCallback();
  }

  /** Reflects state as `data-*` attributes and custom states for styling. @exception default-path */
  protected reflectStates(invalid: boolean): void { reflectStates(getTextBoxHost(this), invalid); }

  protected applyTheme(): void { applyTheme(getTextBoxHost(this)); }

  /** Purpose presets, delegated ARIA and test ids on the rendered nodes. @exception default-path */
  protected applyAssist(): void { applyAssist(getTextBoxHost(this)); }

  protected applyPartClasses(): void { applyPartClasses(getTextBoxHost(this)); }

  /** Current text. Assigning it before the first render selects controlled mode. @exception default-path */
  get value(): string {
    return getTextBoxHost(this).text;
  }

  set value(next: string | undefined) {
    if (getTextBoxHost(this).controlled === undefined) {
      getTextBoxHost(this).assigned = next !== undefined;
    } else if (
      (getTextBoxHost(this).controlled ? next === undefined : next !== undefined) &&
      !getTextBoxHost(this).warnedSwitch
    ) {
      getTextBoxHost(this).warnedSwitch = true;
      warn(
        'switched between controlled and uncontrolled mode. Pass value from the first render, or never.',
      );
    }
    if (next === undefined) return;
    getTextBoxHost(this).hostValue = String(next ?? '');
    if (getTextBoxHost(this).multiline) getTextBoxHost(this).hostValue = normaliseLineEndings(getTextBoxHost(this).hostValue);
    getTextBoxHost(this).hostSet = true;
    getTextBoxHost(this).committed = getTextBoxHost(this).hostValue;
    if (!getTextBoxHost(this).coalesce || !this.inputElement) {
      getTextBoxHost(this).write(getTextBoxHost(this).hostValue);
      return;
    }
    getTextBoxHost(this).text = getTextBoxHost(this).hostValue;
    getTextBoxHost(this).writeFrame ||= requestAnimationFrame(() => {
      getTextBoxHost(this).writeFrame = 0;
      getTextBoxHost(this).write(getTextBoxHost(this).text);
    });
  }

  /** Text the single line input displays; subclasses may redact it. @exception default-path */
  protected get shownText(): string { return shownText(getTextBoxHost(this)); }

  /** Placeholder derived from the mask when none is set. @exception default-path */
  protected get maskHint(): string | undefined { return maskHint(getTextBoxHost(this)); }

  /** Native input element inside the shadow root. @exception default-path */
  get inputElement(): HTMLInputElement | null { return inputElement(getTextBoxHost(this)); }

  get form(): HTMLFormElement | null { return form(getTextBoxHost(this)); }

  get validity(): WarTextBoxValidity { return validity(getTextBoxHost(this)); }

  /** Results of `rules` for the current value, most severe first. @exception default-path */
  get messagesBySeverity(): WarTextBoxMessage[] { return messagesBySeverity(getTextBoxHost(this)); }

  /** Every error message, whatever `messageDisplay` shows. @exception default-path */
  get errors(): string[] { return errors(getTextBoxHost(this)); }

  get pending(): boolean { return pending(getTextBoxHost(this)); }

  get validationState(): 'error' | 'warning' | 'info' | 'success' | 'pending' | 'none' { return validationState(getTextBoxHost(this)); }

  protected get customMessage(): string { return customMessage(getTextBoxHost(this)); }

  get validationMessage(): string {
    const validity = this.validity;
    if (getTextBoxHost(this).errorText) return getTextBoxHost(this).errorText;
    const problem = (
      Object.keys(validity) as (keyof WarTextBoxValidity)[]
    ).find((key) => key !== 'valid' && validity[key]) as
      WarTextBoxProblem | undefined;
    if (!problem) return '';
    const values = {
      label: getTextBoxHost(this).label || getTextBoxHost(this).hostLabel || '',
      min: getTextBoxHost(this).minLength ?? 0,
      max: getTextBoxHost(this).maxLength ?? 0,
      length: graphemes(getTextBoxHost(this).text).length,
    };
    const custom =
      getTextBoxHost(this).messageFormatter?.(problem, values) ??
      getTextBoxHost(this).messages?.[problem] ??
      textBoxGlobals.messages[problem];
    if (custom !== undefined)
      return custom.replace(
        /\{(label|min|max|length)\}/g,
        (_, key: keyof typeof values) => String(values[key]),
      );
    if (problem === 'customError') return this.customMessage;
    return getTextBoxHost(this).localize.message(messageKeys[problem], values);
  }

  checkValidity(): boolean { return checkValidity(getTextBoxHost(this)); }

  reportValidity(): boolean { return reportValidity(getTextBoxHost(this)); }
}
