import { WarChatExtra, extraStyles } from './base.js';
import { css, html, nothing } from 'lit';

export interface WarChatShortcut {
  keys: string;
  label: string;
  action: string;
}


// Text key of each built-in shortcut; a shortcut the app supplies keeps its label.
const SHORTCUT_TEXT_KEYS = {
  help: 'showShortcuts',
  stop: 'stopGenerating',
  'focus-composer': 'focusComposer',
  previous: 'previousMessage',
  next: 'nextMessage',
} as const;

const defaultShortcuts: WarChatShortcut[] = [
  { keys: '?', label: 'Show shortcuts', action: 'help' },
  { keys: 'Escape', label: 'Stop generating', action: 'stop' },
  { keys: '/', label: 'Focus the composer', action: 'focus-composer' },
  { keys: 'Alt+ArrowUp', label: 'Previous message', action: 'previous' },
  { keys: 'Alt+ArrowDown', label: 'Next message', action: 'next' },
];


/**
 * Keyboard shortcuts with a help dialog (CHAT-A11-F05). Shortcuts never fire while typing in a field.
 * @tag war-chat-shortcuts
 * @attr scope - CSS selector of the element to listen on; defaults to the document.
 * @fires war-chat-shortcut - `detail: { action }`.
 * @csspart dialog - The help dialog.
 * @csspart row - One shortcut.
 * @csspart key - The key label.
 */
export class WarChatShortcuts extends WarChatExtra {
  static override styles = [WarChatExtra.styles, extraStyles, css`kbd { font-family: var(--war-font-family-mono, monospace); border: 1px solid var(--war-color-border); border-radius: var(--war-radius-sm, 0.375rem); padding-inline: var(--war-space-xs, 0.25rem); }`];
  static override properties = {
    ...WarChatExtra.properties,
    scope: { type: String },
    shortcuts: { attribute: false },
    open: { type: Boolean, reflect: true },
  };
  declare scope: string;
  declare shortcuts: WarChatShortcut[];
  declare open: boolean;

  constructor() {
    super();
    this.scope = '';
    this.shortcuts = defaultShortcuts;
    this.open = false;
  }

  private readonly handleKey = (e: KeyboardEvent): void => {
    // The path keeps the real field when this page or the chat sits inside a shadow root.
    const t = e.composedPath()[0] as HTMLElement | undefined;
    const typing = !!t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
    const combo = `${e.altKey ? 'Alt+' : ''}${e.key}`;
    if (e.key === 'Escape' && this.open) {
      this.open = false;
      return;
    }
    if (typing && e.key !== 'Escape') return;
    const hit = this.shortcuts.find((s) => s.keys === combo);
    if (!hit) return;
    e.preventDefault();
    if (hit.action === 'help') this.open = !this.open;
    this.emit('chat-shortcut', { action: hit.action });
  };

  override connectedCallback(): void {
    super.connectedCallback();
    const root = (this.scope ? (this.getRootNode() as Document | ShadowRoot).querySelector(this.scope) : null) ?? this.ownerDocument;
    root.addEventListener('keydown', this.handleKey as EventListener);
    this.disposables.add(() => root.removeEventListener('keydown', this.handleKey as EventListener));
  }

  /** Returns the shown description of a shortcut. */
  private getShortcutText(shortcut: WarChatShortcut): string {
    if (!defaultShortcuts.includes(shortcut)) return shortcut.label;
    return this.t[SHORTCUT_TEXT_KEYS[shortcut.action as keyof typeof SHORTCUT_TEXT_KEYS]];
  }

  /** Returns the shown description of a shortcut. */
  private getShortcutText(shortcut: WarChatShortcut): string {
    if (!defaultShortcuts.includes(shortcut)) return shortcut.label;
    return this.t[SHORTCUT_TEXT_KEYS[shortcut.action as keyof typeof SHORTCUT_TEXT_KEYS]];
  }

  protected override render() {
    return html`<span class="sr-only">${this.t.shortcutsHelp}</span>
      ${this.open
        ? html`<div part="dialog" role="dialog" aria-label=${this.t.shortcuts}>
            <h2>${this.t.shortcuts}</h2>
            <ul>
              ${this.shortcuts.map((s) => html`<li part="row"><kbd part="key">${s.keys}</kbd> ${this.getShortcutText(s)}</li>`)}
            </ul>
            <button type="button" @click=${() => { this.open = false; }}>${this.t.closeHelp}</button>
          </div>`
        : nothing}`;
  }
}
