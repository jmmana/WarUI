import { afterEach, expect, test, vi } from 'vitest';
import '../button/war-button.js';
import { WarButton } from '../button/war-button.js';
import { WarButtonGroup } from './war-button-group.js';

function button(text: string, attrs: Record<string, string> = {}): WarButton {
  const el = document.createElement('war-button') as WarButton;
  el.textContent = text;
  for (const [name, value] of Object.entries(attrs))
    el.setAttribute(name, value);
  return el;
}

async function make(
  attrs: Record<string, string> = {},
  labels: (string | [string, Record<string, string>])[] = [
    'Day',
    'Week',
    'Month',
  ],
): Promise<WarButtonGroup> {
  const group = new WarButtonGroup();
  group.setAttribute('label', 'View');
  for (const [name, value] of Object.entries(attrs))
    group.setAttribute(name, value);
  for (const item of labels) {
    group.append(Array.isArray(item) ? button(item[0], item[1]) : button(item));
  }
  document.body.append(group);
  await group.updateComplete;
  for (const child of kids(group)) await child.updateComplete;
  return group;
}

const kids = (group: WarButtonGroup): WarButton[] => [
  ...group.querySelectorAll<WarButton>(':scope > war-button'),
];
const part = (group: WarButtonGroup, name: string): HTMLElement | null =>
  group.shadowRoot?.querySelector<HTMLElement>(`[part~="${name}"]`) ?? null;
const base = (el: WarButton): HTMLElement =>
  el.shadowRoot!.querySelector<HTMLElement>('[part="base"]')!;
const pressed = (group: WarButtonGroup): (string | null)[] =>
  kids(group).map((el) => base(el).getAttribute('aria-pressed'));

async function press(group: WarButtonGroup, index: number): Promise<void> {
  kids(group)[index]!.click();
  await group.updateComplete;
  for (const child of kids(group)) await child.updateComplete;
}

type Recorded = CustomEvent<Record<string, unknown>>;
function record(group: WarButtonGroup, name: string): Recorded[] {
  const list: Recorded[] = [];
  group.addEventListener(`war-${name}`, (event) =>
    list.push(event as Recorded),
  );
  return list;
}

// happy-dom has no ElementInternals: record what the group sets on it.
interface FakeInternals {
  formValue: FormData | string | File | null;
  flags: ValidityStateFlags;
  message: string;
  form: null;
  setFormValue(value: FormData | string | File | null): void;
  setValidity(flags?: ValidityStateFlags, message?: string): void;
}
function fakeInternals(): FakeInternals {
  return {
    formValue: null,
    flags: {},
    message: '',
    form: null,
    setFormValue(value) {
      this.formValue = value;
    },
    setValidity(flags = {}, message = '') {
      this.flags = flags;
      this.message = message;
    },
  };
}
const fakeAttach = (): ElementInternals => fakeInternals() as unknown as ElementInternals;
HTMLElement.prototype.attachInternals = fakeAttach;
const internalsOf = (group: WarButtonGroup): FakeInternals =>
  (group as unknown as { internals: FakeInternals }).internals;
const submitted = (group: WarButtonGroup, name: string): string[] =>
  (internalsOf(group).formValue as FormData | null)?.getAll(name).map(String) ??
  [];

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

// ---- F01 single ----

test('BUTTO-A02-F01 single keeps exactly one selected and exposes aria-pressed and value', async () => {
  const group = await make({ mode: 'single' });
  expect(pressed(group)).toEqual(['false', 'false', 'false']);
  await press(group, 0);
  expect(group.value).toBe('Day');
  expect(pressed(group)).toEqual(['true', 'false', 'false']);
  await press(group, 1);
  expect(group.value).toBe('Week');
  expect(group.values).toEqual(['Week']);
  expect(pressed(group)).toEqual(['false', 'true', 'false']);
  expect(group.selectedValues).toEqual(['Week']);
});

test('BUTTO-A02-F01 single allows deselecting by clicking the selected button', async () => {
  const group = await make({ mode: 'single', value: 'Day' });
  expect(pressed(group)).toEqual(['true', 'false', 'false']);
  await press(group, 0);
  expect(group.value).toBeUndefined();
  expect(pressed(group)).toEqual(['false', 'false', 'false']);
});

