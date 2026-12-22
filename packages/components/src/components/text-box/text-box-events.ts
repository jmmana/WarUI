import type * as Actions from './features/actions.js';
import type * as Autofill from './features/autofill.js';
import type * as Mask from './features/mask.js';
import type * as Multiline from './features/multiline.js';
import type * as Paste from './features/paste.js';
import type * as Suggestions from './features/suggestions.js';
import type { WarTextBoxValueDetail } from './text-box-types.js';
import type { TextBoxHost } from './text-box-host.js';
import type { WarTextBox } from './war-text-box.js';

/** Handles autofillStart callback for WarTextBox. */
export function autofillStart(host: TextBoxHost, event: AnimationEvent): void {
  host.feature<typeof Autofill>('autofill')?.start(host as unknown as WarTextBox, event);
}

/** Handles handleInput callback for WarTextBox. */
export function handleInput(host: TextBoxHost, event: Event): void {
  // The native event would otherwise reach hosts next to war-input.
  event.stopPropagation();
  if (host.readonly || host.blocked) return;
  if (host.validationTrigger === 'input' && !host.composing)
    host.showErrors = true;
  host.edit(event.currentTarget as HTMLInputElement);
}

/** Handles compositionEnd callback for WarTextBox. */
export function compositionEnd(host: TextBoxHost, event: Event): void {
  host.composing = false;
  const input = event.currentTarget as HTMLInputElement;
  host.text = '\0';
  if (host.validationTrigger === 'input') host.showErrors = true;
  host.edit(input);
}

/** Handles handleKey callback for WarTextBox. */
export function handleKey(host: TextBoxHost, event: KeyboardEvent): void {
  if (event.isComposing || host.composing) return;
  if (host.beforeKey?.(event)) {
    event.preventDefault();
    return;
  }
  const input = event.currentTarget as HTMLInputElement;
  const suggestions = host.feature<typeof Suggestions>('suggestions');
  if (
    suggestions?.rest(host as unknown as WarTextBox) &&
    (event.key === 'Tab' || event.key === 'ArrowRight') &&
    !event.shiftKey &&
    input.selectionStart === host.text.length
  ) {
    event.preventDefault();
    suggestions.accept(host as unknown as WarTextBox);
    return;
  }
  if (host.rewrites && (event.ctrlKey || event.metaKey)) {
    const key = event.key.toLowerCase();
    if (key === 'z' || key === 'y') {
      event.preventDefault();
      host.step(key === 'y' || event.shiftKey);
      return;
    }
  }
  if (host.escapeClears && event.key === 'Escape' && host.text) {
    event.preventDefault();
    host.feature<typeof Actions>('actions')?.clear(host as unknown as WarTextBox);
    return;
  }
  if (host.multiline)
    return host.feature<typeof Multiline>('multiline')?.key(host as unknown as WarTextBox, event);
  if (event.key !== 'Enter') return;
  host.commit();
  if (host.type === 'search')
    host.emit<WarTextBoxValueDetail>('search', { value: host.text });
  // Native implicit submission does not cross the shadow root.
  queueMicrotask(() => {
    if (!event.defaultPrevented && !host.blocked) host.form?.requestSubmit();
  });
}

/** Computes rewrites for WarTextBox. @exception default-path */
export function rewrites(host: TextBoxHost): boolean {
  return Boolean(host.mask || host.masks || host.maskType);
}

/** Handles handleFocus callback for WarTextBox. */
export function handleFocus(host: TextBoxHost): void {
  if (host.readonly) return;
  const next = host.feature<typeof Mask>('mask')?.focusText(
    host as unknown as WarTextBox,
    host.localize.locale,
  );
  if (next !== undefined && next !== host.text) host.write(next);
}

/** Handles handlePaste callback for WarTextBox. */
export function handlePaste(host: TextBoxHost, event: ClipboardEvent): void {
  if (host.readonly || host.blocked) return;
  const pasted = host.feature<typeof Paste>('paste')?.pasted(host as unknown as WarTextBox, event);
  if (pasted === undefined) return;
  event.preventDefault();
  const input = event.currentTarget as HTMLInputElement;
  input.setRangeText(
    pasted,
    input.selectionStart ?? input.value.length,
    input.selectionEnd ?? input.value.length,
    'end',
  );
  host.edit(input);
}

/** Handles focusFromArea callback for WarTextBox. */
export function focusFromArea(host: TextBoxHost, event: Event): void {
  const interactive = event
    .composedPath()
    .some(
      (node) =>
        node instanceof Element &&
        node.matches('input, textarea, button, a, select, war-button'),
    );
  if (!interactive) host.focus();
}

/** Handles handleBlur callback for WarTextBox. */
export function handleBlur(host: TextBoxHost): void {
  host.touched = true;
  const formatted = host.feature<typeof Mask>('mask')?.blurText(
    host as unknown as WarTextBox,
    host.localize.locale,
  );
  if (formatted !== undefined) host.write(formatted);
  host.commit();
  if (host.validationTrigger === 'blur') host.showErrors = true;
}
