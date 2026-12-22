import { en } from '@warlockcode/warui-core/i18n/messages/breadcrumb';
import { html, nothing, type TemplateResult } from 'lit';

/** Keyboard help rows. */
export const SHORTCUTS: readonly [string, string][] = [
  ['F2', 'Edit path'],
  ['Alt+ArrowUp', 'Go to parent'],
  ['Alt+ArrowDown', 'Open menu of the focused step'],
  ['Alt+C', 'Copy path'],
  ['?', 'Show shortcuts'],
];

const SHORTCUT_KEYS: Readonly<Record<string, string>> = {
  F2: 'breadcrumbEdit',
  'Alt+ArrowUp': 'breadcrumbKeyParent',
  'Alt+ArrowDown': 'breadcrumbKeyMenu',
  'Alt+C': 'breadcrumbCopy',
  '?': 'breadcrumbKeyHelp',
};

/** Renders the keyboard help list, each action in the host's language. */
export function renderShortcutHelp(
  open: boolean,
  readText: (key: string) => string = (key) => en[key as keyof typeof en],
): TemplateResult | typeof nothing {
  return open
    ? html`<dl part="shortcut-help">
        ${SHORTCUTS.map(
          ([keys]) =>
            html`<dt><kbd>${keys}</kbd></dt>
              <dd>${readText(SHORTCUT_KEYS[keys]!)}</dd>`,
        )}
      </dl>`
    : nothing;
}
