import { afterEach, describe, expect, it } from 'vitest';
import {
  $,
  announced,
  choose,
  create,
  events,
  labels,
  press,
  settle,
  type,
} from './select-test-kit.js';
import type { WarSelect, WarSelectChangeDetail } from './war-select.js';

afterEach(() => document.body.replaceChildren());

const multi = (props: Record<string, unknown> = {}) =>
  create({ multiple: true, ...props });
const all = (el: WarSelect, part: string) => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>(`[part~=${part}]`),
];
const tags = (el: WarSelect) =>
  all(el, 'tag').map((node) =>
    node.querySelector('.tag-text')!.textContent.trim(),
  );
const option = (el: WarSelect, index: number) => all(el, 'option')[index]!;
async function click(el: WarSelect, index: number, init: MouseEventInit = {}) {
  option(el, index).dispatchEvent(
    new MouseEvent('click', { bubbles: true, ...init }),
  );
  await settle(el);
}
async function open(el: WarSelect) {
  el.show();
  await settle(el);
}
const plain = ['A', 'B', 'C', 'D'];

describe('WarSelect multiple', () => {
  it('SELE-A02-F01 holds a list and marks the listbox', async () => {
    const el = await multi();
    expect(el.getValue()).toEqual([]);
    expect($(el, 'listbox').getAttribute('aria-multiselectable')).toBe('true');
  });
  it('SELE-A02-F02 toggles options and stays open', async () => {
    const el = await multi();
    await choose(el, 'Apple');
    expect(el.open).toBe(true);
    await click(el, 3);
    expect(el.value).toEqual(['apple', 'cherry']);
    await click(el, 0);
    expect(el.value).toEqual(['cherry']);
  });
  it('SELE-A02-F03 SELE-A03-F01 F02 shows removable chips', async () => {
    const el = await multi({ value: ['apple', 'cherry'] });
    expect(tags(el)).toEqual(['Apple', 'Cherry']);
    all(el, 'tag-remove')[0]!.click();
    await settle(el);
    expect(el.value).toEqual(['cherry']);
  });
  it('SELE-A02-F04 SELE-A03-F17 orders by selection or by list', async () => {
    const el = await multi({ value: ['cherry', 'apple'] });
    expect(tags(el)).toEqual(['Cherry', 'Apple']);
    el.tagOrder = 'list';
    await settle(el);
    expect(tags(el)).toEqual(['Apple', 'Cherry']);
  });
  it('SELE-A02-F05 F07 stops at the maximum and says so', async () => {
    const el = await multi({ options: plain, maxSelected: 2 });
    await open(el);
    await click(el, 0);
    await click(el, 1);
    expect(option(el, 2).getAttribute('aria-disabled')).toBe('true');
    await click(el, 2);
    expect(el.value).toEqual(['A', 'B']);
    expect($(el, 'notice').textContent.trim()).toBe('Maximum of 2 reached');
  });
  it('SELE-A02-F06 keeps the minimum', async () => {
    const el = await multi({ options: plain, value: ['A'], minSelected: 1 });
    await open(el);
    await click(el, 0);
    expect(el.value).toEqual(['A']);
    expect(announced(el)).toBe('At least 1 required');
  });
  it('SELE-A02-F08 F09 F14 select-all is tri-state', async () => {
    const el = await multi({ selectAll: true, value: ['apple'] });
    await open(el);
    const box = $(el, 'select-all');
    expect(box.getAttribute('aria-checked')).toBe('mixed');
    box.click();
    await settle(el);
    expect(box.getAttribute('aria-checked')).toBe('true');
    box.click();
    await settle(el);
    expect(el.value).toEqual([]);
  });
  it('SELE-A02-F10 leaves disabled and locked options alone', async () => {
    const el = await multi({
      options: [
        { label: 'A', value: 'a', locked: true },
        { label: 'B', value: 'b', disabled: true },
        { label: 'C', value: 'c' },
      ],
      value: ['a'],
    });
    el.selectAllOptions();
    expect(el.value).toEqual(['a', 'c']);
    el.clear();
    expect(el.value).toEqual(['a']);
  });
  it('SELE-A02-F11 F22 selects a range inside the filtered list', async () => {
    const el = await multi({
      options: ['a1', 'b', 'a2', 'a3'],
      searchable: true,
    });
    await open(el);
    await type(el, 'a');
    await click(el, 0);
    await click(el, 2, { shiftKey: true });
    expect(el.value).toEqual(['a1', 'a2', 'a3']);
  });
  it('SELE-A02-F12 has Ctrl+A and Shift+Arrow', async () => {
    const el = await multi({ options: plain });
    await open(el);
    $(el, 'trigger').dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        shiftKey: true,
        bubbles: true,
      }),
    );
    await settle(el);
    expect(el.value).toEqual(['A', 'B']);
    $(el, 'trigger').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'a', ctrlKey: true, bubbles: true }),
    );
    await settle(el);
    expect(el.value).toEqual(plain);
  });
  it('SELE-A02-F13 replaces on a plain click, toggles with Ctrl', async () => {
    const el = await multi({ options: plain, selectionBehavior: 'replace' });
    await open(el);
    await click(el, 0);
    await click(el, 1);
    expect(el.value).toEqual(['B']);
    await click(el, 2, { ctrlKey: true });
    expect(el.value).toEqual(['B', 'C']);
  });
  it('SELE-A02-F15 scopes select-all to the filtered options', async () => {
    const el = await multi({ selectAll: true, searchable: true });
    await open(el);
    await type(el, 'ap');
    $(el, 'select-all').click();
    await settle(el);
    expect(el.value).toEqual(['apple', 'apricot']);
  });
  it('SELE-A02-F16 fills select-all up to the maximum', async () => {
    const el = await multi({ options: plain, maxSelected: 3 });
    el.selectAllOptions();
    expect(el.value).toEqual(['A', 'B', 'C']);
  });
  it('SELE-A02-F17 F18 reports the diff and can veto', async () => {
    const el = await multi({ options: plain, value: ['A'] });
    const seen = events<WarSelectChangeDetail>(el, 'war-change');
    el.setValue(['B', 'C']);
    expect(seen[0]).toMatchObject({ added: ['B', 'C'], removed: ['A'] });
    el.addEventListener('war-before-change', (e) => e.preventDefault());
    el.setValue([]);
    expect(el.value).toEqual(['B', 'C']);
  });
  it('SELE-A02-F19 toggles a whole group', async () => {
    const el = await multi({
      options: [{ label: 'G', options: ['x', 'y'] }, 'z'],
      groupSelect: true,
    });
    await open(el);
    $(el, 'group-label').click();
    await settle(el);
    expect(el.value).toEqual(['x', 'y']);
    expect($(el, 'group-label').dataset.state).toBe('true');
  });
  it('SELE-A02-F20 has a programmatic API', async () => {
    const el = await multi({ options: plain });
    el.selectValues(['C', 'A']);
    el.deselectValues(['C']);
    expect(el.value).toEqual(['A']);
  });
  it('SELE-A02-F21 SELE-A03-F07 collapses extra tags', async () => {
    const el = await multi({ options: plain, value: plain, maxTags: 2 });
    expect(tags(el)).toEqual(['A', 'B']);
    expect($(el, 'more').textContent.trim()).toBe('+2');
    $(el, 'more').click();
    await settle(el);
    expect(tags(el)).toHaveLength(4);
  });
  it('SELE-A02-F24 validates a minimum of values', async () => {
    const el = await multi({ options: plain, minSelected: 2 });
    el.value = ['A'];
    expect(el.checkValidity()).toBe(false);
    el.value = ['A', 'B'];
    expect(el.checkValidity()).toBe(true);
  });
  it('SELE-A03-F03 removes with the keyboard', async () => {
    const el = await multi({ options: plain, value: ['A', 'B', 'C'] });
    await press(el, 'Backspace');
    expect(el.value).toEqual(['A', 'B']);
    await press(el, 'ArrowLeft');
    const chip = el.shadowRoot!.activeElement as HTMLElement;
    expect(chip.getAttribute('aria-label')).toBe('Remove B');
    chip.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete' }));
    expect(el.value).toEqual(['A']);
  });
  it('SELE-A03-F05 clears everything', async () => {
    const el = await multi({ clearable: true, value: ['apple'] });
    $(el, 'clear').click();
    expect(el.value).toEqual([]);
  });
  it('SELE-A03-F06 wraps the chips', async () => {
    const el = await multi({ value: ['apple'] });
    expect(el.hasAttribute('multiple')).toBe(true);
    expect($(el, 'tags').getAttribute('role')).toBe('list');
  });
  it('SELE-A03-F10 F11 summarises, also above a threshold', async () => {
    const el = await multi({
      options: plain,
      value: ['A'],
      summaryThreshold: 1,
    });
    expect(tags(el)).toEqual(['A']);
    el.setValue(['A', 'B']);
    await settle(el);
    expect(tags(el)).toEqual([]);
    expect($(el, 'value').textContent.trim()).toBe('2 selected');
  });
  it('SELE-A03-F12 F13 F15 formats and templates tags', async () => {
    const el = await multi({
      options: plain,
      value: ['A'],
      tagLabel: (_: unknown, label: string) => `Tag ${label}`,
    });
    expect(tags(el)).toEqual(['Tag A']);
    expect($(el, 'tag').title).toBe('Tag A');
    el.renderTag = (_, label) => `<${label}>`;
    await settle(el);
    expect(tags(el)).toEqual(['<Tag A>']);
  });
  it('SELE-A03-F14 F21 hides remove when locked or read-only', async () => {
    const el = await multi({
      options: [{ label: 'A', value: 'a', locked: true }, 'b'],
      value: ['a', 'b'],
    });
    expect(all(el, 'tag-remove')).toHaveLength(1);
    el.readonly = true;
    await settle(el);
    expect(all(el, 'tag-remove')).toHaveLength(0);
  });
  it('SELE-A03-F16 lets removal be cancelled', async () => {
    const el = await multi({ value: ['apple'] });
    el.addEventListener('war-before-remove', (e) => e.preventDefault());
    $(el, 'tag-remove').click();
    expect(el.value).toEqual(['apple']);
    await open(el);
    expect(labels(el)).toHaveLength(4);
  });
});
