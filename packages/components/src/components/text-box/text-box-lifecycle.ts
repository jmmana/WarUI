import { warn } from './text-box-warnings.js';
import type * as Counter from './features/counter.js';
import type * as Validation from './features/validation.js';
import type { PropertyValues } from 'lit';
import type { WarTextBoxLengthDetail } from './text-box-extras.js';
import { alignLabels } from './text-box-layout.js';
import type { WarTextBoxValueDetail, WarTextBoxValidationDetail } from './text-box-types.js';
import { types, warnedLocales } from './text-box-constants.js';
import type { TextBoxHost } from './text-box-host.js';
import type { WarTextBox } from './war-text-box.js';

/** Executes willUpdate for WarTextBox. @exception default-path */
export function willUpdate(host: TextBoxHost, changed: PropertyValues): void {
  if (host.controlled === undefined) {
    host.controlled = host.assigned;
    if (host.assigned && host.defaultValue !== undefined)
      warn('received both value and defaultValue; value wins.');
    // setValue() may already have run before the first render.
    if (!host.assigned) host.text ||= host.defaultValue ?? '';
    host.committed = host.text;
    host.adoptServerText();
  }
  if (changed.has('type') && !types.includes(host.type))
    warn(`unsupported type "${host.type}", using "text".`);
  if (changed.has('theme')) host.applyTheme();
  if (changed.has('theme') && host.theme !== 'auto')
    host.setAttribute('data-war-theme', host.theme);
  else if (changed.get('theme') && host.theme === 'auto')
    host.removeAttribute('data-war-theme');
  const lang = host.localize.locale.split('-')[0] ?? 'en';
  if (!['en', 'es'].includes(lang) && !warnedLocales.has(lang)) {
    warnedLocales.add(lang);
    warn(`no messages for locale "${lang}", using "en".`);
  }
}

/** Executes adoptServerText for WarTextBox. @exception default-path */
export function adoptServerText(host: TextBoxHost): void {
  const input = host.inputElement;
  if (!input || host.hydrationPolicy === 'prefer-state') return;
  if (input.value === input.defaultValue || input.value === host.text) return;
  host.text = input.value;
  host.adopted = input.value;
  host.dirty = true;
}

/** Executes referencedText for WarTextBox. @exception default-path */
export function referencedText(host: TextBoxHost, ids: string | null): string {
  const root = host.getRootNode() as Document | ShadowRoot;
  return (ids ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .map((id) => {
      const target = root.getElementById(id);
      if (!target) warn(`no element with id "${id}".`);
      return target?.textContent?.trim() ?? '';
    })
    .filter(Boolean)
    .join(' ');
}

/** Executes updated for WarTextBox. @exception default-path */
export function updated(host: TextBoxHost, changed: PropertyValues): void {
  host.sync();
  if (host.counter && host.lastCount !== host.length) {
    host.lastCount = host.length;
    host.emit('count-change', {
      count: host.length,
      max: host.countMode === 'word' ? host.maxWords : host.maxLength,
      mode: host.countMode,
    });
  }
  host.feature<typeof Validation>('validation')?.update(
    host as unknown as WarTextBox,
    !host.errorText && !host.validate?.(host.text),
  );
  host.reflectStates(host.showsInvalid);
  host.announceLength();
  host.applyPartClasses();
  if (changed.has('unstyled') && host.shadowRoot)
    host.shadowRoot.adoptedStyleSheets = host.unstyled
      ? []
      : (host.constructor as typeof WarTextBox).elementStyles.map(
          (style) => (style as { styleSheet: CSSStyleSheet }).styleSheet,
        );
  alignLabels(host);
  host.applyAssist();
  if (host.multiline) {
    if (changed.has('autoGrow') || changed.has('maxRows')) host.measure();
    else host.scheduleMeasure();
  }
  if (host.focusLater && host.inputElement) {
    host.focusLater = false;
    host.inputElement.focus();
  }
  const invalid = host.showsInvalid;
  if (invalid !== host.reportedInvalid) {
    host.reportedInvalid = invalid;
    host.emit<WarTextBoxValidationDetail>('validation-change', {
      invalid,
      message: invalid ? host.validationMessage : '',
    });
  }
}

/** Executes announceLength for WarTextBox. @exception default-path */
export function announceLength(host: TextBoxHost): void {
  const length = host.length;
  if (length === host.lengthSeen) return;
  const first = host.lengthSeen === undefined;
  host.lengthSeen = length;
  if (first) return;
  const remaining = host.remaining;
  const max = host.countMode === 'word' ? host.maxWords : host.maxLength;
  host.emit<WarTextBoxLengthDetail>('length-change', {
    length,
    remaining,
    max,
  });
  clearTimeout(host.announceTimer);
  if (!host.counter || remaining === undefined || max === undefined) return;
  const state = host.feature<typeof Counter>('counter')?.state(length, max);
  if (!state || state === 'ok') {
    host.announcement = '';
    return;
  }
  host.announceTimer = setTimeout(
    () => {
      const locale = host.localize.locale;
      const amount = Math.abs(remaining);
      const one = new Intl.PluralRules(locale).select(amount) === 'one';
      const key =
        remaining < 0
          ? one
            ? 'textBoxOverOne'
            : 'textBoxOverOther'
          : one
            ? 'textBoxRemainingOne'
            : 'textBoxRemainingOther';
      host.announcement = host.localize.message(key, {
        count: new Intl.NumberFormat(locale).format(amount),
      });
    },
    host.testMode ? 0 : host.announceDelay,
  );
}

/** Executes firstUpdated for WarTextBox. @exception default-path */
export function firstUpdated(host: TextBoxHost): void {
  if (host.adopted !== undefined) {
    host.emit<WarTextBoxValueDetail>('input', { value: host.adopted });
    host.adopted = undefined;
  }
  if (host.autofocus && host.inputElement) host.inputElement.focus();
  else host.focusLater = host.autofocus;
}
