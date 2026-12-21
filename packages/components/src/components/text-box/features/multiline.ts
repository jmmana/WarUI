import { css, html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { WarTextBox } from '../war-text-box.js';
import { grow, hardWrap, indentText } from '../text-box-multiline.js';
import type { TextBoxInternals } from './internals.js';

export { grow, hardWrap };

export const styles = css`
  textarea[data-resize='vertical'] {
    resize: vertical;
  }
  textarea[data-resize='horizontal'] {
    resize: horizontal;
  }
  textarea[data-resize='both'] {
    resize: both;
  }
  textarea[data-wrap='anywhere'] {
    word-break: break-all;
  }
  textarea[data-wrap='off'] {
    white-space: pre;
    overflow-x: auto;
  }
  .grip {
    align-self: flex-end;
  }
`;

/** Fields where Escape was pressed: the next Tab leaves the field. */
const escaped = new WeakSet<WarTextBox>();

const internal = (host: WarTextBox) => host as unknown as TextBoxInternals;

function resizeKey(host: WarTextBox, event: KeyboardEvent): void {
  const rtl = getComputedStyle(host).direction === 'rtl' ? -1 : 1;
  const step = host.resizeStep;
  const size = host.getSize();
  const vertical = host.resize === 'vertical' || host.resize === 'both';
  const horizontal = host.resize === 'horizontal' || host.resize === 'both';
  if (vertical && event.key === 'ArrowDown') size.height += step;
  else if (vertical && event.key === 'ArrowUp') size.height -= step;
  else if (horizontal && event.key === 'ArrowRight') size.width += step * rtl;
  else if (horizontal && event.key === 'ArrowLeft') size.width -= step * rtl;
  else if (event.key === 'Home') return host.resetSize();
  else return;
  event.preventDefault();
  host.setSize({
    ...(vertical && { height: size.height }),
    ...(horizontal && { width: size.width }),
  });
  internal(host).emit('size-change', host.getSize());
}

/** Tab indents, Enter sends, per `tab-behavior` and `enter-behavior`. */
export function key(host: WarTextBox, event: KeyboardEvent): void {
  const self = internal(host);
  const area = event.currentTarget as HTMLInputElement;
  if (event.key === 'Escape') escaped.add(host);
  if (event.key === 'Tab' && host.tabBehavior === 'insert') {
    // Escape then Tab always leaves the field.
    if (escaped.has(host) || host.readonly || self.blocked) {
      escaped.delete(host);
      return;
    }
    event.preventDefault();
    const result = indentText(
      area.value,
      area.selectionStart ?? 0,
      area.selectionEnd ?? 0,
      host.insertSpaces ? ' '.repeat(host.tabSize) : '\t',
      event.shiftKey,
    );
    area.value = result.text;
    area.setSelectionRange(result.start, result.end);
    self.edit(area);
    return;
  }
  if (event.key !== 'Escape') escaped.delete(host);
  if (event.key !== 'Enter') return;
  const send =
    event.ctrlKey ||
    event.metaKey ||
    (host.enterBehavior === 'send' && !event.shiftKey);
  if (!send) return;
  event.preventDefault();
  if (event.repeat || self.blocked) return;
  self.commit();
  self.emit('submit', { value: self.text });
  host.form?.requestSubmit();
}

/** Renders the keyboard-operable resize handle, or nothing when resizing is off. */
function renderResizeGrip(host: WarTextBox) {
  if (host.resize === 'none') return nothing;
  return html`<button
    type="button"
    class="action grip"
    part="resize-handle"
    aria-label=${`${host.label || 'Field'}: resize with arrow keys, Home resets`}
    @keydown=${(event: KeyboardEvent) => resizeKey(host, event)}
  >
    <span aria-hidden="true">⇲</span>
  </button>`;
}

/** Renders the multi-line textarea with its resize handle. */
export function render(
  host: WarTextBox,
  id: string,
  name: string | null,
  invalid: boolean,
  message: string,
  describedBy: string,
) {
  const self = internal(host);
  return html`<textarea
      id=${id}
      part="input"
      rows=${host.autoGrow ? (host.minRows ?? host.rows) : host.rows}
      wrap=${host.wrap === 'off' ? 'off' : 'soft'}
      data-wrap=${host.wrap}
      cols=${ifDefined(host.cols)}
      data-resize=${host.resize}
      .value=${self.composing ? (host.inputElement?.value ?? '') : self.text}
      placeholder=${ifDefined(host.placeholder || undefined)}
      enterkeyhint=${ifDefined((host.enterKeyHint || (host.enterBehavior === 'send' ? 'send' : undefined)) as 'enter' | undefined)}
      spellcheck=${ifDefined(host.spellCheck || undefined)}
      autocapitalize=${ifDefined(host.autocapitalize || undefined)}
      autocomplete=${ifDefined((host.autocomplete || undefined) as AutoFill | undefined)}
      inputmode=${ifDefined((host.inputMode || undefined) as 'text' | undefined)}
      ?autofocus=${host.autofocus}
      ?required=${host.required}
      ?disabled=${self.blocked}
      ?readonly=${host.readonly}
      aria-label=${ifDefined(name || undefined)}
      aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
      aria-errormessage=${ifDefined(message ? `${id}-error` : undefined)}
      aria-describedby=${ifDefined(describedBy || undefined)}
      @animationstart=${self.autofillStart}
      @input=${self.handleInput}
      @focus=${self.handleFocus}
      @paste=${self.handlePaste}
      dir=${ifDefined(host.textDirection || undefined)}
      @keydown=${self.handleKey}
      @blur=${self.handleBlur}
      @compositionstart=${() => {
        self.composing = true;
      }}
      @compositionend=${self.compositionEnd}
    ></textarea
    >${renderResizeGrip(host)}`;
}
