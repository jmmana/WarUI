import { html } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';
import { $, create, labels, message, settle, type } from './select-test-kit.js';
import type { WarSelect } from './war-select.js';

afterEach(() => document.body.replaceChildren());

const people = [
  { value: 'a', label: 'Ada', icon: '★', description: 'Maths', badge: 3 },
  { value: 'g', label: 'Grace' },
];
async function open(props: Record<string, unknown> = {}) {
  const el = await create({ options: people, ...props });
  el.show();
  await settle(el);
  return el;
}
const text = (el: WarSelect, part: string) => $(el, part)?.textContent.trim();

describe('WarSelect templates', () => {
  it('SELE-A09-F02 F03 F05 renders description, icon and badge', async () => {
    const el = await open();
    expect(text(el, 'description')).toBe('Maths');
    expect(text(el, 'icon')).toBe('★');
    expect($(el, 'icon').getAttribute('aria-hidden')).toBe('true');
    expect(text(el, 'badge')).toBe('3');
  });
  it('SELE-A09-F06 shows a check on the selected option', async () => {
    const el = await open({ checkIndicator: true, value: 'g' });
    const checks = [...el.shadowRoot!.querySelectorAll('.check')];
    expect(checks.map((c) => c.textContent.trim())).toEqual(['', '✓']);
  });
  it('SELE-A09-F13 templates group headings', async () => {
    const el = await open({
      options: [{ label: 'G', options: ['x', 'y'] }],
      renderGroup: (group: string, count: number) =>
        html`<b>${group} (${count})</b>`,
    });
    expect(text(el, 'group-label')).toBe('G (2)');
  });
  it('SELE-A09-F15 separates no options from no results', async () => {
    const none = await open({ options: [] });
    expect(message(none)).toBe('No options');
    const el = await open({ searchable: true });
    await type(el, 'zz');
    expect(message(el)).toBe('No results');
    el.renderEmpty = (query) => `Nothing like ${query}`;
    await settle(el);
    expect(message(el)).toBe('Nothing like zz');
  });
  it('SELE-A09-F17 F18 projects header and footer and stays open', async () => {
    const el = await create();
    el.innerHTML = '<p slot="header">Top</p><button slot="footer">Add</button>';
    el.show();
    await settle(el);
    for (const name of ['header', 'footer'])
      expect(
        el
          .shadowRoot!.querySelector<HTMLSlotElement>(`slot[name=${name}]`)!
          .assignedElements(),
      ).toHaveLength(1);
    el.querySelector('button')!.dispatchEvent(
      new Event('pointerdown', { bubbles: true, composed: true }),
    );
    expect(el.open).toBe(true);
  });
});

describe('WarSelect data binding', () => {
  it('SELE-A04-F01 F02 reads objects and primitives', async () => {
    expect(labels(await open())[1]).toBe('Grace');
    const el = await open({ options: [1, 2], value: 2 });
    expect(labels(el)).toEqual(['1', '2']);
    expect(text(el, 'value')).toBe('2');
  });
  it('SELE-A04-F04 F05 F06 maps fields by name or function', async () => {
    const rows = [{ id: 7, name: 'Seven', off: true }];
    const el = await open({
      options: rows,
      optionValue: 'id',
      optionLabel: (row: { name: string }) => row.name.toUpperCase(),
      optionDisabled: 'off',
      value: 7,
    });
    expect(text(el, 'value')).toBe('SEVEN');
    expect($(el, 'option').getAttribute('aria-disabled')).toBe('true');
  });
  it('SELE-A04-F07 F09 groups flat and nested data', async () => {
    const flat = await open({
      options: [{ label: 'x', kind: 'K' }],
      groupBy: 'kind',
    });
    expect(text(flat, 'group-label')).toBe('K');
    const nested = await open({ options: [{ label: 'N', options: ['x'] }] });
    expect(text(nested, 'group-label')).toBe('N');
  });
  it('SELE-A04-F08 reads the description by accessor', async () => {
    const el = await open({
      options: [{ label: 'x', note: 'Hi' }],
      optionDescription: 'note',
    });
    expect(text(el, 'description')).toBe('Hi');
  });
  it('SELE-A04-F10 compares object values by identity key', async () => {
    const el = await open({
      options: [{ label: 'One', value: { id: 1 } }],
      value: { id: 1 },
      isValueEqual: (a: { id: number }, b: { id: number }) => a?.id === b?.id,
    });
    expect($(el, 'option').getAttribute('aria-selected')).toBe('true');
  });
  it('SELE-A04-F14 keeps the selection when options are replaced', async () => {
    const el = await open({ value: 'g' });
    el.options = [{ value: 'g', label: 'Grace H.' }];
    await settle(el);
    expect(el.value).toBe('g');
    expect(text(el, 'value')).toBe('Grace H.');
  });
});
