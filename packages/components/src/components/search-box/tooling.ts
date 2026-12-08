/** Loading, tokens, reference states, diagnostics and test helpers. */
import type { WarSearchBox } from './war-search-box.js';

/** Loads and registers WarSearchBox on demand, so bundlers can split it out. */
export async function loadSearchBox(): Promise<CustomElementConstructor> {
  await import('./war-search-box.js');
  return customElements.get('war-search-box') as CustomElementConstructor;
}

/** Names of the design tokens a WarSearchBox reads. */
export const searchBoxTokenNames = [
  'padding',
  'min-height',
  'radius',
  'border',
  'background',
  'font-size',
  'popup-max-height',
  'z-index',
  'line-height',
] as const;

/** CSS text declaring every token, for a stylesheet or a design tool. */
export function exportSearchBoxTokens(
  tokens: Readonly<Record<string, string>> = {},
  selector = ':root',
): string {
  const lines = searchBoxTokenNames.map(
    (name) => `  --war-search-box-${name}: ${tokens[name] || 'initial'};`,
  );
  return `${selector} {\n${lines.join('\n')}\n}\n`;
}

/** Named configurations used for visual regression and documentation. */
export const searchBoxReferenceStates: readonly {
  name: string;
  props: Readonly<Record<string, unknown>>;
}[] = [
  { name: 'empty', props: { label: 'Empty' } },
  { name: 'filled', props: { label: 'Filled', value: 'invoice' } },
  { name: 'loading', props: { label: 'Loading', loading: true } },
  { name: 'error', props: { label: 'Error', error: 'Server unavailable' } },
  { name: 'disabled', props: { label: 'Disabled', disabled: true } },
  { name: 'results', props: { label: 'Results', value: 'a', resultCount: 3 } },
];

const part = <T extends Element>(box: WarSearchBox, selector: string): T => {
  const found = box.shadowRoot?.querySelector<T>(selector);
  if (!found) throw new Error(`war-search-box has no ${selector}`);
  return found;
};

/** Helpers that drive a WarSearchBox the way a user does, in any test runner. */
export const warSearchBoxTestUtils = {
  /** Sets suggestions, as a data binding would, and waits for the render. */
  async setData(box: WarSearchBox, suggestions: WarSearchBox['suggestions']) {
    box.suggestions = suggestions;
    await box.updateComplete;
  },
  async type(box: WarSearchBox, text: string) {
    const input = part<HTMLInputElement>(box, '[part=input]');
    input.focus();
    input.value = text;
    input.dispatchEvent(new InputEvent('input'));
    await box.updateComplete;
  },
  async press(box: WarSearchBox, key: string, init: KeyboardEventInit = {}) {
    part(box, '[part=input]').dispatchEvent(
      new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        cancelable: true,
        ...init,
      }),
    );
    await box.updateComplete;
  },
  /** Clicks the suggestion with this label. */
  async select(box: WarSearchBox, label: string) {
    const option = [
      ...(box.shadowRoot?.querySelectorAll<HTMLElement>('[role=option]') ?? []),
    ].find((node) => node.textContent?.includes(label));
    if (!option) throw new Error(`No suggestion "${label}"`);
    option.click();
    await box.updateComplete;
  },
  state: (box: WarSearchBox) => box.getState(),
};