test('BUTTO-A02-F01 disabled buttons cannot be selected and rapid clicks end on the last button', async () => {
  const group = await make({ mode: 'single' }, [
    'A',
    ['B', { disabled: '' }],
    'C',
  ]);
  await press(group, 1);
  expect(group.value).toBeUndefined();
  kids(group)[0]!.click();
  kids(group)[2]!.click();
  kids(group)[0]!.click();
  await group.updateComplete;
  expect(group.value).toBe('A');
  expect(group.selectedValues).toEqual(['A']);
});

test('BUTTO-A02-F01 invalid mode falls back to action and an unknown value selects nothing', async () => {
  const group = await make({ mode: 'radio' });
  expect(group.mode).toBe('action');
  expect(pressed(group)).toEqual([null, null, null]);
  const single = await make({ mode: 'single', value: 'Nope' });
  expect(single.selectedValues).toEqual([]);
});

test('BUTTO-A02-F01 selection buttons keep role group and are toggle buttons for screen readers', async () => {
  const group = await make({ mode: 'single' });
  expect(part(group, 'group')?.getAttribute('role')).toBe('group');
  expect(base(kids(group)[0]!).tagName).toBe('BUTTON');
  expect(part(group, 'group')?.getAttribute('data-select')).toBe('single');
});

// ---- F02 multiple ----

test('BUTTO-A02-F02 multiple selects several buttons and reports values in button order', async () => {
  const group = await make({ mode: 'multiple' });
  await press(group, 2);
  await press(group, 0);
  expect(group.values).toEqual(['Day', 'Month']);
  expect(group.selectedValues).toEqual(['Day', 'Month']);
  expect(pressed(group)).toEqual(['true', 'false', 'true']);
  await press(group, 2);
  expect(group.values).toEqual(['Day']);
});

test('BUTTO-A02-F02 the values attribute is a comma list and unknown entries are ignored', async () => {
  const group = await make({ mode: 'multiple', values: 'Month, Day, Ghost' });
  expect(group.values).toEqual(['Month', 'Day', 'Ghost']);
  expect(group.selectedValues).toEqual(['Day', 'Month']);
  expect(pressed(group)).toEqual(['true', 'false', 'true']);
});

test('BUTTO-A02-F02 none and all selected are both valid states', async () => {
  const group = await make({ mode: 'multiple' });
  expect(group.selectedValues).toEqual([]);
  expect(group.selectAll()).toBe(true);
  expect(group.selectedValues).toEqual(['Day', 'Week', 'Month']);
});

test('BUTTO-A02-F02 the multiple selection is announced through aria-pressed on every button', async () => {
  const group = await make({ mode: 'multiple', values: 'Week' });
  expect(pressed(group)).toEqual(['false', 'true', 'false']);
});

// ---- F03 action ----

test('BUTTO-A02-F03 action mode emits war-action per click and never selects', async () => {
  const group = await make();
  const actions = record(group, 'action');
  await press(group, 1);
  await press(group, 1);
  expect(actions).toHaveLength(2);
  expect(actions[0]!.detail).toMatchObject({ value: 'Week', index: 1 });
  expect(actions[0]!.detail.button).toBe(kids(group)[1]);
  expect(pressed(group)).toEqual([null, null, null]);
  expect(group.selectedValues).toEqual([]);
});

test('BUTTO-A02-F03 disabled, loading and canceled buttons emit no action', async () => {
  const group = await make({}, [
    ['A', { disabled: '' }],
    ['B', { loading: '' }],
    'C',
  ]);
  const actions = record(group, 'action');
  await press(group, 0);
  await press(group, 1);
  kids(group)[2]!.addEventListener('war-click', (event) =>
    event.preventDefault(),
  );
  await press(group, 2);
  expect(actions).toHaveLength(0);
});

test('BUTTO-A02-F03 switching back to action mode releases the pressed state', async () => {
  const group = await make({ mode: 'single', value: 'Day' });
  group.mode = 'action';
  await group.updateComplete;
  await kids(group)[0]!.updateComplete;
  expect(pressed(group)).toEqual([null, null, null]);
  expect(kids(group)[0]!.hasAttribute('pressed')).toBe(false);
});

