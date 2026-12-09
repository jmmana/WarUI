import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  $,
  active,
  create,
  events,
  labels,
  message,
  press,
  settle,
  type,
} from './select-test-kit.js';
import type { WarSelect } from './war-select.js';

afterEach(() => document.body.replaceChildren());

const options = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B', disabled: true, disabledReason: 'Sold out' },
  { value: 'c', label: 'C' },
];
const opened = async (props: Record<string, unknown> = {}) => {
  const el = await create({ options, ...props });
  el.show();
  await settle(el);
  return el;
};
const nodes = (el: WarSelect) => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>('[role=option]'),
];
const click = async (el: WarSelect, index: number) => {
  nodes(el)[index]!.click();
  await settle(el);
};
const multi = (props: Record<string, unknown>) =>
  opened({ multiple: true, ...props });

describe('availability', () => {
  it('SELE-A21-F01 refuses a disabled option', async () => {
    const el = await opened();
    const rejected = events(el, 'war-selection-rejected');
    await click(el, 1);
    expect(el.open).toBe(true);
    expect(el.getValue()).toBe(null);
    expect(rejected).toEqual([{ value: 'b', reason: 'Sold out' }]);
  });
  it('SELE-A21-F02 can focus disabled options', async () => {
    const el = await opened();
    await press(el, 'ArrowDown');
    expect(active(el)).toBe('C');
    el.disabledFocusMode = 'focusable';
    await press(el, 'ArrowUp', 'Enter');
    expect(active(el)).toBe('B');
    expect(el.getValue()).toBe(null);
  });
  it('SELE-A21-F03 hides flagged options, with a policy for the selection', async () => {
    const list = [{ value: 'fax', label: 'Fax', hidden: true }, 'Mail'];
    const el = await opened({ options: list, value: 'fax' });
    expect(labels(el)).toEqual(['Mail']);
    expect($(el, 'value').textContent.trim()).toBe('Fax');
    el.hiddenSelectedDisplay = 'list';
    await settle(el);
    expect(labels(el)).toHaveLength(2);
    el.hiddenSelectedDisplay = 'clear';
    await settle(el);
    expect(el.getValue()).toBe(null);
  });
  it('SELE-A21-F04 locks chosen disabled options', async () => {
    const el = await create({
      options,
      multiple: true,
      value: ['a', 'b'],
      lockDisabledSelected: true,
    });
    expect(el.shadowRoot!.querySelectorAll('[part=tag-remove]')).toHaveLength(
      1,
    );
    el.deselectAll();
    expect(el.getValue()).toEqual(['b']);
  });
  it('SELE-A21-F05 explains why an option is disabled', async () => {
    const el = await opened();
    expect(nodes(el)[1]!.title).toBe('Sold out');
    expect(nodes(el)[0]!.hasAttribute('title')).toBe(false);
  });
  it('SELE-A21-F06 shows the reason inline, both or not at all', async () => {
    const el = await opened({ disabledReasonDisplay: 'inline' });
    expect($(el, 'reason').textContent).toBe('Sold out');
    expect(nodes(el)[1]!.title).toBe('');
    el.disabledReasonDisplay = 'both';
    await settle(el);
    expect(nodes(el)[1]!.title).toBe('Sold out');
    el.disabledReasonDisplay = 'none';
    await settle(el);
    expect($(el, 'reason')).toBeNull();
  });
  it('SELE-A21-F07 disables by predicate and refreshes', async () => {
    const stock = { a: 1 } as Record<string, number>;
    const el = await opened({
      isOptionDisabled: (o: { value: string }) =>
        stock[o.value] === 0 ? { disabled: true, reason: 'Stock 0' } : false,
    });
    stock.a = 0;
    el.refreshOptionStates();
    await settle(el);
    expect(nodes(el)[0]!.title).toBe('Stock 0');
  });
  it('SELE-A21-F08 hides by predicate with form values', async () => {
    const el = await opened({
      formValues: { role: 'customer' },
      isOptionHidden: (
        o: { value: string },
        c: { formValues: { role: string } },
      ) => o.value === 'c' && c.formValues.role !== 'staff',
    });
    expect(labels(el)).toEqual(['A', 'B']);
    el.formValues = { role: 'staff' };
    await settle(el);
    expect(labels(el)).toHaveLength(3);
  });
  const grouped = [
    { label: 'G', options: ['x', 'y'] },
    { label: 'H', options: ['z'] },
  ];
  it('SELE-A21-F09 disables and hides whole groups', async () => {
    const el = await opened({
      options: grouped,
      groupStates: {
        G: { disabled: true, disabledReason: 'Closed' },
        H: { hidden: true },
      },
    });
    expect(labels(el)).toEqual(['x', 'y']);
    expect(nodes(el)[0]!.title).toBe('Closed');
  });
  it('SELE-A21-F10 handles emptied groups', async () => {
    const el = await opened({
      options: grouped,
      isOptionHidden: (o: string) => o === 'z',
    });
    expect(el.shadowRoot!.textContent).not.toContain('H');
    el.emptyGroupBehavior = 'placeholder';
    await settle(el);
    expect($(el, 'group-empty').textContent).toBe('No available options');
    el.emptyGroupBehavior = 'keep-header';
    await settle(el);
    expect($(el, 'group-empty')).toBeNull();
    expect(
      el.shadowRoot!.querySelector('[aria-label=H] [part=group-label]'),
    ).toBeTruthy();
  });
  it('SELE-A21-F11 disables by rules on the selection', async () => {
    const el = await multi({
      optionRules: [
        {
          when: (c: { selection: unknown[] }) => c.selection.includes('a'),
          disable: ['c'],
          reason: 'Not with A',
        },
      ],
    });
    await click(el, 0);
    expect(nodes(el)[2]!.title).toBe('Not with A');
    await click(el, 0);
    expect(nodes(el)[2]!.title).toBe('');
  });
  it('SELE-A21-F12 disables the rest at the limit', async () => {
    const el = await multi({ options: ['x', 'y'], maxSelected: 1 });
    await click(el, 0);
    expect(nodes(el)[1]!.getAttribute('aria-disabled')).toBe('true');
    expect(el.getOptionState('y').sources).toEqual(['limit']);
    expect(el.selectValues(['y']).overflow).toEqual(['y']);
  });
  it('SELE-A21-F13 handles incompatible pairs', async () => {
    const el = await multi({ options: ['x', 'y'], conflicts: [['x', 'y']] });
    await click(el, 0);
    expect(nodes(el)[1]!.title).toBe('Incompatible with x');
    el.conflictPolicy = 'replace';
    await settle(el);
    const replaced = events(el, 'war-selection-replaced');
    await click(el, 1);
    expect(el.getValue()).toEqual(['y']);
    expect(replaced).toHaveLength(1);
  });
  it('SELE-A21-F14 lets an exclusive option stand alone', async () => {
    const list = ['x', 'y', { value: 'none', label: 'None', exclusive: true }];
    const el = await multi({ options: list, value: ['x', 'y'] });
    await click(el, 2);
    expect(el.getValue()).toEqual(['none']);
    await click(el, 0);
    expect(el.getValue()).toEqual(['x']);
  });
  it('SELE-A21-F15 keeps one choice in an exclusive group', async () => {
    const el = await multi({
      options: grouped,
      groupStates: { G: { exclusive: true } },
      value: ['x', 'z'],
    });
    await click(el, 1);
    expect(el.getValue()).toEqual(['z', 'y']);
  });
  it('SELE-A21-F16 shows options while a rule holds', async () => {
    const el = await multi({
      optionRules: [
        {
          when: (c: { selection: unknown[] }) => c.selection.includes('a'),
          show: ['c'],
        },
      ],
    });
    expect(labels(el)).toHaveLength(2);
    await click(el, 0);
    expect(labels(el)).toHaveLength(3);
  });
  const levels = [
    { value: 1, label: 'L1' },
    { value: 2, label: 'L2', requires: 1 },
    { value: 3, label: 'L3', requires: 2 },
  ];
  it('SELE-A21-F17 selects or demands prerequisites', async () => {
    const el = await multi({ options: levels });
    await click(el, 2);
    expect([...(el.getValue() as number[])].sort()).toEqual([2, 3]);
    await click(el, 1);
    expect(el.getValue()).toEqual([]);
    el.requiresPolicy = 'block';
    await settle(el);
    expect(nodes(el)[1]!.title).toBe('Requires L1');
  });
  const states = (country: unknown) =>
    country === 'co' ? ['Antioquia'] : ['Ohio'];
  it('SELE-A21-F18 fills a dependent select', async () => {
    const el = await create({ optionsFrom: states });
    el.show();
    expect(el.open).toBe(false);
    const changes = events(el, 'war-dependency-change');
    el.parentValue = 'co';
    await settle(el);
    el.show();
    await settle(el);
    expect(labels(el)).toEqual(['Antioquia']);
    expect(changes).toEqual([{ parent: 'co', count: 1 }]);
  });
  it('SELE-A21-F19 clears, keeps or picks on a parent change', async () => {
    const el = await create({
      optionsFrom: states,
      parentValue: 'co',
      value: 'Antioquia',
    });
    el.parentValue = 'us';
    await settle(el);
    expect(el.getValue()).toBe(null);
    el.onParentChange = 'first';
    el.parentValue = 'co';
    await settle(el);
    expect(el.getValue()).toBe('Antioquia');
    el.onParentChange = 'keep';
    el.parentValue = 'us';
    await settle(el);
    expect(el.getValue()).toBe('Antioquia');
  });
  it('SELE-A21-F20 ignores stale async answers and retries', async () => {
    const answers: Record<string, (v: string[]) => void> = {};
    const el = await create({
      parentValue: 'one',
      optionsFrom: (p: string) => new Promise((r) => (answers[p] = r)),
    });
    el.parentValue = 'two';
    await settle(el);
    answers.two!(['new']);
    answers.one!(['old']);
    await settle(el);
    expect(el.getOptions()).toEqual(['new']);
    el.optionsFrom = () => Promise.reject(new Error('x'));
    await settle(el);
    el.show();
    await settle(el);
    expect(message(el)).toContain('Could not load');
    expect($(el, 'retry')).toBeTruthy();
  });
  it('SELE-A21-F21 reevaluates only watched fields', async () => {
    const el = await opened({
      watchFields: ['weight'],
      formValues: { weight: 1 },
      isOptionDisabled: (
        _: unknown,
        c: { formValues: { weight: number; other?: boolean } },
      ) => c.formValues.weight > 30 || Boolean(c.formValues.other),
    });
    el.formValues = { weight: 1, other: true };
    await settle(el);
    expect(nodes(el)[0]!.hasAttribute('data-disabled')).toBe(false);
    el.formValues = { weight: 40 };
    await settle(el);
    expect(nodes(el)[0]!.hasAttribute('data-disabled')).toBe(true);
  });
  it('SELE-A21-F22 removes or flags a stale selection', async () => {
    const el = await create({ options, value: 'a' });
    el.staleSelectionPolicy = 'flag';
    el.setOptionDisabled('a', true);
    await settle(el);
    expect(el.checkValidity()).toBe(false);
    el.staleSelectionPolicy = 'remove';
    await settle(el);
    expect(el.getValue()).toBe(null);
  });
  it('SELE-A21-F23 searches around disabled and hidden options', async () => {
    const el = await opened({
      searchable: true,
      isOptionHidden: (o: { value: string }) => o.value === 'c',
    });
    await type(el, 'c');
    expect(labels(el)).toEqual([]);
    await type(el, 'b');
    expect(labels(el)).toEqual(['B']);
    el.searchExcludesDisabled = true;
    await settle(el);
    expect(labels(el)).toEqual([]);
  });
  it('SELE-A21-F24 reveals unavailable options on demand', async () => {
    const el = await opened({
      showUnavailableToggle: true,
      options: ['x', { label: 'y', hidden: true, hiddenReason: 'Retired' }],
    });
    expect($(el, 'unavailable').textContent).toContain('1 unavailable');
    $(el, 'unavailable').querySelector('input')!.click();
    await settle(el);
    expect(nodes(el)[1]!.title).toBe('Retired');
  });
  it('SELE-A21-F25 asks a resolver once within the TTL', async () => {
    const resolveAvailability = vi.fn(() =>
      Promise.resolve(new Map([['a', 'Booked']])),
    );
    const el = await opened({ resolveAvailability });
    expect(nodes(el)[0]!.title).toBe('Booked');
    el.hide();
    el.show();
    expect(resolveAvailability).toHaveBeenCalledTimes(1);
  });
  it('SELE-A21-F26 sets option state from code', async () => {
    const el = await create({ options });
    const changes = events(el, 'war-option-state-change');
    el.setOptionDisabled('a', true, 'Outage');
    el.setOptionHidden('c', true);
    expect(el.getOptionState('a')).toMatchObject({
      disabled: true,
      reason: 'Outage',
      sources: ['api'],
    });
    expect(el.getUnavailableOptions()).toEqual(options);
    expect(changes).toHaveLength(2);
  });
  it('SELE-A21-F27 traces the active option', async () => {
    const el = await opened({ devInspector: true });
    expect($(el, 'inspector').textContent).toContain('A: {"disabled":false');
  });
});

it('stays silent when availability answers after the select left the page', async () => {
  let answer!: (value: Map<unknown, string>) => void;
  const el = await opened({
    resolveAvailability: () =>
      new Promise<Map<unknown, string>>((resolve) => (answer = resolve)),
  });
  const heard = vi.fn();
  el.addEventListener('war-availability-resolved', heard);
  el.remove();
  answer(new Map());
  await Promise.resolve();
  expect(heard).not.toHaveBeenCalled();
});
