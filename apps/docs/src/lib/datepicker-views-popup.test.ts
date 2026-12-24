import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { warmUpExample } from './warm-up-example.js';

warmUpExample(() => import('@warlockcode/warui'));

HTMLElement.prototype.attachInternals = function () {
  const internals = {
    value: null as unknown,
    validity: { valid: true },
    willValidate: true,
    validationMessage: '',
    setFormValue(value: unknown) {
      internals.value = value;
    },
    setValidity: () => undefined,
    checkValidity: () => true,
    reportValidity: () => true,
  };
  (this as unknown as { fake: typeof internals }).fake = internals;
  return internals as unknown as ElementInternals;
};

afterEach(() => {
  document.body.innerHTML = '';
  history.replaceState(null, '', location.pathname);
});

const wait = (ms = 30) => new Promise((resolve) => setTimeout(resolve, ms));

async function open(id: string) {
  const module = (await import(`../examples/date-picker/${id}.ts`)) as {
    default: Example;
  };
  const target = document.createElement('div');
  document.body.append(target);
  await module.default.render(target, {});
  const el = target.querySelector<WarDateTimePicker>('war-date-time-picker')!;
  const root = el.shadowRoot!;
  const settle = async () => {
    await el.updateComplete;
    await wait();
    await el.updateComplete;
  };
  await settle();
  const all = (s: string) => [...root.querySelectorAll<HTMLElement>(s)];
  const $ = (s: string) => root.querySelector<HTMLElement>(s)!;
  const text = (s: string) => $(s).textContent!.replace(/\s+/g, ' ').trim();
  const tap = async (s: string) => {
    $(s).click();
    await settle();
  };
  const button = async (label: string) => {
    [...target.querySelectorAll<HTMLElement>('war-button')]
      .find((b) => b.textContent === label)!
      .click();
    await settle();
  };
  const preset = (name: string) => tap(`[data-preset="${name}"]`);
  const day = (iso: string) => `[data-day="${iso}"]`;
  const range = () => `${el.rangeValue?.start}..${el.rangeValue?.end}`;
  const log = () =>
    target.querySelector('[aria-label="Event log"]')!.textContent;
  const type = async (value: string) => {
    const input = $('input[part=input]') as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new FocusEvent('blur'));
    await settle();
  };
  const input = () => ($('input[part=input]') as HTMLInputElement).value;
  const pointer = async (s: string, name: string, x: number, y: number) => {
    $(s).dispatchEvent(
      new PointerEvent(name, {
        bubbles: true,
        clientX: x,
        clientY: y,
        pointerType: 'touch',
      }),
    );
    await settle();
  };
  const show = async () => {
    el.show();
    await settle();
  };
  return {
    el,
    root,
    target,
    settle,
    all,
    $,
    text,
    tap,
    button,
    preset,
    day,
    range,
    log,
    type,
    input,
    pointer,
    show,
  };
}
type Ctx = Awaited<ReturnType<typeof open>>;
type Check = (c: Ctx) => Promise<void> | void;
const press = async (c: Ctx, key: string, init: KeyboardEventInit = {}) => {
  const target = (c.root.activeElement ??
    c.$('input[part=input]')) as HTMLElement;
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, ...init }),
  );
  await c.settle();
};

const header = (c: Awaited<ReturnType<typeof open>>) => c.text('[part=title]');
const cell = (c: Awaited<ReturnType<typeof open>>, view: string) =>
  c.all(`[data-cell]`).length + view.length * 0;

test('A04-F01 navigation with custom labels', async () => {
  const c = await open('DATE-A04-F01');
  expect(header(c)).toContain('March');
  expect(c.$('[part=next]').getAttribute('aria-label')).toBe('Later month');
  await c.tap('[part=next]');
  expect(header(c)).toContain('April');
  await c.tap('[part=previous]');
  await c.tap('[part=previous]');
  expect(header(c)).toContain('February');
  expect(c.log()).toContain('navigation');
});

test('A04-F02 view independent of value', async () => {
  const c = await open('DATE-A04-F02');
  expect(header(c)).toContain('August');
  await c.button('Show December');
  expect(header(c)).toContain('December');
  expect(c.el.getValue()).toBe('2024-03-10');
});

test('A04-F03/F04/F05 start views', async () => {
  for (const [id, text] of [
    ['DATE-A04-F03', 'Mar'],
    ['DATE-A04-F04', '2024'],
    ['DATE-A04-F05', '20'],
  ] as const) {
    const c = await open(id);
    expect(c.all('[data-cell]').length).toBeGreaterThan(8);
    expect(c.root.textContent).toContain(text);
    expect(cell(c, 'x')).toBeGreaterThan(0);
  }
  const c = await open('DATE-A04-F03');
  expect(c.all('[data-cell]').length).toBe(12);
});

test('A04-F08 header drills up', async () => {
  const c = await open('DATE-A04-F08');
  expect(c.all('[data-day]').length).toBeGreaterThan(27);
  await c.tap('[part=title]');
  expect(c.all('[data-day]').length).toBe(0);
  expect(c.log()).toContain('header-title-click');
  expect(c.log()).toContain('drill-up');
});

test('A04-F09 popup starts on year view', async () => {
  const c = await open('DATE-A04-F09');
  await c.show();
  expect(c.all('[data-day]').length).toBe(0);
  expect(c.all('[data-cell]').length).toBeGreaterThan(8);
});

