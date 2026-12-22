import { afterEach, describe, expect, it, vi } from 'vitest';
import { es } from '@warlockcode/warui-core/i18n/messages/query-builder';
import { registerMessages } from '../../base/messages.js';
import './full.js';
import type {
  QueryField,
  QueryGroup,
  WarQueryBuilder,
  WarQueryChangeDetail,
} from './war-query-builder.js';

const FIELDS: QueryField[] = [
  { name: 'name', label: 'Name', type: 'text' },
  { name: 'age', label: 'Age', type: 'number' },
  { name: 'active', label: 'Active', type: 'boolean' },
  { name: 'city', label: 'City', type: 'list', options: ['Cali', 'Pasto'] },
];

const QUERY: QueryGroup = {
  join: 'and',
  items: [
    { field: 'name', op: 'contains', value: 'an' },
    { field: 'age', op: 'greaterThan', value: 30 },
  ],
};

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

async function mount(
  props: Partial<WarQueryBuilder> = {},
  markup = '<war-query-builder></war-query-builder>',
) {
  document.body.innerHTML = markup;
  const element = document.body.querySelector('war-query-builder')!;
  Object.assign(element, { fields: FIELDS, ...props });
  await element.updateComplete;
  return element;
}

const all = <T extends HTMLElement = HTMLElement>(
  element: WarQueryBuilder,
  selector: string,
) => [...element.shadowRoot!.querySelectorAll<T>(selector)];
const one = <T extends HTMLElement = HTMLElement>(
  element: WarQueryBuilder,
  selector: string,
) => element.shadowRoot!.querySelector<T>(selector)!;
const focused = (element: WarQueryBuilder) =>
  element.shadowRoot!.activeElement as HTMLElement;

async function choose(element: WarQueryBuilder, selector: string, at: string) {
  const select = one<HTMLSelectElement>(element, selector);
  select.value = at;
  select.dispatchEvent(new Event('change', { bubbles: true }));
  await element.updateComplete;
}

async function click(element: WarQueryBuilder, selector: string) {
  one(element, selector).click();
  await element.updateComplete;
  await Promise.resolve();
}

