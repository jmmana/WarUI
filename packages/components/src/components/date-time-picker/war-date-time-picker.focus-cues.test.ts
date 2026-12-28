import { afterEach, describe, expect, test } from 'vitest';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import './war-date-time-picker.js';
import { themeContrastStyles } from './theme-styles-contrast.js';
import { themeBaseStyles } from './theme-styles-base.js';

async function mount(props: Partial<WarDateTimePicker>) {
  const el = document.createElement(
    'war-date-time-picker',
  ) as WarDateTimePicker;
  Object.assign(el, {
    mode: 'date',
    lang: 'en-US',
    display: 'inline',
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const stops = (el: WarDateTimePicker) => [
  ...el.shadowRoot!.querySelectorAll<HTMLButtonElement>(
    '[data-day][tabindex="0"]',
  ),
];

afterEach(() => {
  document.body.replaceChildren();
});

describe('DATE-A16-F06 the grid always has a tab stop', () => {
  test('a tab stop before min is focusable, explained and never picked', async () => {
    const el = await mount({
      viewDate: Date.UTC(2024, 4, 1, 12),
      min: '2024-05-31',
    });
    const [stop, ...more] = stops(el);
    expect(more).toEqual([]);
    expect([stop!.disabled, stop!.getAttribute('aria-disabled')]).toEqual([
      false,
      'true',
    ]);
    const why = stop!.getAttribute('aria-describedby')!;
    expect(el.shadowRoot!.getElementById(why)!.textContent).toBe(
      'Before the earliest date',
    );
    stop!.click();
    await el.updateComplete;
    expect(el.value).toBeFalsy();
  });
});

describe('DATE-A16-F07, F14, F18 cues and motion', () => {
  const cues = themeContrastStyles.cssText;

  test('selected and in-range days differ by more than colour', () => {
    expect(cues).toMatch(/\.cell\[data-selected\] \{\s*font-weight/);
    expect(cues).toMatch(/\[data-range='middle'\] \{\s*text-decoration/);
  });

  test('no-animation stops every transition, not only the panel', () => {
    expect(themeBaseStyles.cssText).toContain(':host([no-animation]) * {');
  });
});
