import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid, getRoot } from './property-grid-test-utils.js';
import type {
  WarPropertyAnnouncement,
  WarPropertyDescriptors,
  WarPropertyHistoryOptions,
} from './property-grid-types.js';

afterEach(() => {
  document.body.innerHTML = '';
});

async function open(
  descriptors: WarPropertyDescriptors,
  value: object,
  history: WarPropertyHistoryOptions = {},
  extra: object = {},
) {
  const grid = await createGrid({ descriptors, value, history, ...extra });
  await grid.updateComplete;
  return grid;
}

const said = async () => {
  await new Promise((done) => setTimeout(done, 80));
  return document.querySelector('[data-war-live-region="polite"]')!.textContent;
};

/** What is said after the value is set and taken back. */
async function getSaid(
  descriptor: WarPropertyDescriptors[string],
  before: unknown,
  after: unknown,
  extra: object = {},
): Promise<string> {
  const grid = await open(
    { key: { label: 'Key', ...descriptor } },
    { key: before },
    {},
    extra,
  );
  await grid.setValue('key', after, { record: true });
  await grid.undo();
  const text = await said();
  document.body.innerHTML = '';
  return text;
}

describe('war-property-grid what history says', () => {
  it('PROP-A16-F16 never says the value of a password', async () => {
    const formatter = vi.fn((told: WarPropertyAnnouncement) => {
      expect(told.entry?.changes[0]?.newValue).toBe('s3cret');
      return undefined as unknown as string;
    });
    const grid = await open(
      { pin: { label: 'PIN', editor: 'password' } },
      { pin: 'old' },
      { announceFormatter: formatter, showPanel: true },
    );
    await grid.setValue('pin', 's3cret', { record: true });
    await grid.undo();
    expect(await said()).toBe('Undone: PIN');
    await grid.redo();
    expect(await said()).toBe('Redone: PIN');
    expect(formatter).toHaveBeenCalledTimes(2);
    const panel = getRoot(grid).querySelector('[role="listbox"]')!;
    expect(panel.outerHTML).not.toContain('s3cret');
  });

  it('PROP-A16-F16 keeps a password quiet in errors and after new rules', async () => {
    const grid = await open(
      {
        pin: {
          label: 'PIN',
          editor: 'password',
          validate: (pin, object) =>
            (object as { max: number }).max > 3 ? undefined : `${String(pin)}!`,
        },
        max: { historyIgnore: true },
      },
      { pin: 'hunter2', max: 9 },
    );
    await grid.setValue('pin', 's3cret', { record: true });
    await grid.setValue('max', 1, { record: true });
    await grid.undo();
    const text = await said();
    expect(text).toContain('PIN');
    expect(text).not.toContain('hunter2');
    grid.descriptors = { pin: { label: 'PIN' }, max: {} };
    await grid.updateComplete;
    await grid.redo();
    expect(await said()).not.toContain('s3cret');
  });

  it('PROP-A16-F16 keeps what is inside a secret, or written only, quiet', async () => {
    const grid = await open(
      { login: { editor: 'password', expanded: true } },
      { login: { token: 'a' } },
    );
    await grid.setValue('login.token', 's3cret', { record: true });
    await grid.undo();
    expect(await said()).toBe('Undone: Token');
    document.body.innerHTML = '';
    const other = await createGrid({
      schema: { properties: { key: { type: 'string', writeOnly: true } } },
      value: { key: 'a' },
    });
    await other.setValue('key', 's3cret', { record: true });
    await other.undo();
    expect(await said()).toBe('Undone: key');
  });

  it('PROP-A16-F16 says an option by its label, not its value', async () => {
    const options = [
      { value: 'm', label: 'Medium', icon: 'x' },
      { value: 'l', label: 'Large' },
    ];
    expect(await getSaid({ options }, 'l', 'm')).toBe(
      'Undid change Key to Medium',
    );
  });

  it('PROP-A16-F16 uses the converter of the property', async () => {
    const converter = {
      format: (v: unknown) => `${Number(v) / 100} m`,
      parse: Number,
    };
    expect(await getSaid({ converter }, 100, 250)).toBe(
      'Undid change Key to 2.5 m',
    );
    const broken = {
      format: (): string => {
        throw new Error('no');
      },
      parse: Number,
    };
    expect(await getSaid({ converter: broken }, 1, 2)).toBe('Undone: Key');
  });

  it('PROP-A16-F16 says dates and numbers as the locale writes them', async () => {
    const day = new Date(2026, 2, 5);
    const date = await getSaid({ type: 'date' }, new Date(2020, 0, 1), day);
    expect(date).toBe('Undid change Key to Mar 5, 2026');
    expect(await getSaid({ editor: 'date' }, '2020-01-01', '2026-03-05')).toBe(
      'Undid change Key to Mar 5, 2026',
    );
    expect(await getSaid({}, 1, 1.5, { locale: 'de' })).toContain('1,5');
  });

  it('PROP-A16-F16 leaves out a value the row shows without text', async () => {
    expect(await getSaid({}, false, true)).toBe('Undone: Key');
    expect(await getSaid({}, { a: 1 }, { a: 2 })).toBe('Undone: Key');
  });
});
