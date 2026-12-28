// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/i18n/I18N-A04-*.ts',
  { eager: true },
);
const examples = Object.values(modules).map((module) => module.default);

async function draw(id: string, values: Record<string, string | boolean> = {}) {
  const example = examples.find((each) => each.featureId.endsWith(id))!;
  const stage = document.body.appendChild(document.createElement('div'));
  const defaults = Object.fromEntries(
    example.controls.map((control) => [control.name, control.default]),
  );
  await example.render(stage, { ...defaults, ...values });
  return stage;
}

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('I18N-A04 formatting examples', () => {
  it('has one for each of the eight features, with language and direction', async () => {
    expect(examples.map((each) => each.featureId).sort()).toEqual(
      [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `I18N-A04-F0${n}`),
    );
    for (const example of examples) {
      const stage = await draw(example.featureId, { rtl: true });
      expect(stage.querySelector('[dir="rtl"]')).not.toBeNull();
      expect(stage.querySelector('[lang]')).not.toBeNull();
      expect(example.controls.map((control) => control.name)).toContain(
        'language',
      );
    }
  });

  it('writes the values of the language chosen', async () => {
    expect((await draw('F01', { language: 'de' })).textContent).toContain(
      '1.234,5',
    );
    expect((await draw('F03')).textContent).toContain('1.3K1,250');
    expect((await draw('F04')).textContent).toContain('Dec 3, 1969');
    expect((await draw('F07')).textContent).toContain('Ana, Luis y Eva');
  });

  it('keeps the relative time current in a box of a fixed width', async () => {
    vi.useFakeTimers();
    const stage = await draw('F06');
    const output = stage.querySelector<HTMLElement>('p > span')!;
    expect(output.textContent).toBe('55 seconds ago');
    const width = output.style.minInlineSize;
    vi.advanceTimersByTime(5000);
    expect(output.textContent).toBe('1 minute ago');
    expect(output.style.minInlineSize).toBe(width);
    stage.remove();
    vi.advanceTimersByTime(1000);
    expect(vi.getTimerCount()).toBe(0);
  });
});