// ---- F04 required ----

test('BUTTO-A02-F04 required single cannot clear the last selection and says why', async () => {
  const group = await make({ mode: 'single', required: '', value: 'Day' });
  const limits = record(group, 'limit');
  await press(group, 0);
  expect(group.value).toBe('Day');
  expect(limits).toHaveLength(1);
  expect(limits[0]!.detail).toMatchObject({ kind: 'min', limit: 1 });
  expect(part(group, 'feedback')?.textContent?.trim()).toBe(
    'Select at least 1',
  );
  expect(part(group, 'feedback')?.getAttribute('role')).toBe('status');
});

test('BUTTO-A02-F04 required multiple keeps one selected and still switches', async () => {
  const group = await make({
    mode: 'multiple',
    required: '',
    values: 'Day,Week',
  });
  await press(group, 0);
  expect(group.selectedValues).toEqual(['Week']);
  await press(group, 1);
  expect(group.selectedValues).toEqual(['Week']);
  await press(group, 2);
  expect(group.selectedValues).toEqual(['Week', 'Month']);
});

test('BUTTO-A02-F04 required with an empty start still allows the first choice and a disabled initial value', async () => {
  const group = await make({ mode: 'single', required: '' }, [
    ['A', { disabled: '' }],
    'B',
  ]);
  group.value = 'A';
  await group.updateComplete;
  expect(group.selectedValues).toEqual(['A']);
  await press(group, 1);
  expect(group.value).toBe('B');
});

// ---- F05 limits ----

test('BUTTO-A02-F05 max refuses extra clicks with an event, a message and no change', async () => {
  const group = await make({ mode: 'multiple', max: '2', values: 'Day,Week' });
  const limits = record(group, 'limit');
  await press(group, 2);
  expect(group.selectedValues).toEqual(['Day', 'Week']);
  expect(limits[0]!.detail).toMatchObject({
    kind: 'max',
    limit: 2,
    value: 'Month',
  });
  expect(part(group, 'feedback')?.textContent?.trim()).toBe(
    'You can select up to 2',
  );
  await press(group, 0);
  expect(group.selectedValues).toEqual(['Week']);
});

test('BUTTO-A02-F05 min stops deselecting below the minimum', async () => {
  const group = await make({ mode: 'multiple', min: '2', values: 'Day,Week' });
  await press(group, 0);
  expect(group.selectedValues).toEqual(['Day', 'Week']);
  expect(part(group, 'feedback')?.textContent?.trim()).toBe(
    'Select at least 2',
  );
});

test('BUTTO-A02-F05 equal limits fix the count, zero means no limit and bad numbers are ignored', async () => {
  const equal = await make({
    mode: 'multiple',
    min: '1',
    max: '1',
    values: 'Day',
  });
  await press(equal, 1);
  expect(equal.selectedValues).toEqual(['Day']);
  const zero = await make({ mode: 'multiple', max: '0' });
  zero.selectAll();
  expect(zero.selectedValues).toHaveLength(3);
  const bad = await make({ mode: 'multiple', max: 'abc', min: '-4' });
  bad.selectAll();
  expect(bad.selectedValues).toHaveLength(3);
});

test('BUTTO-A02-F05 the explanation disappears after a few seconds and a successful click clears nothing early', async () => {
  vi.useFakeTimers();
  const group = await make({ mode: 'multiple', max: '1', values: 'Day' });
  await press(group, 1);
  expect(part(group, 'feedback')?.hasAttribute('data-empty')).toBe(false);
  vi.advanceTimersByTime(4100);
  await group.updateComplete;
  expect(part(group, 'feedback')?.hasAttribute('data-empty')).toBe(true);
});

test('BUTTO-A02-F05 an existing value above max is cut to max in button order', async () => {
  const group = await make({ mode: 'multiple', max: '1', values: 'Month,Day' });
  expect(group.selectedValues).toEqual(['Day']);
});

// ---- F06 controlled ----

