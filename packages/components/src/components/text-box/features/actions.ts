import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { WarTextBox } from '../war-text-box.js';
import {
  visibleActions,
  type WarTextBoxActionDetail,
} from '../text-box-extras.js';
import type { TextBoxInternals } from './internals.js';

const internal = (host: WarTextBox) => host as unknown as TextBoxInternals;

function button(
  host: WarTextBox,
  name: string,
  label: string,
  glyph: string,
  run: () => void,
  pressed?: boolean,
) {
  return html`<button
    type="button"
    class="action"
    part=${`action action-${name}`}
    aria-label=${label}
    aria-pressed=${ifDefined(pressed === undefined ? undefined : String(pressed))}
    ?disabled=${internal(host).blocked}
    @mousedown=${(event: Event) => event.preventDefault()}
    @click=${run}
  >
    <span aria-hidden="true">${glyph}</span>
  </button>`;
}

/** Emits a cancelable `war-clear`, then clears and focuses the field. */
export function clear(host: WarTextBox): void {
  const event = new CustomEvent('war-clear', {
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  if (!host.dispatchEvent(event)) return;
  host.clear();
  host.focus();
}

async function copy(host: WarTextBox): Promise<void> {
  const self = internal(host);
  try {
    await navigator.clipboard.writeText(self.text);
    self.copied = true;
    self.emit('copy', { value: self.text });
    setTimeout(() => {
      self.copied = false;
    }, 1500);
  } catch {
    const env = (globalThis as { process?: { env?: { NODE_ENV?: string } } })
      .process?.env;
    if (env?.NODE_ENV !== 'production')
      console.warn('WarTextBox: the clipboard is not available.');
  }
}

/** Clear, reveal and copy buttons, before the suffix text. */
export function render(host: WarTextBox, where: 'start'): unknown;
/** Search, custom action and status icon, after the suffix text. */
export function render(
  host: WarTextBox,
  where: 'end',
  invalid: boolean,
): unknown;
export function render(
  host: WarTextBox,
  where: 'start' | 'end',
  invalid?: boolean,
) {
  const self = internal(host);
  const message = (key: string) => self.localize.message(key);
  if (where === 'start')
    return html`${host.clearable && self.text && !host.readonly && !self.blocked ? button(host, 'clear', message('textBoxClear'), '×', () => clear(host)) : nothing}${
      host.revealable && host.type === 'password'
        ? button(
            host,
            'reveal',
            message(self.revealed ? 'textBoxHide' : 'textBoxShow'),
            self.revealed ? '◉' : '○',
            () => {
              self.revealed = !self.revealed;
            },
            self.revealed,
          )
        : nothing
    }${host.copyable ? button(host, 'copy', message(self.copied ? 'textBoxCopied' : 'textBoxCopy'), '⧉', () => void copy(host)) : nothing}`;
  const status = !host.statusIcons
    ? ''
    : invalid
      ? '⚠'
      : host.touched && self.text && host.validity.valid
        ? '✓'
        : '';
  return html`${host.searchable ? button(host, 'search', message('textBoxSearch'), '⌕', () => self.emit('search', { value: self.text })) : nothing}${visibleActions(
    host.actions ?? [],
    Boolean(self.text),
    self.focused,
  ).map((item) =>
    button(host, item.name, item.label, item.glyph, () =>
      self.emit<WarTextBoxActionDetail>('action', {
        name: item.name,
        value: self.text,
      }),
    ),
  )}${status ? html`<span class="status" part="status-icon" aria-hidden="true">${status}</span>` : nothing}`;
}
