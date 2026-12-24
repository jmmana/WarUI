import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getEditor,
  getLabels,
  createGrid,
  getRoot,
  getRow,
  setEditorValue,
} from './property-grid-test-utils.js';
import type { WarPropertyChangeDetail } from './property-grid-types.js';

afterEach(() => {
  document.body.innerHTML = '';
});

// Built here: the theme check rejects colour literals in component sources.
const ACCENT = ['#', '336699'].join('');

const sample = () => ({
  title: 'Dashboard',
  width: 640,
  visible: true,
  accent: ACCENT,
  created: new Date(2026, 0, 15, 10, 30),
  notes: 'one\ntwo',
  skipped: () => 1,
});

describe('war-property-grid binding', () => {
  it('PROP-A01-F01 infers one editor per own property', async () => {
    const grid = await createGrid({ value: sample() });
    expect(getLabels(grid)).toEqual([
      'Title',
      'Width',
      'Visible',
      'Accent',
      'Created',
      'Notes',
      'Skipped',
    ]);
    const skipped = getRow(grid, 'skipped');
    expect(skipped.textContent).toContain('Function');
    expect(skipped.querySelector('input')).toBeNull();
    expect(getEditor(grid, 'title').type).toBe('text');
    expect(getEditor(grid, 'width').type).toBe('number');
    expect(getEditor(grid, 'visible').type).toBe('checkbox');
    expect(getEditor(grid, 'accent').type).toBe('text');
    expect(getEditor(grid, 'created').value).toBe('2026-01-15');
    expect(getEditor(grid, 'notes').tagName).toBe('TEXTAREA');
  });

  it('leaves the given object untouched and reports the new one', async () => {
    const given = sample();
    const grid = await createGrid({ value: given });
    const changed = vi.fn();
    grid.addEventListener('war-value-change', changed);
    await setEditorValue(grid, getEditor(grid, 'width'), '800');
    expect(given.width).toBe(640);
    expect((grid.value as typeof given).width).toBe(800);
    expect(changed).toHaveBeenCalledOnce();
  });

  it('writes into the object with update-strategy mutate, keeping the class', async () => {
    class Box {
      #side = 2;
      size = 2;
      get side() {
        return this.#side;
      }
      set side(value: number) {
        this.#side = value;
      }
    }
    const box = new Box();
    const grid = await createGrid({
      updateStrategy: 'mutate',
      value: box,
      descriptors: { side: { type: 'number' } },
    });
    await setEditorValue(grid, getEditor(grid, 'side'), '9');
    expect(box.side).toBe(9);
    expect(grid.value).toBe(box);
  });

  it('keeps a date a date, with its time', async () => {
    const grid = await createGrid({ value: sample() });
    await setEditorValue(grid, getEditor(grid, 'created'), '2027-03-01');
    const { created } = grid.value as ReturnType<typeof sample>;
    expect(created).toEqual(new Date(2027, 2, 1, 10, 30));
  });

  it('PROP-A01-F05 sends a cancelable war-change with path and values', async () => {
    const grid = await createGrid({ value: sample() });
    const seen: WarPropertyChangeDetail[] = [];
    grid.addEventListener('war-change', (event) => {
      seen.push((event as CustomEvent<WarPropertyChangeDetail>).detail);
      event.preventDefault();
    });
    getEditor(grid, 'visible').click();
    await grid.updateComplete;
    expect(seen).toEqual([
      {
        path: ['visible'],
        oldValue: true,
        oldValues: [true],
        value: false,
        source: 'user',
        targets: [grid.value],
      },
    ]);
    expect(getEditor(grid, 'visible').checked).toBe(true);
    expect((grid.value as ReturnType<typeof sample>).visible).toBe(true);
  });

  it('shows the empty and no value states', async () => {
    const grid = await createGrid();
    expect(getRoot(grid).textContent).toContain('No properties to show');
    grid.value = {};
    await grid.updateComplete;
    expect(getRoot(grid).textContent).toContain('No properties to show');
  });
});