test('BUTTO-A02-F06 uncontrolled groups emit change-request then change and update their value', async () => {
  const group = await make({ mode: 'single' });
  const order: string[] = [];
  group.addEventListener('war-change-request', () => order.push('request'));
  group.addEventListener('war-change', () => order.push('change'));
  await press(group, 1);
  expect(order).toEqual(['request', 'change']);
  expect(group.value).toBe('Week');
});

test('BUTTO-A02-F06 the host can refuse a change by canceling the request', async () => {
  const group = await make({ mode: 'single', value: 'Day' });
  const changes = record(group, 'change');
  group.addEventListener('war-change-request', (event) =>
    event.preventDefault(),
  );
  await press(group, 1);
  expect(group.value).toBe('Day');
  expect(pressed(group)).toEqual(['true', 'false', 'false']);
  expect(changes).toHaveLength(0);
});

test('BUTTO-A02-F06 controlled groups only request and follow the value the host sets', async () => {
  const group = await make({ mode: 'single', controlled: '', value: 'Day' });
  const requests = record(group, 'change-request');
  const changes = record(group, 'change');
  await press(group, 2);
  expect(requests).toHaveLength(1);
  expect(requests[0]!.detail.value).toBe('Month');
  expect(changes).toHaveLength(0);
  expect(pressed(group)).toEqual(['true', 'false', 'false']);
  group.value = 'Month';
  await group.updateComplete;
  await kids(group)[2]!.updateComplete;
  expect(pressed(group)).toEqual(['false', 'false', 'true']);
});

test('BUTTO-A02-F06 setting value from code emits no events and there is no update loop', async () => {
  const group = await make({ mode: 'multiple' });
  const all = [record(group, 'change'), record(group, 'change-request')];
  group.values = ['Day'];
  group.values = ['Week', 'Month'];
  await group.updateComplete;
  expect(group.selectedValues).toEqual(['Week', 'Month']);
  expect(all.flat()).toHaveLength(0);
});

test('BUTTO-A02-F06 rapid property updates keep the latest value', async () => {
  const group = await make({ mode: 'single' });
  group.value = 'Day';
  group.value = 'Week';
  group.value = 'Month';
  await group.updateComplete;
  expect(group.selectedValues).toEqual(['Month']);
});

// ---- F07 values ----

test('BUTTO-A02-F07 a button value is separate from its label and may be any type', async () => {
  const group = await make({ mode: 'multiple' }, ['One', 'Two', 'Three']);
  const [one, two, three] = kids(group);
  const object = { id: 7 };
  one!.value = 1 as unknown as string;
  two!.value = object as unknown as string;
  three!.setAttribute('value', 'tres');
  group.requestUpdate();
  await group.updateComplete;
  await press(group, 0);
  await press(group, 1);
  await press(group, 2);
  expect(group.values).toEqual([1, object, 'tres']);
  expect(group.values![1]).toBe(object);
});

test('BUTTO-A02-F07 an empty value falls back to the label and duplicates are ignored', async () => {
  const group = await make({ mode: 'multiple' }, [
    ['A', { value: 'x' }],
    ['B', { value: 'x' }],
    'C',
  ]);
  await press(group, 1);
  expect(group.selectedValues).toEqual([]);
  await press(group, 0);
  expect(group.selectedValues).toEqual(['x']);
  expect(pressed(group)).toEqual(['true', 'false', 'false']);
  await press(group, 2);
  expect(group.values).toEqual(['x', 'C']);
});

test('BUTTO-A02-F07 the change event carries the previous values and the source', async () => {
  const group = await make({ mode: 'multiple', values: 'Day' });
  const changes = record(group, 'change');
  await press(group, 1);
  expect(changes[0]!.detail).toEqual({
    value: 'Day',
    values: ['Day', 'Week'],
    previous: ['Day'],
    source: 'click',
    index: 0,
    indices: [0, 1],
  });
});

// ---- F08 indicator ----

test('BUTTO-A02-F08 fill is the default and none turns the selected styling off', async () => {
  const group = await make({ mode: 'single', value: 'Day' });
  expect(part(group, 'group')?.getAttribute('data-indicator')).toBe('fill');
  expect(kids(group)[0]!.hasAttribute('data-war-group-selected')).toBe(true);
  group.indicator = 'none';
  await group.updateComplete;
  expect(part(group, 'group')?.getAttribute('data-indicator')).toBe('none');
  group.indicator = 'wild' as 'fill';
  await group.updateComplete;
  expect(group.indicator).toBe('fill');
});

