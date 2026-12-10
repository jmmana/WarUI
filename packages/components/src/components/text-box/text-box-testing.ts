import { count, type CountMode } from './text-box-logic.js';
import type { WarTextBox } from './war-text-box.js';

/** What a test can rely on: public under semver, a change needs a major version. */
export const WAR_TEXT_BOX_TESTING_CONTRACT = {
  version: 1,
  /** Parts that exist whenever the matching feature is on. */
  parts: {
    always: ['field', 'input', 'label'],
    conditional: {
      counter: 'counter is set',
      error: 'the field is invalid and errors are shown',
      helper: 'helper-text is set',
    },
  },
  /** Events, in the order they fire for one edit. */
  events: ['war-input', 'war-change', 'war-count-change'],
  /** Attributes a test may read. */
  attributes: ['aria-invalid', 'aria-describedby', 'aria-busy'],
} as const;

export interface WarTextBoxHandle {
  element: WarTextBox;
  fill(text: string): Promise<void>;
  clear(): Promise<void>;
  readonly value: string;
  /** Text of the visible error, or null. */
  error(): string | null;
  /** Text of the counter, or null. */
  counter(): string | null;
  isInvalid(): boolean;
}

/** The first `war-text-box` whose label matches, as a handle with Playwright-style helpers. */
export function findWarTextBox(
  root: ParentNode,
  query: { name: string | RegExp },
): WarTextBoxHandle | undefined {
  const element = [...root.querySelectorAll<WarTextBox>('war-text-box')].find(
    (box) => {
      const label = box.label ?? box.getAttribute('label') ?? '';
      return typeof query.name === 'string'
        ? label === query.name
        : query.name.test(label);
    },
  );
  if (!element) return undefined;
  const part = (name: string): HTMLElement | null | undefined =>
    element.shadowRoot?.querySelector<HTMLElement>(`[part~="${name}"]`);
  const input = (): HTMLInputElement | HTMLTextAreaElement | null | undefined =>
    element.shadowRoot?.querySelector('input, textarea');
  const type = async (text: string): Promise<void> => {
    await element.updateComplete;
    const control = input();
    if (!control) return;
    control.value = text;
    control.dispatchEvent(
      new Event('input', { bubbles: true, composed: true }),
    );
    control.dispatchEvent(new Event('change', { bubbles: true }));
    await element.updateComplete;
  };
  return {
    element,
    fill: type,
    clear: () => type(''),
    get value() {
      return element.value;
    },
    error: () => part('error')?.textContent?.trim() || null,
    counter: () => part('counter')?.textContent?.trim() || null,
    isInvalid: () => input()?.getAttribute('aria-invalid') === 'true',
  };
}

export interface WarTextBoxI18nCheck {
  group: 'Counting' | 'IME' | 'Events';
  name: string;
  passed: boolean;
  detail: string;
}

/**
 * Runs scripted internationalisation scenarios against a live field and
 * reports each one. It leaves the field as it found it.
 */
export async function runWarTextBoxI18nHarness(
  element: WarTextBox,
): Promise<WarTextBoxI18nCheck[]> {
  const checks: WarTextBoxI18nCheck[] = [];
  const add = (
    group: WarTextBoxI18nCheck['group'],
    name: string,
    passed: boolean,
    detail: string,
  ): void => {
    checks.push({ group, name, passed, detail });
  };
  const family = '\u{1F468}‍\u{1F469}‍\u{1F467}';
  const expected: [CountMode, number][] = [
    ['grapheme', 1],
    ['codepoint', 5],
    ['utf16', 8],
  ];
  for (const [mode, want] of expected) {
    const got = count(family, mode);
    add(
      'Counting',
      `family emoji in ${mode} mode`,
      got === want,
      `${got} (expected ${want})`,
    );
  }
  const root = element.shadowRoot;
  const input = root?.querySelector<HTMLInputElement | HTMLTextAreaElement>(
    'input, textarea',
  );
  if (!input) {
    add('IME', 'a control is rendered', false, 'no input found');
    return checks;
  }
  const before = element.value;
  let changes = 0;
  const onChange = (): void => {
    changes += 1;
  };
  element.addEventListener('war-change', onChange);
  input.dispatchEvent(
    new CompositionEvent('compositionstart', { bubbles: true, composed: true }),
  );
  input.value = 'に';
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  input.dispatchEvent(new FocusEvent('blur'));
  await element.updateComplete;
  add(
    'IME',
    'no change is committed while composing',
    changes === 0,
    `${changes} change events`,
  );
  input.value = '日本';
  input.dispatchEvent(
    new CompositionEvent('compositionend', {
      bubbles: true,
      composed: true,
      data: '日本',
    }),
  );
  input.dispatchEvent(new FocusEvent('blur'));
  await element.updateComplete;
  add(
    'IME',
    'the composed text is committed once it ends',
    element.value === '日本' && changes === 1,
    `value "${element.value}", ${changes} change events`,
  );
  element.removeEventListener('war-change', onChange);
  const seen: number[] = [];
  const onCount = (event: Event): void => {
    seen.push((event as CustomEvent<{ count: number }>).detail.count);
  };
  element.addEventListener('war-count-change', onCount);
  input.value = family;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await element.updateComplete;
  element.removeEventListener('war-count-change', onCount);
  add(
    'Events',
    'count-change reports the text as seen by a person',
    element.counter === '' || seen.includes(1),
    `counts: ${seen.join(', ') || 'counter off'}`,
  );
  input.value = before;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await element.updateComplete;
  return checks;
}
