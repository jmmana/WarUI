import { afterEach, expect, test } from 'vitest';
import { WarSwitch } from './war-switch.js';

afterEach(() => document.body.replaceChildren());

async function make(props: Partial<WarSwitch> = {}): Promise<WarSwitch> {
  const el = new WarSwitch();
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const wait = () => new Promise((r) => setTimeout(r, 5));

test('hook failures show an error state that retry clears', async () => {
  let broken = true;
  const el = await make({
    beforeChange: () => {
      if (broken) return Promise.reject(new Error('offline'));
      return true;
    },
  });
  const errors: string[] = [];
  el.addEventListener('war-error', (e) =>
    errors.push(
      (e as unknown as CustomEvent<{ message: string }>).detail.message,
    ),
  );
  el.shadowRoot!.querySelector('button')!.click();
  await wait();
  await el.updateComplete;
  expect(errors).toEqual(['offline']);
  expect(el.failure).toBe('offline');
  broken = false;
  el.shadowRoot!.querySelector<HTMLButtonElement>('[part="retry"]')!.click();
  await wait();
  expect(el.checked).toBe(true);
  expect(el.failure).toBe('');
});

test('fake clock, capped history and event log', async () => {
  const el = await make({
    trackHistory: true,
    testing: true,
    maxPoints: 2,
    clock: () => 42,
  });
  el.toggle();
  el.toggle();
  el.toggle();
  expect(el.historySummary()).toEqual({ kept: 2, summarised: 1 });
  expect(el.history[0]!.at).toBe(42);
  expect(el.eventLog.map((e) => e.type)).toContain('war-change');
});

test('pause defers rendering, diagnostics count renders, empty content shows', async () => {
  const el = await make({ emptyContent: 'Unnamed' });
  expect(el.shadowRoot!.querySelector('slot')!.textContent).toBe('Unnamed');
  const renders = el.diagnostics().renders;
  el.pause();
  el.checked = true;
  await el.updateComplete;
  expect(el.diagnostics().renders).toBe(renders);
  el.resume();
  await el.updateComplete;
  expect(el.diagnostics().renders).toBe(renders + 1);
});

test('loadFeature loads once, reports failures and destroy removes', async () => {
  const el = await make();
  let loads = 0;
  const loader = () => Promise.resolve(++loads);
  await el.loadFeature('a', loader);
  await el.loadFeature('a', loader);
  expect(loads).toBe(1);
  await el.loadFeature('b', () => Promise.reject(new Error('chunk')));
  expect(el.failure).toBe('chunk');
  el.destroy();
  expect(el.isConnected).toBe(false);
  expect(WarSwitch.referenceStates.length).toBeGreaterThan(4);
});

test('renders when ElementInternals lacks setFormValue (jsdom)', async () => {
  const proto = Object.getPrototypeOf(
    (document.createElement('div') as HTMLElement).attachInternals?.() ?? {},
  ) as object;
  const original = HTMLElement.prototype.attachInternals;
  HTMLElement.prototype.attachInternals = function () {
    return { form: null, labels: [] } as unknown as ElementInternals;
  };
  void proto;
  try {
    const el = await make({ checked: true });
    expect(el.shadowRoot!.querySelector('button')).not.toBeNull();
  } finally {
    HTMLElement.prototype.attachInternals = original;
  }
});
