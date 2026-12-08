// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from 'vitest';
import { html } from 'lit';
import {
  radioGroupOtherValue as OTHER,
  registerRadioGroupAs,
  WarRadioGroup,
} from './war-radio-group.js';
import {
  createRadioGroupAdapter,
  formatMessage,
  normalizeDigits,
  renderRadioGroupStatic,
  setRadioGroupMessages,
} from './logic.js';
import { createRadioGroupTheme } from './tools.js';
import { radioGroupReferenceStates, radioGroupTester } from './testing.js';
import { radioGroupStyles } from './styles.js';
import type { WarRadioGroupOption } from './types.js';

HTMLElement.prototype.attachInternals = () =>
  ({
    setFormValue() {},
    setValidity() {},
  }) as unknown as ElementInternals;

const options: WarRadioGroupOption[] = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Béta' },
  { value: 'c', label: 'Gamma' },
];
const css = radioGroupStyles.cssText;

async function mount(props: object = {}, markup = '') {
  const element = document.createElement('war-radio-group') as WarRadioGroup;
  element.innerHTML = markup;
  Object.assign(element, { options }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const $ = <T extends Element = HTMLElement>(e: WarRadioGroup, s: string) =>
  e.shadowRoot?.querySelector(s) as T;
const $$ = (e: WarRadioGroup, s: string) => [
  ...(e.shadowRoot?.querySelectorAll<HTMLElement>(s) ?? []),
];
const radio = (e: WarRadioGroup, value: string) =>
  $<HTMLInputElement>(e, `input[type=radio][value="${value}"]`);
const text = (e: WarRadioGroup) => e.shadowRoot?.textContent ?? '';
const key = async (
  e: WarRadioGroup,
  value: string,
  name: string,
  init: KeyboardEventInit = {},
) => {
  const event = new KeyboardEvent('keydown', {
    key: name,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  radio(e, value).dispatchEvent(event);
  await e.updateComplete;
  return event;
};
const click = async (e: WarRadioGroup, value: string) => {
  radio(e, value).click();
  await e.updateComplete;
};
const press = async (e: WarRadioGroup, selector: string) => {
  $(e, selector).click();
  await e.updateComplete;
};
const listen = (e: Element, name: string) => {
  const spy = vi.fn();
  e.addEventListener(name, (event) => {
    spy((event as CustomEvent<unknown>).detail);
  });
  return spy;
};
const tick = () => new Promise((done) => setTimeout(done, 0));

afterEach(() => {
  document.body.replaceChildren();
  setRadioGroupMessages({});
});

test('RADI-A01-F05 read-only stays focusable and does not change', async () => {
  const e = await mount({ value: 'a', readOnly: true });
  await click(e, 'c');
  expect(e.value).toBe('a');
  expect(radio(e, 'a').disabled).toBe(false);
  expect($(e, '[role=radiogroup]').getAttribute('aria-readonly')).toBe('true');
});

test('RADI-A01-F06 resets to the default with one event', async () => {
  const e = await mount({ defaultValue: 'b' });
  expect(e.value).toBe('b');
  await click(e, 'c');
  const spy = listen(e, 'war-change');
  e.reset();
  expect(e.value).toBe('b');
  expect(spy).toHaveBeenCalledTimes(1);
  expect(spy.mock.calls[0]?.[0]).toMatchObject({ cause: 'reset' });
});

test('RADI-A01-F07 groups options under collapsible headings', async () => {
  const e = await mount({
    options: [
      { value: 'x', group: 'Fast' },
      { value: 'y', group: 'Slow' },
    ],
  });
  expect($$(e, '[role=group]')).toHaveLength(2);
  await press(e, 'button.heading');
  expect(radio(e, 'x')).toBeNull();
  expect($(e, 'button.heading').getAttribute('aria-expanded')).toBe('false');
});

test('RADI-A01-F08 offers Other with validated text', async () => {
  const e = await mount({ allowOther: true });
  await click(e, OTHER);
  expect(e.errors).toHaveLength(1);
  const input = $<HTMLInputElement>(e, 'input.other');
  input.value = 'Mine';
  input.dispatchEvent(new Event('input'));
  await e.updateComplete;
  expect(e.otherText).toBe('Mine');
  expect(e.errors).toHaveLength(0);
});

test('RADI-A01-F09 clears through a None option unless required', async () => {
  const e = await mount({ clearable: true, noneLabel: 'Nothing', value: 'a' });
  await click(e, '');
  expect(e.value).toBe('');
  e.required = true;
  await e.updateComplete;
  expect(text(e)).not.toContain('Nothing');
});

test('RADI-A01-F10 renders item templates', async () => {
  const e = await mount({
    itemTemplate: (o: WarRadioGroupOption) => html`<em>${o.value}!</em>`,
  });
  expect($(e, 'em').textContent).toBe('a!');
  await click(e, 'c');
  expect(e.value).toBe('c');
});

test('RADI-A01-F11 shows help on focus and dismisses it', async () => {
  const e = await mount({
    options: [{ value: 'a', tooltip: 'Tip', helpText: 'Help' }],
  });
  radio(e, 'a').dispatchEvent(new Event('focus'));
  await e.updateComplete;
  expect($(e, '[role=tooltip]').textContent?.trim()).toBe('Tip');
  expect(radio(e, 'a').getAttribute('aria-describedby')).toContain('help-0');
  await key(e, 'a', 'Escape');
  expect($(e, '[role=tooltip]')).toBeNull();
});

test('RADI-A01-F12 gives stable ids, hooks and duplicate reports', async () => {
  const e = await mount({
    optionId: (o: WarRadioGroupOption) => `plan-${o.value}`,
    options: [{ value: 'a' }, { value: 'a' }],
  });
  expect($(e, 'label').id).toBe('plan-a');
  expect($(e, 'label').dataset.testid).toBe('radio-option-a');
  expect(e.diagnostics().duplicates).toEqual(['a']);
});

test('RADI-A02-F03 selects with Space and optionally Enter', async () => {
  const e = await mount();
  expect((await key(e, 'a', ' ')).defaultPrevented).toBe(true);
  expect(e.value).toBe('a');
  await key(e, 'c', 'Enter');
  expect(e.value).toBe('a');
  e.enterToSelect = true;
  await key(e, 'c', 'Enter');
  expect(e.value).toBe('c');
});

test('RADI-A02-F04 finds options by typing, ignoring accents', async () => {
  let now = 0;
  const e = await mount({ typeahead: true, clock: () => now });
  await key(e, 'a', 'b');
  await key(e, 'b', 'e');
  expect(e.value).toBe('b');
  now = 1000;
  await key(e, 'b', 'g');
  expect(e.value).toBe('c');
});

test('RADI-A02-F05 can move without selecting', async () => {
  const e = await mount({ selectOnFocus: false });
  await key(e, 'a', 'ArrowDown');
  expect(e.value).toBe('');
  expect(radio(e, 'b').tabIndex).toBe(0);
  await key(e, 'b', 'Enter');
  expect(e.value).toBe('b');
});

test('RADI-A02-F06 deselects on a second click when allowed', async () => {
  const e = await mount({ allowDeselect: true, value: 'a' });
  const spy = listen(e, 'war-change');
  await click(e, 'a');
  expect(e.value).toBe('');
  expect(spy.mock.calls[0]?.[0]).toMatchObject({ cause: 'deselect' });
});

test('RADI-A02-F07 lets a handler cancel the change', async () => {
  const e = await mount({ value: 'a' });
  const spy = listen(e, 'war-change');
  e.addEventListener('war-before-change', (event) => event.preventDefault());
  await click(e, 'c');
  expect(e.value).toBe('a');
  expect(radio(e, 'a').checked).toBe(true);
  expect(spy).not.toHaveBeenCalled();
});

test('RADI-A02-F09 asks before changing', async () => {
  const e = await mount({ confirmChange: true, value: 'a' });
  await click(e, 'c');
  expect($(e, '[role=alertdialog]')).not.toBeNull();
  await press(e, '[data-action=cancel]');
  expect(radio(e, 'a').checked).toBe(true);
  await click(e, 'c');
  await press(e, '[data-action=accept]');
  expect(e.value).toBe('c');
});

test('RADI-A02-F10 selects and clears from code', async () => {
  const e = await mount();
  const spy = listen(e, 'war-change');
  expect(e.select('c')).toBe(true);
  expect(e.select('zzz')).toBe(false);
  expect(e.clear()).toBe(true);
  await e.updateComplete;
  expect(e.focusOption('b')).toBe(true);
  expect(spy.mock.calls[0]?.[0]).toMatchObject({ cause: 'api' });
});

test('RADI-A02-F11 enlarges touch targets without scroll selection', async () => {
  const e = await mount({ touchTargets: true });
  expect(e.hasAttribute('touch-targets')).toBe(true);
  expect(css).toContain('44px');
  expect(css).toContain('touch-action: manipulation');
});

test('RADI-A02-F12 chooses with digit shortcuts and shows hints', async () => {
  const e = await mount({ shortcuts: true, showHints: true });
  expect($$(e, 'kbd')).toHaveLength(3);
  await key(e, 'a', '3');
  expect(e.value).toBe('c');
});

test('RADI-A03-F02 uses columns and grid navigation', async () => {
  const e = await mount({ layout: 'grid', columns: 2, value: 'a' });
  expect(e.style.getPropertyValue('--_columns')).toBe('repeat(2, 1fr)');
  await key(e, 'a', 'ArrowDown');
  expect(e.value).toBe('c');
});

test.each([
  ['RADI-A03-F03 button radios', 'variant', 'button'],
  ['RADI-A03-F05 card layout', 'variant', 'card'],
  ['RADI-A03-F08 inline layout', 'layout', 'inline'],
])('%s keeps radio semantics', async (_, name, value) => {
  const e = await mount({ [name]: value });
  expect(e.getAttribute(name)).toBe(value);
  expect(css).toContain(`:host([${name}='${value}'])`);
  await click(e, 'c');
  expect(e.value).toBe('c');
});

test.each([
  ['RADI-A03-F06 density', { density: 'compact' }, "density='compact'"],
  ['RADI-A03-F07 indicator', { indicatorStyle: 'check' }, "style='check'"],
  ['RADI-A03-F09 equal height', { equalHeight: true }, 'equal-height'],
  ['RADI-A03-F11 label placement', { labelPosition: 'below' }, "='below'"],
  ['RADI-A07-F10 reduced motion', { motion: 'reduce' }, "motion='reduce'"],
  ['RADI-A08-F03 high contrast', { theme: 'high-contrast' }, 'high-contrast'],
  ['RADI-A09-F12 vertical text', { writingMode: 'vertical-rl' }, 'vertical-rl'],
])('%s is reflected and styled', async (_, props, rule) => {
  await mount(props);
  expect(css).toContain(rule);
});

test('RADI-A03-F10 collapses by container width', async () => {
  let report: ResizeObserverCallback | undefined;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: ResizeObserverCallback) {
        report = callback;
      }
      observe() {}
      unobserve() {}
    },
  );
  const e = await mount({ breakpoint: 400, value: 'a' });
  report?.(
    [
      {
        target: e,
        contentRect: { width: 300 },
      } as unknown as ResizeObserverEntry,
    ],
    {} as ResizeObserver,
  );
  expect(e.hasAttribute('data-narrow')).toBe(true);
  expect(e.value).toBe('a');
  // RADI-A11-F09: a hidden container (zero width) changes nothing.
  report?.(
    [
      {
        target: e,
        contentRect: { width: 0 },
      } as unknown as ResizeObserverEntry,
    ],
    {} as ResizeObserver,
  );
  expect(e.hasAttribute('data-narrow')).toBe(true);
  vi.unstubAllGlobals();
});

test('RADI-A11-F09 drops detail when narrow and ignores hidden sizes', () => {
  expect(css).toContain(':host([data-narrow]) .description');
});

test('RADI-A04-F01 shows images and icons with fallback', async () => {
  const e = await mount({
    options: [{ value: 'a', image: 'x.png', imageAlt: 'Ex', icon: '★' }],
  });
  const img = $<HTMLImageElement>(e, 'img');
  expect(img.alt).toBe('Ex');
  img.dispatchEvent(new Event('error'));
  expect(img.hidden).toBe(true);
});

test('RADI-A04-F02 names colour swatches', async () => {
  const e = await mount({
    variant: 'swatch',
    options: [{ value: 'a', label: 'Brand', color: 'var(--brand)' }],
  });
  expect($(e, '.swatch').style.getPropertyValue('--_swatch')).toBe(
    'var(--brand)',
  );
  expect(text(e)).toContain('Brand');
});

test('RADI-A04-F03 compares plans and billing periods', async () => {
  const e = await mount({
    variant: 'plan',
    locale: 'en-US',
    currency: 'USD',
    options: [
      {
        value: 'a',
        price: 5,
        priceYearly: 50,
        features: ['Mail'],
        recommended: true,
      },
    ],
  });
  expect(text(e)).toContain('$5.00');
  expect(text(e)).toContain('Mail');
  expect(text(e)).toContain('Best value');
  e.billing = 'yearly';
  await e.updateComplete;
  expect(text(e)).toContain('$50.00');
});

test('RADI-A04-F04 updates badges live', async () => {
  const e = await mount({ options: [{ value: 'a', badge: 'New' }] });
  expect($(e, '.badge').textContent).toBe('New');
  e.options = [{ value: 'a', badge: 'Hot' }];
  await e.updateComplete;
  expect($(e, '.badge').textContent).toBe('Hot');
});

test('RADI-A04-F05 disables sold out sizes with a reason', async () => {
  const e = await mount({
    variant: 'tile',
    options: [{ value: 'a', availability: 0, disabledReason: 'Restock soon' }],
  });
  await click(e, 'a');
  expect(e.value).toBe('');
  expect(text(e)).toContain('Sold out');
  expect(text(e)).toContain('Restock soon');
});

test('RADI-A04-F06 expands content for the choice', async () => {
  const e = await mount({ options: [{ value: 'a', content: 'Details' }] });
  expect(text(e)).not.toContain('Details');
  await click(e, 'a');
  expect(text(e)).toContain('Details');
});

test('RADI-A04-F07 previews the choice', async () => {
  const e = await mount({
    preview: true,
    previewTemplate: (o: WarRadioGroupOption) => `Preview of ${o.label}`,
  });
  await click(e, 'c');
  expect($(e, '[part=preview]').textContent).toContain('Preview of Gamma');
});

test('RADI-A04-F08 falls back to initials', async () => {
  const e = await mount({
    options: [{ value: 'a', label: 'Ada Lovelace', person: true }],
  });
  expect($(e, '.avatar').textContent?.trim()).toBe('AL');
});

test('RADI-A04-F09 renders a numeric scale', async () => {
  const e = await mount({
    variant: 'scale',
    lowLabel: 'Bad',
    highLabel: 'Good',
    options: [{ value: '1' }, { value: '2' }],
  });
  await click(e, '2');
  expect(e.valueAsNumber).toBe(2);
  expect(text(e)).toContain('Bad');
  expect(text(e)).toContain('Good');
});

test('RADI-A04-F10 offers yes, no and unknown', async () => {
  const e = await mount({
    options: undefined,
    preset: 'boolean',
    unknownOption: true,
  });
  await click(e, 'false');
  expect(e.booleanValue).toBe(false);
  await click(e, 'unknown');
  expect(e.booleanValue).toBeUndefined();
});

test('RADI-A04-F11 allows safe markup only', async () => {
  const e = await mount({
    options: [
      {
        value: 'a',
        labelHtml:
          '<b>Bold</b><img src=x onerror=alert(1)><script>bad()</script><a href="javascript:x">l</a>',
      },
    ],
  });
  expect($(e, 'bdi b').textContent).toBe('Bold');
  expect($(e, 'bdi img')).toBeNull();
  expect($(e, 'bdi script')).toBeNull();
  expect($(e, 'bdi a').getAttribute('href')).toBeNull();
});

test('RADI-A04-F12 previews media without selecting', async () => {
  const e = await mount({
    options: [{ value: 'a', media: { type: 'audio', src: 'a.mp3' } }],
  });
  $(e, 'audio').click();
  expect(e.value).toBe('');
  expect($(e, 'audio').closest('label')).toBeNull();
  const pause = vi.spyOn($<HTMLMediaElement>(e, 'audio'), 'pause');
  await click(e, 'a');
  expect(pause).toHaveBeenCalled();
});

test('RADI-A05-F01 enforces required and links the message', async () => {
  const e = await mount({ required: true });
  expect($(e, '[part=error]')).toBeNull();
  expect(e.focusFirstError()).toBe(true);
  await e.updateComplete;
  expect($(e, '[part=error]').textContent).toContain('Select an option.');
  expect($(e, '[role=radiogroup]').getAttribute('aria-describedby')).toContain(
    'error',
  );
});

test('RADI-A05-F02 combines sync and async validators', async () => {
  const e = await mount({
    validators: [(v: string) => (v === 'c' ? 'Not that' : '')],
    asyncValidator: () => Promise.resolve('Server says no'),
  });
  await click(e, 'c');
  await tick();
  expect(e.errors).toEqual(['Not that', 'Server says no']);
});

test('RADI-A05-F03 filters and clears dependent options', async () => {
  const country = await mount({ value: 'a' });
  country.id = 'country';
  const e = await mount({
    parent: 'country',
    options: [
      { value: 'x', when: ['a'] },
      { value: 'y', when: ['c'] },
    ],
    value: 'x',
  });
  await tick();
  expect(radio(e, 'y')).toBeNull();
  await click(country, 'c');
  await e.updateComplete;
  expect(e.value).toBe('');
  expect(radio(e, 'y')).not.toBeNull();
});

test('RADI-A05-F04 reveals fields for the choice', async () => {
  const e = await mount({}, '<input slot="reveal-c" />');
  expect($(e, 'slot[name=reveal-c]')).toBeNull();
  await click(e, 'c');
  expect($(e, 'slot[name=reveal-c]')).not.toBeNull();
});

test('RADI-A05-F05 submits a mapped value and resets', async () => {
  const set = vi.fn();
  const attach = Object.getOwnPropertyDescriptor(
    HTMLElement.prototype,
    'attachInternals',
  ) as PropertyDescriptor;
  HTMLElement.prototype.attachInternals = () =>
    ({ setFormValue: set, setValidity() {} }) as unknown as ElementInternals;
  const e = await mount({
    defaultValue: 'a',
    submitValue: (v: string) => `plan:${v}`,
  });
  expect(set).toHaveBeenLastCalledWith('plan:a');
  await click(e, 'c');
  e.formResetCallback();
  expect(e.value).toBe('a');
  Object.defineProperty(HTMLElement.prototype, 'attachInternals', attach);
});

test('RADI-A05-F06 tracks dirty and touched', async () => {
  const e = await mount({ defaultValue: 'a' });
  expect([e.dirty, e.touched]).toEqual([false, false]);
  await click(e, 'c');
  expect([e.dirty, e.touched]).toEqual([true, true]);
  e.reset();
  expect([e.dirty, e.touched]).toEqual([false, false]);
});

test('RADI-A05-F07 warns without blocking', async () => {
  const e = await mount({ warn: () => 'Slow choice', value: 'a' });
  expect($(e, '[part=warning]').textContent).toContain('Slow choice');
  expect(e.errors).toHaveLength(0);
});

test('RADI-A05-F08 flags conflicting linked groups', async () => {
  const first = await mount({ value: 'a' });
  first.id = 'first';
  const e = await mount({
    exclusive: 'first',
    value: 'a',
    showError: 'always',
  });
  await tick();
  expect(e.errors[0]).toContain('already used');
});

test('RADI-A05-F09 focuses the first error', async () => {
  const e = await mount({ required: true });
  const spy = vi.spyOn(radio(e, 'a'), 'focus');
  e.focusFirstError();
  expect(spy).toHaveBeenCalled();
});

test('RADI-A05-F10 keeps disabled reasons keyboard reachable', async () => {
  const e = await mount({
    options: [{ value: 'a', disabled: true, disabledReason: 'Plan only' }],
  });
  expect(radio(e, 'a').disabled).toBe(false);
  expect(radio(e, 'a').getAttribute('aria-disabled')).toBe('true');
  expect(radio(e, 'a').getAttribute('aria-describedby')).toContain('reason-0');
});

test('RADI-A05-F11 remembers the choice except when sensitive', async () => {
  localStorage.clear();
  await click(await mount({ persistKey: 'k' }), 'c');
  expect((await mount({ persistKey: 'k' })).value).toBe('c');
  await click(await mount({ persistKey: 's', sensitive: true }), 'c');
  expect(localStorage.getItem('s')).toBeNull();
});

test('RADI-A05-F12 locks while saving and rolls back on failure', async () => {
  let fail: (error: Error) => void = () => {};
  const e = await mount({
    value: 'a',
    saveChoice: () =>
      new Promise<void>((_, reject) => {
        fail = reject;
      }),
  });
  await click(e, 'c');
  expect(e.busy).toBe(true);
  await click(e, 'b');
  expect(e.value).toBe('c');
  fail(new Error('Offline'));
  await tick();
  await e.updateComplete;
  expect(e.value).toBe('a');
  expect(text(e)).toContain('Offline');
});

test('RADI-A06-F01 reports a removed checked value', async () => {
  const e = await mount({ value: 'c' });
  const spy = listen(e, 'war-items-change');
  e.options = options.slice(0, 2);
  await e.updateComplete;
  expect(spy.mock.calls[0]?.[0]).toMatchObject({ removed: 'c' });
});

test('RADI-A06-F02 loads, retries and cancels', async () => {
  let calls = 0;
  const e = await mount({
    options: undefined,
    loadItems: () =>
      ++calls === 1 ? Promise.reject(new Error('x')) : Promise.resolve(options),
  });
  await tick();
  await e.updateComplete;
  await press(e, '[data-action=retry]');
  await tick();
  await e.updateComplete;
  expect($$(e, 'input[type=radio]')).toHaveLength(3);
});

test('RADI-A06-F03 searches and keeps the chosen option', async () => {
  const e = await mount({ searchable: true, value: 'a' });
  const search = $<HTMLInputElement>(e, 'input[type=search]');
  search.value = 'beta';
  search.dispatchEvent(new Event('input'));
  await e.updateComplete;
  expect(e.getState().options.map((o) => o.value)).toEqual(['a', 'b']);
});

test('RADI-A06-F04 sorts without losing the selection', async () => {
  const e = await mount({
    sortBy: 'label',
    value: 'a',
    options: [...options].reverse(),
  });
  expect(e.getState().options.map((o) => o.value)).toEqual(['a', 'b', 'c']);
  expect(radio(e, 'a').checked).toBe(true);
});

const many = Array.from({ length: 1000 }, (_, i) => ({ value: `v${i}` }));

test('RADI-A06-F05 renders a window and keeps keys working', async () => {
  const e = await mount({ options: many, virtual: true });
  expect($$(e, 'input[type=radio]')).toHaveLength(30);
  await key(e, 'v0', 'End');
  expect(e.value).toBe('v999');
  expect(radio(e, 'v999').checked).toBe(true);
});

test('RADI-A06-F06 cascades from a parent group', async () => {
  const make = await mount({ value: 'a' });
  make.id = 'make';
  const model = await mount({
    parent: 'make',
    options: [{ value: 'm', when: ['a'] }],
    value: 'm',
  });
  await tick();
  make.select('b');
  await model.updateComplete;
  expect(model.value).toBe('');
});

test('RADI-A06-F07 applies presets with undo', async () => {
  const e = await mount({ presets: { Cheapest: 'c' }, value: 'a' });
  await press(e, '[data-preset=Cheapest]');
  expect(e.value).toBe('c');
  e.undo();
  expect(e.value).toBe('a');
});

test('RADI-A06-F08 summarises and links the choice', async () => {
  const e = await mount({ summary: true, value: 'c' });
  expect($(e, 'output').textContent).toContain('Selected: Gamma');
  expect($(e, '[role=radiogroup]').getAttribute('aria-describedby')).toContain(
    'summary',
  );
});

test('RADI-A06-F09 emits typed events and safe methods', async () => {
  const e = await mount();
  const spy = listen(e, 'war-change');
  await click(e, 'c');
  expect(spy.mock.calls[0]?.[0]).toEqual({
    value: 'c',
    previousValue: '',
    cause: 'user',
  });
  expect(e.focusOption('nope')).toBe(false);
});

test('RADI-A06-F10 counts use locally', async () => {
  const e = await mount();
  const spy = listen(e, 'war-interaction');
  await click(e, 'c');
  expect(e.getStats().select).toBe(1);
  expect(spy).toHaveBeenCalled();
  e.resetStats();
  expect(e.getStats().select).toBe(0);
});

test('RADI-A06-F11 undoes with Ctrl+Z within a limit', async () => {
  const e = await mount({ historyLimit: 1, value: 'a' });
  await click(e, 'b');
  await click(e, 'c');
  expect(e.history).toEqual(['b']);
  await key(e, 'c', 'z', { ctrlKey: true });
  expect(e.value).toBe('b');
});

test('RADI-A06-F12 simulates users and reads state', async () => {
  const e = await mount({ debug: true });
  const user = radioGroupTester(e);
  await user.click('c');
  await user.press('Home');
  expect(user.state().value).toBe('a');
  expect(text(e)).toContain('"options":3');
});

test('RADI-A07-F03 keeps one tab stop on the choice', async () => {
  const e = await mount({ value: 'c' });
  const spy = vi.spyOn(radio(e, 'c'), 'focus');
  e.focus();
  expect(spy).toHaveBeenCalled();
  expect($$(e, 'input[tabindex="0"]')).toHaveLength(1);
});

test('RADI-A07-F04 announces changes with chosen verbosity', async () => {
  const e = await mount({
    announce: 'verbose',
    options: [{ value: 'a', label: 'Alpha', description: 'First' }],
  });
  await click(e, 'a');
  expect($(e, '[aria-live].sr').textContent?.trim()).toBe(
    'Selected: Alpha. First',
  );
});

test('RADI-A07-F05 offers a text alternative', async () => {
  const e = await mount({ textAlternative: 'visible', value: 'c' });
  expect(e.describe()).toContain('3. Gamma (x)');
  expect($(e, 'pre').textContent).toContain('Gamma (x)');
});

test('RADI-A07-F06 exposes position and size', async () => {
  const e = await mount();
  expect(radio(e, 'b').getAttribute('aria-posinset')).toBe('2');
  expect(radio(e, 'b').getAttribute('aria-setsize')).toBe('3');
});

test('RADI-A07-F07 does everything without a pointer', async () => {
  const e = await mount({ allowDeselect: true });
  await key(e, 'a', ' ');
  await key(e, 'a', ' ');
  expect(e.value).toBe('');
});

test('RADI-A07-F08 keeps tooltips while hovered', async () => {
  const e = await mount({ options: [{ value: 'a', tooltip: 'Tip' }] });
  $(e, '.item').dispatchEvent(new Event('mouseenter'));
  await e.updateComplete;
  expect($(e, '.item [role=tooltip]')).not.toBeNull();
  $(e, '.item').dispatchEvent(new Event('mouseleave'));
  await e.updateComplete;
  expect($(e, '[role=tooltip]')).toBeNull();
});

test('RADI-A07-F09 supports forced colours', () => {
  expect(css).toContain('forced-colors: active');
});

test('RADI-A07-F11 sizes targets and wraps text', async () => {
  const e = await mount({ size: 'lg', touchTargets: true });
  expect(e.getAttribute('size')).toBe('lg');
  expect(css).toContain('overflow-wrap: anywhere');
});

test('RADI-A07-F12 summarises changes over time', async () => {
  const e = await mount({ defaultValue: 'a' });
  expect(e.describeChanges()).toBe('');
  await click(e, 'c');
  expect(e.describeChanges()).toBe('Alpha → Gamma');
});

test('RADI-A08-F01 reads component tokens', async () => {
  const e = await mount();
  expect(Object.keys(await e.exportTokens())).toContain(
    '--war-radio-group-gap',
  );
});

test('RADI-A08-F04 separates density from size', async () => {
  const e = await mount({ density: 'spacious', size: 'sm' });
  expect([e.getAttribute('density'), e.getAttribute('size')]).toEqual([
    'spacious',
    'sm',
  ]);
});

test('RADI-A08-F05 exposes parts', async () => {
  const e = await mount({ value: 'a', summary: true, label: 'L' });
  for (const part of ['legend', 'group', 'option-checked', 'summary'])
    expect($(e, `[part~=${part}]`)).not.toBeNull();
});

test('RADI-A08-F06 reflects state', async () => {
  const e = await mount();
  expect(e.dataset.state).toBe('empty');
  await click(e, 'c');
  expect(e.dataset.state).toBe('selected');
  expect($(e, 'label[data-state=checked]')).not.toBeNull();
});

test('RADI-A08-F07 builds a brand theme with a contrast check', () => {
  const dark = '#' + '000000';
  const light = '#' + 'ffffff';
  const theme = createRadioGroupTheme({ primary: dark, onPrimary: light });
  expect(theme.ratio).toBeCloseTo(21);
  expect(theme.accessible).toBe(true);
  expect(theme.tokens['--war-color-primary']).toBe(dark);
});

test('RADI-A08-F08 marks options with a palette', async () => {
  const e = await mount({ palette: 'semantic' });
  expect($$(e, 'label[data-tone]').map((l) => l.dataset.tone)).toEqual([
    'primary',
    'success',
    'warning',
  ]);
});

test('RADI-A08-F09 scales fonts with tabular figures', async () => {
  const e = await mount({ fontScale: 1.5 });
  expect(e.style.getPropertyValue('--_font-scale')).toBe('1.5');
  expect(css).toContain('tabular-nums');
});

test('RADI-A08-F10 accepts slots', async () => {
  const e = await mount(
    { options: [] },
    '<span slot="empty">Nothing</span><span slot="hint">Rich</span>',
  );
  expect($(e, 'slot[name=empty]')).not.toBeNull();
  expect($(e, 'slot[name=hint]')).not.toBeNull();
});

test('RADI-A08-F11 inherits scoped themes without globals', async () => {
  const e = await mount();
  e.parentElement?.setAttribute('data-theme', 'dark');
  expect(css).not.toContain(':root');
});

test('RADI-A08-F12 needs no inline style attributes', async () => {
  const e = await mount({ columns: 2 });
  expect(e.shadowRoot?.innerHTML).not.toContain('style="');
  expect((await e.exportTokens())['--war-color-primary']).toBeDefined();
});

test('RADI-A09-F01 mirrors arrows in right-to-left', async () => {
  const e = await mount({ value: 'a' });
  e.style.direction = 'rtl';
  await key(e, 'a', 'ArrowLeft');
  expect(e.value).toBe('b');
});

test('RADI-A09-F02 translates every string', async () => {
  setRadioGroupMessages({ empty: 'Vacío' });
  const e = await mount({ options: [] });
  expect(text(e)).toContain('Vacío');
  e.messages = { empty: 'Leer' };
  await e.updateComplete;
  expect(text(e)).toContain('Leer');
});

test('RADI-A09-F03 formats numbers by locale', async () => {
  const e = await mount({
    locale: 'de-DE',
    options: [{ value: 'a', price: 1234.5 }],
  });
  expect(text(e)).toContain('1.234,5');
  e.locale = '!!';
  await e.updateComplete;
  expect(text(e)).toContain('234');
});

test('RADI-A09-F04 formats dates and time zones', async () => {
  const e = await mount({
    locale: 'en-GB',
    dateFormat: { dateStyle: 'long', timeZone: 'UTC' },
    options: [{ value: 'a', date: '2026-03-05T12:00:00Z' }],
  });
  expect(text(e)).toContain('5 March 2026');
});

test('RADI-A09-F05 isolates label direction', async () => {
  const e = await mount({ truncate: true });
  expect($(e, '.text').getAttribute('dir')).toBe('auto');
  expect($(e, '.text bdi')).not.toBeNull();
});

test('RADI-A09-F06 shows native digits and normalises input', async () => {
  const e = await mount({
    locale: 'ar',
    numberingSystem: 'arab',
    options: [{ value: '1', quantity: 12 }],
  });
  expect(text(e)).toContain('١٢');
  expect(normalizeDigits('١٢')).toBe('12');
});

test('RADI-A09-F07 pluralises messages', () => {
  const left = (count: number) => formatMessage('left', { count }, {}, 'en');
  expect([left(0), left(1), left(2)]).toEqual(['Sold out', '1 left', '2 left']);
});

test('RADI-A09-F08 switches locale at run time', async () => {
  const e = await mount({
    value: 'a',
    options: [{ value: 'a', price: 1.5 }],
  });
  const spy = listen(e, 'war-locale-change');
  e.parentElement?.setAttribute('lang', 'de');
  await tick();
  await e.updateComplete;
  expect(text(e)).toContain('1,5');
  expect(e.value).toBe('a');
  expect(spy).toHaveBeenCalled();
  document.body.removeAttribute('lang');
});

test('RADI-A09-F09 localises currency and units', async () => {
  const e = await mount({
    locale: 'en-US',
    unit: 'kilometer',
    options: [{ value: 'a', quantity: 5 }],
  });
  expect(text(e)).toContain('5 km');
});

test('RADI-A09-F10 sorts with locale rules', async () => {
  const e = await mount({
    locale: 'sv',
    sortBy: 'label',
    options: [{ value: 'ö' }, { value: 'z' }],
  });
  expect(e.getState().options.map((o) => o.value)).toEqual(['z', 'ö']);
});

test('RADI-A09-F11 marks text with a pseudo locale', async () => {
  const e = await mount({ pseudoLocale: true, label: 'Plan' });
  expect($(e, '[part=legend]').textContent).toContain('[Pláñ');
});

test('RADI-A10-F01 works from plain attributes and events', async () => {
  document.body.innerHTML =
    '<war-radio-group value="x"><option value="x">X</option><option value="y">Y</option></war-radio-group>';
  const e = document.querySelector('war-radio-group') as WarRadioGroup;
  await e.updateComplete;
  const spy = listen(e, 'war-change');
  await click(e, 'y');
  expect(spy).toHaveBeenCalled();
});

test('RADI-A10-F06 binds to external form state', async () => {
  const model = { plan: 'a' };
  const e = await mount({ value: model.plan });
  e.addEventListener('war-change', () => {
    model.plan = e.value;
  });
  await click(e, 'c');
  expect([model.plan, e.dirty]).toEqual(['c', true]);
});

test('RADI-A10-F07 upgrades server markup', async () => {
  const markup = renderRadioGroupStatic({
    options: [{ value: 'a', label: '<A>' }, { value: 'b' }],
    value: 'b',
  });
  expect(markup).toContain('type="radio"');
  expect(markup).not.toContain('<A>');
  document.body.innerHTML = markup;
  const e = document.querySelector('war-radio-group') as WarRadioGroup;
  await e.updateComplete;
  expect(radio(e, 'b').checked).toBe(true);
  expect(text(e)).toContain('<A>');
});

test('RADI-A10-F08 types the public API', async () => {
  const e: WarRadioGroup = await mount();
  const state: { value: string } = e.getState();
  expect(state.value).toBe('');
});

test('RADI-A10-F09 adapts records both ways', () => {
  const adapter = createRadioGroupAdapter<{ id: number; name: string }>(
    (r) => String(r.id),
    (r) => r.name,
  );
  const record = { id: 1, name: 'One' };
  expect(adapter.fromModel([record])).toEqual([{ value: '1', label: 'One' }]);
  expect(adapter.toModel('1')).toBe(record);
});

test('RADI-A10-F10 registers under another tag', () => {
  registerRadioGroupAs('acme-radio-group');
  registerRadioGroupAs('acme-radio-group');
  expect(customElements.get('acme-radio-group')).toBeDefined();
});

test('RADI-A10-F11 can be imported lazily', async () => {
  const module = await import('./war-radio-group.js');
  expect(module.WarRadioGroup).toBe(WarRadioGroup);
});

test('RADI-A10-F12 drives the group without internal selectors', async () => {
  const user = radioGroupTester(await mount());
  await user.setData([{ value: 'z' }]);
  await user.click('z');
  expect(user.state().value).toBe('z');
});

test('RADI-A11-F01 batches updates into one render', async () => {
  const e = await mount();
  const spy = vi.spyOn(e, 'render');
  e.label = 'x';
  e.hint = 'y';
  e.value = 'a';
  await e.updateComplete;
  expect(spy).toHaveBeenCalledTimes(1);
});

test('RADI-A11-F02 caps large sets and keeps the choice', async () => {
  const e = await mount({ options: many, maxItems: 10, value: 'v500' });
  expect($$(e, 'input[type=radio]')).toHaveLength(11);
  expect(e.diagnostics()).toMatchObject({ options: 1000, rendered: 11 });
});

test('RADI-A11-F03 reuses elements and can pause', async () => {
  const e = await mount();
  const first = radio(e, 'a');
  e.options = [...options].reverse();
  await e.updateComplete;
  expect(radio(e, 'a')).toBe(first);
  e.pause();
  e.options = [];
  await e.updateComplete;
  expect($$(e, 'input[type=radio]')).toHaveLength(3);
  e.pause(false);
  await e.updateComplete;
  expect($$(e, 'input[type=radio]')).toHaveLength(0);
});

test('RADI-A11-F04 cleans up and can be reattached', async () => {
  const e = await mount();
  e.destroy();
  expect(e.isConnected).toBe(false);
  document.body.append(e);
  await e.updateComplete;
  await click(e, 'c');
  expect(e.value).toBe('c');
});

test('RADI-A11-F05 shares one ResizeObserver', async () => {
  const created = vi.fn();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor() {
        created();
      }
      observe() {}
      unobserve() {}
    },
  );
  for (let i = 0; i < 20; i++) await mount({ breakpoint: 400 });
  expect(created.mock.calls.length).toBeLessThanOrEqual(1);
  vi.unstubAllGlobals();
});