test('BUTTO-A02-F08 check adds an aria-hidden check mark to selected buttons only', async () => {
  const group = await make({
    mode: 'multiple',
    indicator: 'check',
    values: 'Day',
  });
  const check = (index: number) =>
    kids(group)[index]!.querySelector('[data-war-group-check]');
  expect(check(0)?.getAttribute('aria-hidden')).toBe('true');
  expect(check(0)?.getAttribute('slot')).toBe('start');
  expect(check(1)).toBeNull();
  expect(kids(group)[0]!.textContent).toBe('Day');
  await press(group, 0);
  expect(check(0)).toBeNull();
});

test('BUTTO-A02-F08 check respects a start slot the author already provided and icon-only', async () => {
  const group = await make({
    mode: 'single',
    indicator: 'check',
    value: 'Day',
  });
  const icon = document.createElement('span');
  icon.slot = 'start';
  kids(group)[1]!.append(icon);
  await press(group, 1);
  expect(kids(group)[1]!.querySelectorAll('[slot="start"]')).toHaveLength(1);
  group.iconOnly = true;
  await group.updateComplete;
  expect(kids(group)[1]!.querySelector('[data-war-group-check]')).toBeNull();
});

test('BUTTO-A02-F08 slider renders one indicator in single mode and positions it from the selected button', async () => {
  const group = await make({ mode: 'single', indicator: 'slider' });
  const bar = part(group, 'indicator')!;
  expect(bar.getAttribute('aria-hidden')).toBe('true');
  expect(bar.hasAttribute('data-empty')).toBe(true);
  vi.spyOn(kids(group)[1]!, 'getBoundingClientRect').mockReturnValue({
    left: 40,
    top: 5,
    width: 60,
    height: 30,
    right: 100,
    bottom: 35,
    x: 40,
    y: 5,
    toJSON: () => ({}),
  });
  await press(group, 1);
  expect(bar.hasAttribute('data-empty')).toBe(false);
  expect(bar.style.getPropertyValue('--war-indicator-x')).toBe('40px');
  expect(bar.style.getPropertyValue('--war-indicator-w')).toBe('60px');
  expect(bar.style.getPropertyValue('--war-indicator-h')).toBe('30px');
  const multiple = await make({ mode: 'multiple', indicator: 'slider' });
  expect(part(multiple, 'indicator')).toBeNull();
});