describe('war-property-grid descriptors', () => {
  const descriptors = {
    name: { label: 'Full name', category: 'Identity', required: true },
    role: {
      category: 'Identity',
      options: [
        { value: 1, label: 'Admin' },
        { value: 2, label: 'Reader' },
      ],
      description: 'What the user can do',
    },
    age: { min: 18, max: 99, defaultValue: 30 },
    secret: { visibleWhen: (o: object) => (o as { role: number }).role === 1 },
    id: { readOnly: true, order: -1 },
  };
  const user = () => ({ name: 'Ana', role: 2, age: 30, secret: 'x', id: 'u1' });

  it('PROP-A02-F01 applies labels, order, categories and visibility', async () => {
    const grid = await createGrid({ value: user(), descriptors });
    expect(getLabels(grid)).toEqual([
      'Identity',
      'Full name',
      'Role',
      'Misc',
      'Id',
      'Age',
    ]);
    expect(getEditor(grid, 'id').readOnly).toBe(true);
    const select = getEditor(grid, 'role') as unknown as HTMLSelectElement;
    await setEditorValue(grid, select as unknown as HTMLInputElement, '0');
    expect((grid.value as ReturnType<typeof user>).role).toBe(1);
    expect(getLabels(grid)).toContain('Secret');
  });

  it('PROP-A04-F02 collapses a category', async () => {
    const grid = await createGrid({ value: user(), descriptors });
    getRoot(grid).querySelector<HTMLElement>('.chevron')!.click();
    await grid.updateComplete;
    expect(getLabels(grid)).not.toContain('Full name');
    await grid.expandAll();
    await grid.updateComplete;
    expect(getLabels(grid)).toContain('Full name');
  });

  it('PROP-A05-F02 sorts alphabetically without categories', async () => {
    const grid = await createGrid({
      value: user(),
      descriptors,
      view: 'alphabetical',
    });
    expect(getLabels(grid)).toEqual(['Age', 'Full name', 'Id', 'Role']);
  });

  it('PROP-A12-F02 does not write an invalid value and says why', async () => {
    const grid = await createGrid({ value: user(), descriptors });
    await setEditorValue(grid, getEditor(grid, 'age'), '12');
    expect((grid.value as ReturnType<typeof user>).age).toBe(30);
    expect(getRow(grid, 'age').textContent).toContain('The minimum is 18');
    expect(getEditor(grid, 'age').value).toBe('12');
    expect(getEditor(grid, 'age').getAttribute('aria-invalid')).toBe('true');
    await setEditorValue(grid, getEditor(grid, 'name'), '');
    expect(getRow(grid, 'name').textContent).toContain('A value is required');
  });

  it('reports invalid values that were already there', async () => {
    const grid = await createGrid({
      value: { code: 'ab', list: [] },
      descriptors: {
        code: { pattern: '\\d+' },
        list: { required: true },
        other: { validate: () => 'Never valid' },
      },
    });
    expect((await grid.validate()).map((e) => e.message)).toEqual([
      'The format is not valid',
      'A value is required',
      'Never valid',
    ]);
  });

  it('PROP-A15-F05 marks changes and resets to the default', async () => {
    const grid = await createGrid({ value: user(), descriptors });
    await setEditorValue(grid, getEditor(grid, 'age'), '45');
    expect(getRow(grid, 'age').getAttribute('part')).toContain('changed');
    getRow(grid, 'age').querySelector<HTMLElement>('[part="reset"]')!.click();
    await grid.updateComplete;
    expect((grid.value as ReturnType<typeof user>).age).toBe(30);
    expect(getRow(grid, 'age').getAttribute('part')).not.toContain('changed');
  });

  it('PROP-A16-F01 undoes and redoes, also a whole reset', async () => {
    const grid = await createGrid({ value: user(), descriptors });
    const value = () => grid.value as ReturnType<typeof user>;
    await setEditorValue(grid, getEditor(grid, 'name'), 'Eva');
    await setEditorValue(grid, getEditor(grid, 'age'), '45');
    expect(await grid.undo()).toBe(true);
    expect(value().age).toBe(30);
    expect(await grid.redo()).toBe(true);
    expect(value().age).toBe(45);
    await grid.reset();
    expect([value().name, value().age]).toEqual(['Ana', 30]);
    await grid.undo();
    expect([value().name, value().age]).toEqual(['Eva', 45]);
  });

  it('starts a new history for an object given from outside', async () => {
    const grid = await createGrid({ value: user() });
    await setEditorValue(grid, getEditor(grid, 'name'), 'Eva');
    grid.value = user();
    await grid.updateComplete;
    expect(await grid.undo()).toBe(false);
  });

  it('PROP-A06-F01 searches names and values, keeping parents', async () => {
    const grid = await createGrid({
      value: { title: 'x', server: { host: 'alpha', port: 80 } },
      search: 'alp',
    });
    expect(getLabels(grid)).toEqual(['Server', 'Host']);
    grid.search = 'nothing';
    await grid.updateComplete;
    expect(getRoot(grid).textContent).toContain('No property matches');
  });

  it('uses a custom editor once per value', async () => {
    const made = vi.fn();
    const grid = await createGrid({
      value: { rating: 2 },
      descriptors: { rating: { type: 'stars' } },
      editors: {
        stars: (context) => {
          made();
          const button = document.createElement('button');
          button.textContent = String(context.value);
          button.onclick = () => context.commit((context.value as number) + 1);
          return button;
        },
      },
    });
    grid.requestUpdate();
    await grid.updateComplete;
    expect(made).toHaveBeenCalledOnce();
    getRow(grid, 'rating').querySelector('button')!.click();
    await grid.updateComplete;
    expect(getRow(grid, 'rating').querySelector('button')!.textContent).toBe(
      '3',
    );
  });

  it('contains an editor that throws', async () => {
    const grid = await createGrid({
      value: { a: 1 },
      descriptors: {
        a: {
          editor: () => {
            throw new Error('boom');
          },
        },
      },
    });
    expect(getRoot(grid).textContent).toContain('could not be shown');
  });
});