test('A04-F10 month picker selects a month', async () => {
  const c = await open('DATE-A04-F10');
  const first = c.all('[data-cell]')[2]!;
  first.click();
  await c.settle();
  expect(c.all('[data-day]').length).toBe(0);
  expect(c.el.getValue()).toBeTruthy();
});

test('A04-F13 today button returns', async () => {
  const c = await open('DATE-A04-F13');
  expect(header(c)).toContain('2027');
  await c.tap('[part=today-button]');
  expect(header(c)).toContain('March 2024');
});

test('A04-F14 bounds', async () => {
  const c = await open('DATE-A04-F14');
  for (let i = 0; i < 6; i++) await c.tap('[part=next]');
  expect(header(c)).toContain('May');
  for (let i = 0; i < 6; i++) await c.tap('[part=previous]');
  expect(header(c)).toContain('March');
});

test('A04-F24 programmatic navigation', async () => {
  const c = await open('DATE-A04-F24');
  await c.button('navigate next');
  expect(header(c)).toContain('April');
  await c.button('goToMonth(2025, 1)');
  expect(header(c)).toContain('2025');
  await c.button('goToToday()');
  expect(header(c)).toContain('March 2024');
  await c.button('setView month');
  expect(c.log()).toContain('"view":"month"');
});

test('A04-F25 German header', async () => {
  const c = await open('DATE-A04-F25');
  expect(header(c)).toContain('März');
});

test('A03 popup opening triggers', async () => {
  const c = await open('DATE-A03-F01');
  expect(c.el.open).toBe(false);
  ($('input[part=input]', c) as HTMLElement).click();
  await c.settle();
  expect(c.el.open).toBe(true);
  expect(c.log()).toContain('"open":true');

  const f = await open('DATE-A03-F03');
  ($('input[part=input]', f) as HTMLElement).click();
  ($('input[part=input]', f) as HTMLElement).dispatchEvent(
    new FocusEvent('focus'),
  );
  await f.settle();
  expect(f.el.open).toBe(false);
});
function $(s: string, c: Awaited<ReturnType<typeof open>>) {
  return c.$(s);
}

test('A03-F04 Alt+ArrowDown opens', async () => {
  const c = await open('DATE-A03-F04');
  await press(c, 'ArrowDown', { altKey: true });
  expect(c.el.open).toBe(true);
});

test('A03-F05 Escape closes', async () => {
  const c = await open('DATE-A03-F05');
  await c.button('Open');
  expect(c.el.open).toBe(true);
  document.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  );
  await press(c, 'Escape');
  expect(c.el.open).toBe(false);
});

test('A03-F08 stays open after select', async () => {
  const c = await open('DATE-A03-F08');
  await c.button('Open');
  await c.tap(c.day('2024-03-20'));
  expect(c.el.getValue()).toBe('2024-03-20');
  expect(c.el.open).toBe(true);
  await c.button('Close');
  expect(c.el.open).toBe(false);
});

test('A03-F09 disabled guards open', async () => {
  const c = await open('DATE-A03-F09');
  await c.button('Open');
  expect(c.el.open).toBe(false);
  await c.button('Enable');
  await c.button('Open');
  expect(c.el.open).toBe(true);
});

test('A03-F10 imperative methods', async () => {
  const c = await open('DATE-A03-F10');
  await c.button('show()');
  expect(c.el.open).toBe(true);
  await c.button('hide()');
  expect(c.el.open).toBe(false);
  await c.button('toggle()');
  expect(c.el.open).toBe(true);
  await c.button('hide()');
  await c.button('open = true');
  expect(c.el.open).toBe(true);
});

test('A03-F11 cancelable open', async () => {
  const c = await open('DATE-A03-F11');
  await c.button('Open');
  expect(c.el.open).toBe(false);
  expect(c.log()).toContain('cancelled');
  await c.button('Allow');
  await c.button('Open');
  expect(c.el.open).toBe(true);
});

test('A03-F12 placement', async () => {
  const c = await open('DATE-A03-F12');
  await c.button('bottom-end');
  expect(c.el.placement).toBe('bottom-end');
  expect(c.el.open).toBe(true);
});

test('A03-F13 offset reaches the popup', async () => {
  const c = await open('DATE-A03-F13');
  await c.button('Open');
  expect(c.el.open).toBe(true);
  const pop = c.$('[part=popup]');
  expect(pop.getAttribute('style') ?? '').toContain('24');
});

test('A03-F21 scrolling the page closes the popup', async () => {
  const c = await open('DATE-A03-F21');
  await c.button('Open');
  expect(c.el.open).toBe(true);
  document.dispatchEvent(new Event('scroll'));
  await c.settle();
  expect(c.el.open).toBe(false);
});

test('A03-F23 animation attribute on the popup', async () => {
  const c = await open('DATE-A03-F23');
  await c.button('Toggle');
  expect(c.$('[part=popup]').getAttribute('data-animation')).toBe('fade');
});

test('A03-F06/F07 dismissal options are set', async () => {
  const c = await open('DATE-A03-F06');
  expect(c.el.outsideIgnore).toBe('#helper');
  await c.button('Open');
  expect(c.el.open).toBe(true);
  expect((await open('DATE-A03-F07')).el.closeOnTabOut).toBe(true);
});
