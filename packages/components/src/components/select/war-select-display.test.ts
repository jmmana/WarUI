import { afterEach, describe, expect, it } from 'vitest';
import {
  $,
  active,
  create,
  events,
  labels,
  press,
  settle,
  type,
} from './select-test-kit.js';
import type { WarSelect } from './war-select.js';

afterEach(() => document.body.replaceChildren());

const open = async (props: Record<string, unknown> = {}) => {
  const el = await create(props);
  el.show();
  await settle(el);
  return el;
};
const one = (el: WarSelect, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector)!;
const groups = [
  { label: 'Fruit', options: ['Apple', 'Mango'] },
  { label: 'Veg', options: ['Leek'] },
];

describe('WarSelect templates and groups', () => {
  it('SELE-A09-F04 shows initials when there is no picture', async () => {
    const el = await open({
      optionAvatar: 'photo',
      options: [{ value: 1, label: 'Ada Lovelace' }],
    });
    expect($(el, 'avatar').textContent.trim()).toBe('AL');
  });
  it('SELE-A09-F09 hides a value template from readers', async () => {
    const el = await create({ value: 'apple', renderValue: () => '*' });
    expect($(el, 'value').getAttribute('aria-hidden')).toBe('true');
    expect($(el, 'trigger').textContent).toContain('Apple');
  });
  it('SELE-A09-F11 hands hidden options to the overflow template', async () => {
    const el = await create({
      multiple: true,
      maxTags: 1,
      value: ['apple', 'cherry'],
      renderOverflow: (n: number) => `${n} hidden`,
    });
    expect($(el, 'more').textContent.trim()).toBe('1 hidden');
    expect($(el, 'more').getAttribute('aria-label')).toBe('1 more selected');
  });
  it('SELE-A03-F08 opens a popover where hidden values can be removed', async () => {
    const el = await create({
      multiple: true,
      maxTags: 1,
      overflowPopover: true,
      value: ['apple', 'cherry', 'mango'],
    });
    $(el, 'more').click();
    await settle(el);
    const pop = $(el, 'overflow-popover');
    expect(pop.querySelectorAll('[part=tag]')).toHaveLength(2);
    pop.querySelector<HTMLElement>('[part=tag-remove]')!.click();
    await settle(el);
    expect($(el, 'more').textContent.trim()).toContain('1');
    $(el, 'overflow-popover').dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        composed: true,
      }),
    );
    await settle(el);
    expect(el.shadowRoot!.querySelector('[part=overflow-popover]')).toBeNull();
  });
  it('SELE-A09-F12 and F16 replaces placeholder and loading', async () => {
    const el = await create({ renderPlaceholder: () => 'Nothing yet' });
    expect($(el, 'placeholder').textContent).toContain('Nothing yet');
    el.loading = true;
    el.skeletonRows = 3;
    el.show();
    await settle(el);
    expect(el.shadowRoot!.querySelectorAll('.skeleton')).toHaveLength(3);
  });
  it('SELE-A09-F22 uses option text for the name and type-ahead', async () => {
    const el = await open({
      optionText: 'spoken',
      options: [
        { value: 1, label: '★', spoken: 'Alpha' },
        { value: 2, label: '●', spoken: 'Beta' },
      ],
    });
    await press(el, 'b');
    expect(active(el)).toBe('●');
    expect(one(el, '[data-active]').getAttribute('aria-label')).toBe('Beta');
  });
  it('SELE-A09-F23 runs option actions without selecting', async () => {
    const el = await open({
      optionActions: [{ id: 'edit', label: 'Edit', icon: 'e', shortcut: 'e' }],
    });
    const seen = events(el, 'war-option-action');
    $(el, 'option-action').click();
    expect(seen).toHaveLength(1);
    expect(el.value).toBe(null);
  });
  it('SELE-A07-F08 and F09 collapses groups', async () => {
    const el = await open({ options: groups, collapsibleGroups: true });
    const seen = events(el, 'war-group-toggle');
    one(el, '[part=group-label]').click();
    await settle(el);
    expect(labels(el)).toEqual(['Leek']);
    expect(seen).toHaveLength(1);
    await press(el, 'Home');
    expect(active(el)).toBe('Leek');
    el.collapsedGroups = [];
    await settle(el);
    one(el, '[part=group-label]').click();
    await settle(el);
    expect(labels(el)).toHaveLength(3);
  });
  it('SELE-A07-F11 and F12 counts and can clear a half group', async () => {
    const el = await open({
      options: groups,
      multiple: true,
      groupSelect: true,
      groupCountMode: 'selected-total',
      indeterminateBehavior: 'clear',
      value: ['Apple'],
    });
    const head = one(el, '[part=group-label]');
    expect(head.getAttribute('aria-checked')).toBe('mixed');
    expect($(el, 'group-count').textContent).toBe('1/2');
    head.click();
    await settle(el);
    expect(el.value).toEqual([]);
  });
  it('SELE-A07-F14 jumps between groups', async () => {
    const el = await open({ options: groups, searchable: true });
    $(el, 'search').dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        ctrlKey: true,
        bubbles: true,
      }),
    );
    await settle(el);
    expect(active(el)).toBe('Leek');
    await type(el, 'a');
    expect(labels(el).length).toBeGreaterThan(0);
  });
  it('SELE-A03-F20 marks chips with a tone', async () => {
    const el = await create({
      multiple: true,
      tagTone: 'tone',
      options: [{ value: 1, label: 'x', tone: 'danger' }],
      value: [1],
    });
    expect(one(el, '.tone').dataset.tone).toBe('danger');
  });
});
