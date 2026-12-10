import { afterEach, expect, it } from 'vitest';
import {
  WAR_TEXT_BOX_TESTING_CONTRACT,
  findWarTextBox,
  runWarTextBoxI18nHarness,
} from './text-box-testing.js';
import { WarTextBox } from './war-text-box.js';

afterEach(() => document.body.replaceChildren());

async function make(props: Partial<WarTextBox>): Promise<WarTextBox> {
  const field = Object.assign(new WarTextBox(), props);
  document.body.append(field);
  await field.updateComplete;
  return field;
}

it('A12-F10 counts graphemes, code points and UTF-16 units and reports once per update', async () => {
  const family = '\u{1F468}‍\u{1F469}‍\u{1F467}';
  const lengths: Record<string, number> = {};
  for (const mode of ['grapheme', 'codepoint', 'utf16'] as const) {
    const field = await make({ label: mode, countMode: mode, counter: 'used' });
    field.value = family;
    await field.updateComplete;
    lengths[mode] = field.length;
  }
  expect(lengths).toEqual({ grapheme: 1, codepoint: 5, utf16: 8 });
  const field = await make({ label: 'n', counter: 'used', maxLength: 10 });
  const events: number[] = [];
  field.addEventListener('war-count-change', (event) =>
    events.push((event as CustomEvent<{ count: number }>).detail.count),
  );
  field.value = 'abc';
  field.value = 'abcd';
  await field.updateComplete;
  expect(events).toEqual([4]);
});

it('A14-F07 locator helper fills, clears and reads error and counter', async () => {
  await make({ label: 'Email', counter: 'used', maxLength: 20 });
  const box = findWarTextBox(document, { name: 'Email' });
  expect(box).toBeDefined();
  await box!.fill('a@b.co');
  expect(box!.value).toBe('a@b.co');
  expect(box!.counter()).toContain('6');
  await box!.clear();
  expect(box!.value).toBe('');
  expect(box!.isInvalid()).toBe(false);
  expect(findWarTextBox(document, { name: 'Missing' })).toBeUndefined();
});

it('A14-F20 the testing contract names parts that are rendered', async () => {
  const field = await make({ label: 'Name', helperText: 'Help' });
  for (const part of WAR_TEXT_BOX_TESTING_CONTRACT.parts.always)
    expect(field.shadowRoot?.querySelector(`[part~="${part}"]`)).not.toBeNull();
});

it('A10-F20 the i18n harness passes every scenario', async () => {
  const field = await make({ label: 'Name', counter: 'used' });
  const report = await runWarTextBoxI18nHarness(field);
  expect(report.filter((check) => !check.passed)).toEqual([]);
  expect(report.length).toBeGreaterThanOrEqual(6);
});