describe('war-query-builder', () => {
  it('names each rule by position and field', async () => {
    const element = await mount({ value: QUERY });
    expect(
      all(element, '[part="rule"]').map((r) => r.getAttribute('aria-label')),
    ).toEqual(['Rule 1 of 2, Name', 'Rule 2 of 2, Age']);
  });

  it('adds a rule, reports it and focuses its field', async () => {
    const element = await mount();
    const changes: WarQueryChangeDetail[] = [];
    element.addEventListener('war-change', (event) =>
      changes.push((event as CustomEvent<WarQueryChangeDetail>).detail),
    );
    await click(element, '[part~="add-rule"]');
    expect(element.value.items).toEqual([{ field: 'name', op: 'contains' }]);
    expect(changes[0]!.reason).toBe('add');
    expect(changes[0]!.issues).toEqual([
      { path: [0], code: 'missing-value' },
    ]);
    expect(focused(element).dataset.focus).toBe('field');
  });

  it('keeps the value controlled when the change is cancelled', async () => {
    const element = await mount({ value: QUERY });
    element.addEventListener('war-before-change', (e) => e.preventDefault());
    await click(element, '[data-path="0"] [part~="remove"]');
    expect(element.value).toBe(QUERY);
    expect(all(element, '[part="rule"]')).toHaveLength(2);
  });

  it('moves focus sensibly after a removal', async () => {
    const element = await mount({ value: QUERY });
    await click(element, '[data-path="0"] [part~="remove"]');
    expect(focused(element).dataset.focus).toBe('field');
    await click(element, '[data-path="0"] [part~="remove"]');
    expect(focused(element).dataset.focus).toBe('add');
  });

  it('switches the editor with the field and the operator', async () => {
    const element = await mount({ value: QUERY });
    await choose(element, '[data-path="1"] [part="operator"]', 'inRange');
    expect(all(element, '[data-path="1"] input')).toHaveLength(2);
    await choose(element, '[data-path="1"] [part="field"]', 'city');
    expect(element.value.items[1]).toEqual({ field: 'city', op: 'equals' });
    await choose(element, '[data-path="1"] [part="value"] select', '1');
    expect(element.value.items[1]).toMatchObject({ value: 'Pasto' });
  });

  it('keeps numbers as numbers', async () => {
    const element = await mount({ value: QUERY });
    const input = one<HTMLInputElement>(element, '[data-path="1"] input');
    input.value = '41.5';
    input.dispatchEvent(new Event('change'));
    expect(element.value.items[1]).toMatchObject({ value: 41.5 });
  });

  it('nests groups up to the depth limit and duplicates within the rule limit', async () => {
    const element = await mount({ maxDepth: 2, maxRules: 2 });
    element.addGroup();
    await element.updateComplete;
    expect(one(element, '[data-path="0"]').getAttribute('aria-label')).toBe(
      'Group 1 of 1, level 2',
    );
    expect(all(element, '[data-path="0"] [part~="add-group"]')).toHaveLength(1);
    expect(
      one<HTMLButtonElement>(element, '[data-path="0"] [part~="add-group"]')
        .disabled,
    ).toBe(true);
    element.addRule([0]);
    element.addRule([0]);
    await element.updateComplete;
    expect((element.value.items[0] as QueryGroup).items).toHaveLength(2);
    expect(one(element, '[part="limit"]').textContent).toContain('2');
  });

  it('turns a rule off without removing it', async () => {
    const element = await mount({ value: QUERY });
    await click(element, '[data-path="0"] [part~="disable"]');
    expect(element.value.items[0]).toMatchObject({ disabled: true });
  });

  it('submits JSON with its form, validates and resets', async () => {
    document.body.innerHTML = `<form><war-query-builder name="q" required
      value='${JSON.stringify(QUERY)}'></war-query-builder></form>`;
    const element = document.querySelector('war-query-builder')!;
    element.fields = FIELDS;
    await element.updateComplete;
    expect(element.value).toEqual(QUERY);
    expect(element.checkValidity()).toBe(true);
    element.value = { join: 'and', items: [] };
    expect(element.checkValidity()).toBe(false);
    element.value = { join: 'and', items: [{ field: 'age', op: 'equals' }] };
    expect(element.checkValidity()).toBe(false);
    element.formResetCallback();
    expect(element.value).toEqual(QUERY);
  });

  it('keeps values set before the element is defined', async () => {
    const early = document.createElement('war-qb-early') as WarQueryBuilder;
    early.value = QUERY;
    early.fields = FIELDS;
    document.body.append(early);
    const { WarQueryBuilder: Base } = await import('./full.js');
    customElements.define('war-qb-early', class extends Base {});
    await early.updateComplete;
    expect(all(early, '[part="rule"]')).toHaveLength(2);
  });

  it('shows a one-line summary and a read-only view', async () => {
    const element = await mount({ value: QUERY, showSummary: true });
    expect(one(element, '[part="summary"]').textContent!.trim()).toBe(
      'Name contains "an" and Age is greater than 30',
    );
    element.readOnly = true;
    await element.updateComplete;
    expect(all(element, 'select, input, button')).toHaveLength(0);
    expect(element.shadowRoot!.textContent).toContain(
      'Age is greater than 30',
    );
  });

  it('moves a rule with the arrow keys on its handle', async () => {
    const element = await mount({ value: QUERY, reorderable: true });
    one(element, '[data-path="1"] .handle').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', cancelable: true }),
    );
    await element.updateComplete;
    await Promise.resolve();
    expect(element.value.items.map((r) => (r as { field: string }).field))
      .toEqual(['age', 'name']);
    expect(focused(element).closest<HTMLElement>('[data-path]')!.dataset.path)
      .toBe('0');
  });

  it('loads options, offers a retry after a failure and shows them', async () => {
    const load = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue([{ value: 7, label: 'Seven' }]);
    const element = await mount({
      fields: [{ name: 'code', type: 'list', options: load }],
      value: { join: 'and', items: [{ field: 'code', op: 'equals' }] },
    });
    await vi.waitFor(() => one(element, '.options-error button').click());
    await vi.waitFor(() =>
      expect(one(element, '[part="value"] select').textContent).toContain(
        'Seven',
      ),
    );
    await choose(element, '[part="value"] select', '0');
    expect(element.value.items[0]).toMatchObject({ value: 7 });
  });

  it('runs a custom editor and hides its own change events', async () => {
    const outside = vi.fn();
    const element = await mount({
      fields: [
        {
          name: 'x',
          type: 'text',
          editor: ({ setValue, label }) => {
            const button = document.createElement('button');
            button.className = 'mine';
            button.setAttribute('aria-label', label);
            button.onclick = () => setValue('picked');
            return button;
          },
        },
      ],
      value: { join: 'and', items: [{ field: 'x', op: 'equals' }] },
    });
    element.addEventListener('war-change', outside);
    one(element, '.mine').dispatchEvent(
      new CustomEvent('war-change', { bubbles: true, composed: true }),
    );
    expect(outside).not.toHaveBeenCalled();
    one(element, '.mine').click();
    expect(element.value.items[0]).toMatchObject({ value: 'picked' });
  });

  it('speaks Spanish from the lang attribute', async () => {
    registerMessages('query-builder', 'es', es);
    const element = await mount(
      {},
      '<war-query-builder lang="es"></war-query-builder>',
    );
    expect(element.shadowRoot!.textContent).toContain('Añadir regla');
  });
});