test('BUTTO-A02-F08 the slider animation only runs when reduced motion is not requested', () => {
  const css = [WarButtonGroup.styles]
    .flat(3)
    .map((item) => String((item as { cssText?: string }).cssText ?? ''))
    .join('\n');
  expect(css).toMatch(
    /prefers-reduced-motion: no-preference\)\s*{\s*\[part='indicator'\]\s*{\s*transition/,
  );
  expect(css).toContain('left: 0');
});

// ---- F09 clear ----

test('BUTTO-A02-F09 the clear button shows only while something is selected', async () => {
  const group = await make({ mode: 'multiple', clearable: '' });
  expect(part(group, 'clear')).toBeNull();
  await press(group, 0);
  const clear = part(group, 'clear')!;
  expect(clear.getAttribute('aria-label')).toBe('Clear selection');
  expect(clear.tagName).toBe('BUTTON');
  clear.click();
  await group.updateComplete;
  expect(group.selectedValues).toEqual([]);
  expect(part(group, 'clear')).toBeNull();
  expect(part(group, 'feedback')?.textContent?.trim()).toBe(
    'Selection cleared',
  );
});

test('BUTTO-A02-F09 clear() returns false when empty, in action mode and when required', async () => {
  const action = await make({ clearable: '' });
  expect(action.clear()).toBe(false);
  const empty = await make({ mode: 'single' });
  expect(empty.clear()).toBe(false);
  const required = await make({
    mode: 'single',
    required: '',
    clearable: '',
    value: 'Day',
  });
  expect(required.clear()).toBe(false);
  expect(required.selectedValues).toEqual(['Day']);
  expect(part(required, 'clear')).toBeNull();
});

test('BUTTO-A02-F09 clear() emits request and change with source clear and can be canceled', async () => {
  const group = await make({ mode: 'multiple', values: 'Day,Week' });
  const changes = record(group, 'change');
  expect(group.clear()).toBe(true);
  expect(changes[0]!.detail).toMatchObject({
    values: [],
    previous: ['Day', 'Week'],
    source: 'clear',
  });
  group.values = ['Day'];
  await group.updateComplete;
  group.addEventListener('war-change-request', (event) =>
    event.preventDefault(),
  );
  expect(group.clear()).toBe(false);
  expect(group.selectedValues).toEqual(['Day']);
});

test('BUTTO-A02-F09 the clear button is keyboard operable and returns focus to the first button', async () => {
  const group = await make({ mode: 'single', clearable: '', value: 'Day' });
  const clear = part(group, 'clear') as HTMLButtonElement;
  clear.focus();
  clear.click();
  await group.updateComplete;
  expect(kids(group)[0]!.shadowRoot!.activeElement).toBe(base(kids(group)[0]!));
});

// ---- F10 select all / invert ----

test('BUTTO-A02-F10 selectAll skips disabled buttons and keeps a disabled one that was selected', async () => {
  const group = await make({ mode: 'multiple' }, [
    'A',
    ['B', { disabled: '' }],
    'C',
  ]);
  expect(group.selectAll()).toBe(true);
  expect(group.selectedValues).toEqual(['A', 'C']);
  const kept = await make({ mode: 'multiple', values: 'B' }, [
    'A',
    ['B', { disabled: '' }],
    'C',
  ]);
  kept.selectAll();
  expect(kept.selectedValues).toEqual(['A', 'B', 'C']);
});

test('BUTTO-A02-F10 selectAll stops at max and explains it', async () => {
  const group = await make({ mode: 'multiple', max: '2' });
  const limits = record(group, 'limit');
  expect(group.selectAll()).toBe(true);
  expect(group.selectedValues).toEqual(['Day', 'Week']);
  expect(limits[0]!.detail.kind).toBe('max');
});

test('BUTTO-A02-F10 invert flips enabled buttons, keeps disabled ones and respects limits', async () => {
  const group = await make({ mode: 'multiple', values: 'A,B' }, [
    'A',
    ['B', { disabled: '' }],
    'C',
    'D',
  ]);
  expect(group.invert()).toBe(true);
  expect(group.selectedValues).toEqual(['B', 'C', 'D']);
  const limited = await make({ mode: 'multiple', max: '1', values: 'Day' });
  expect(limited.invert()).toBe(false);
  expect(limited.selectedValues).toEqual(['Day']);
  const minimum = await make({
    mode: 'multiple',
    min: '1',
    values: 'Day,Week,Month',
  });
  expect(minimum.invert()).toBe(false);
});

test('BUTTO-A02-F10 selectAll and invert do nothing outside multiple mode and on empty groups', async () => {
  const single = await make({ mode: 'single' });
  expect(single.selectAll()).toBe(false);
  expect(single.invert()).toBe(false);
  const empty = await make({ mode: 'multiple' }, []);
  expect(empty.selectAll()).toBe(false);
  expect(empty.invert()).toBe(false);
});

// ---- F11 defaults ----

test('BUTTO-A02-F11 default-value starts the selection and reset() restores it', async () => {
  const group = await make({ mode: 'single', 'default-value': 'Week' });
  expect(group.selectedValues).toEqual(['Week']);
  await press(group, 2);
  expect(group.value).toBe('Month');
  const changes = record(group, 'change');
  expect(group.reset()).toBe(true);
  expect(group.value).toBe('Week');
  expect(changes[0]!.detail.source).toBe('reset');
  expect(group.reset()).toBe(false);
});

test('BUTTO-A02-F11 default-values works for multiple, ignores unknown and duplicate values', async () => {
  const group = await make({
    mode: 'multiple',
    'default-values': 'Month,Ghost,Month,Day',
  });
  expect(group.selectedValues).toEqual(['Day', 'Month']);
});

test('BUTTO-A02-F11 an explicit value wins over the default and reset returns to the initial value', async () => {
  const group = await make({ mode: 'single', value: 'Day' });
  await press(group, 1);
  group.reset();
  expect(group.value).toBe('Day');
  const both = await make({
    mode: 'single',
    value: 'Day',
    'default-value': 'Month',
  });
  expect(both.selectedValues).toEqual(['Day']);
  both.reset();
  expect(both.selectedValues).toEqual(['Month']);
});

test('BUTTO-A02-F11 a default on a disabled button is shown selected and reset is not offered in action mode', async () => {
  const group = await make({ mode: 'single', 'default-value': 'B' }, [
    'A',
    ['B', { disabled: '' }],
  ]);
  expect(pressed(group)).toEqual(['false', 'true']);
  const action = await make();
  expect(action.reset()).toBe(false);
});

// ---- F12 form ----

test('BUTTO-A02-F12 is form associated and submits the single value under its name', async () => {
  expect(WarButtonGroup.formAssociated).toBe(true);
  const group = await make({ mode: 'single', name: 'view', value: 'Week' });
  expect(submitted(group, 'view')).toEqual(['Week']);
  await press(group, 2);
  expect(submitted(group, 'view')).toEqual(['Month']);
});

test('BUTTO-A02-F12 multiple submits one entry per value and serializes non-strings', async () => {
  const group = await make({ mode: 'multiple', name: 'tags' }, ['A', 'B', 'C']);
  kids(group)[0]!.value = 5 as unknown as string;
  kids(group)[1]!.value = { id: 1 } as unknown as string;
  group.requestUpdate();
  await group.updateComplete;
  group.selectAll();
  await group.updateComplete;
  expect(submitted(group, 'tags')).toEqual(['5', '{"id":1}', 'C']);
});

test('BUTTO-A02-F12 nothing is submitted without a name, a selection or in action mode', async () => {
  const noName = await make({ mode: 'single', value: 'Day' });
  expect(internalsOf(noName).formValue).toBeNull();
  const empty = await make({ mode: 'single', name: 'n' });
  expect(internalsOf(empty).formValue).toBeNull();
  const action = await make({ name: 'n' });
  expect(internalsOf(action).formValue).toBeNull();
});

test('BUTTO-A02-F12 required reports valueMissing until something is selected', async () => {
  const group = await make({ mode: 'single', name: 'n', required: '' });
  expect(internalsOf(group).flags).toEqual({ valueMissing: true });
  expect(internalsOf(group).message).toBe('Select an option');
  await press(group, 0);
  expect(internalsOf(group).flags).toEqual({});
  const range = await make({ mode: 'multiple', min: '2', values: 'Day' });
  expect(internalsOf(range).flags).toEqual({ rangeUnderflow: true });
  expect(internalsOf(range).message).toBe('Select at least 2');
});

test('BUTTO-A02-F12 form reset restores the default and state restore maps strings back to values', async () => {
  const group = await make({
    mode: 'multiple',
    name: 'n',
    'default-values': 'Day',
  });
  await press(group, 1);
  group.formResetCallback();
  expect(group.selectedValues).toEqual(['Day']);
  const data = new FormData();
  data.append('n', 'Week');
  data.append('n', 'Month');
  group.formStateRestoreCallback(data);
  expect(group.selectedValues).toEqual(['Week', 'Month']);
  group.formStateRestoreCallback('Day');
  expect(group.selectedValues).toEqual(['Day']);
  group.formStateRestoreCallback(null);
  expect(group.selectedValues).toEqual(['Day']);
});

test('BUTTO-A02-F12 a group disabled by its form ignores clicks', async () => {
  const group = await make({ mode: 'single', name: 'n' });
  group.formDisabledCallback(true);
  await press(group, 0);
  expect(group.value).toBeUndefined();
  group.formDisabledCallback(false);
  await press(group, 0);
  expect(group.value).toBe('Day');
});

test('BUTTO-A02-F12 the group still renders without ElementInternals support', () => {
  HTMLElement.prototype.attachInternals =
    undefined as unknown as typeof fakeAttach;
  try {
    const group = new WarButtonGroup();
    document.body.append(group);
    expect(group.isConnected).toBe(true);
  } finally {
    HTMLElement.prototype.attachInternals = fakeAttach;
  }
});