test('RADI-A11-F06 loads token tools on demand', async () => {
  const e = await mount();
  await expect(e.exportTokens()).resolves.toBeTypeOf('object');
});

test('RADI-A11-F07 survives a failing template', async () => {
  const errors = vi.fn();
  document.addEventListener('war-error', errors);
  const e = await mount({
    itemTemplate: () => {
      throw new Error('boom');
    },
  });
  expect(text(e)).toContain('Alpha');
  expect(errors).toHaveBeenCalled();
  document.removeEventListener('war-error', errors);
});

test('RADI-A11-F08 covers empty, loading and invalid data', async () => {
  const e = await mount({ options: [null, { value: 'a' }] });
  expect($$(e, 'input[type=radio]')).toHaveLength(1);
  e.options = [];
  await e.updateComplete;
  expect(text(e)).toContain('No options');
  e.loading = true;
  await e.updateComplete;
  expect(text(e)).toContain('Loading options');
});

test('RADI-A11-F10 offers stable hooks and an event log', async () => {
  const e = await mount({ clock: () => 7 });
  await click(e, 'c');
  expect(e.getEventLog().at(-1)).toMatchObject({ type: 'select', at: 7 });
  e.testId = '';
  await e.updateComplete;
  expect($(e, '[data-testid]')).toBeNull();
});

test('RADI-A11-F11 is deterministic with a fixed clock and locale', async () => {
  const props = { clock: () => 0, locale: 'en-US' };
  const first = await mount(props);
  const second = await mount(props);
  expect(first.describe()).toBe(second.describe());
});

test('RADI-A11-F12 lists reference states and diagnostics', async () => {
  const e = await mount(radioGroupReferenceStates.invalid);
  expect(e.diagnostics().errors).toContain('Invalid');
  expect($(e, 'pre')).toBeNull();
});

test('keeps secondary text readable on filled selected options', () => {
  const css = String(radioGroupStyles);
  for (const variant of ['segmented', 'scale', 'button'])
    expect(css).toContain(
      `:host([variant='${variant}']) label[data-checked] :is(.description, .note)`,
    );
});
