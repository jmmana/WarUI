import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-stepper.js';
import type { WarStepper } from './war-stepper.js';

const steps = [
  { id: 'cart', label: 'Cart', content: 'Cart content' },
  { id: 'pay', label: 'Pay', content: 'Payment content' },
  { id: 'ship', label: 'Ship', content: 'Shipping content' },
];
async function mount(config: Partial<WarStepper> = {}) {
  const s = document.createElement('war-stepper');
  Object.assign(s, { steps, label: 'Checkout' }, config);
  document.body.append(s);
  await s.updateComplete;
  return s;
}
afterEach(async () => {
  await new Promise((r) => setTimeout(r, 0));
  document.body.replaceChildren(); localStorage.clear(); vi.restoreAllMocks(); });

describe('STEP-A06-F21 and STEP-A13-F19 deterministic first render', () => {
  it('renders initial panel content and complete stable ARIA linkage with inactive shells', async () => {
    const hydrated = vi.fn();
    const s = document.createElement('war-stepper');
    Object.assign(s, { steps, initialIndex: 1, lazy: true, idPrefix: 'checkout', transition: 'slide' });
    s.addEventListener('war-hydrated', hydrated);
    document.body.append(s);
    await s.updateComplete;
    const panel = s.shadowRoot!.querySelector('[data-panel="pay"]')!;
    expect(panel.textContent).toContain('Payment content');
    expect(panel.id).toBe('checkout-panel-pay');
    expect(panel.getAttribute('aria-labelledby')).toBe('checkout-header-pay');
    expect(s.shadowRoot!.querySelector('[data-header="pay"]')!.getAttribute('aria-controls')).toBe(panel.id);
    expect(s.shadowRoot!.querySelector('[data-panel="cart"]')!.hasAttribute('hidden')).toBe(true);
    expect(s.shadowRoot!.querySelector('[data-content="cart"]')!.textContent).toBe('');
    expect(hydrated).toHaveBeenCalledTimes(1);
    await s.updateComplete;
    expect(hydrated).toHaveBeenCalledTimes(1);
    expect(document.activeElement).not.toBe(s);
  });
  it('reconciles a differing client index with a coded error', async () => {
    const s = await mount({ initialActiveStep: 1 });
    const error = vi.fn();
    s.addEventListener('war-error', error);
    s.reconcileHydration(2);
    await s.updateComplete;
    expect(s.activeStep).toBe(2);
    expect((error.mock.calls[0]![0] as unknown as CustomEvent<{ code: string }>).detail.code).toBe('HYDRATION_MISMATCH');
  });
});

describe('STEP-A12-F20 progressive behaviour', () => {
  it('defers inactive render callbacks and handles the first header click once', async () => {
    const render = vi.fn(() => 'Deferred');
    const onHydrated = vi.fn();
    const s = await mount({ hydration: 'progressive', hydrateOn: 'interaction', onHydrated, steps: [steps[0]!, { ...steps[1], render }, steps[2]!] });
    expect(render).not.toHaveBeenCalled();
    expect(s.isRegionHydrated('cart')).toBe(true);
    const header = s.shadowRoot!.querySelector('[data-header="pay"]') as unknown as HTMLButtonElement;
    header.click();
    await vi.waitFor(() => expect(s.activeStep).toBe(1));
    await s.updateComplete;
    expect(render).toHaveBeenCalledTimes(1);
    s.hydrateRegion('pay');
    s.hydrateRegion('ship');
    await s.updateComplete;
    expect(onHydrated.mock.calls.map(([d]) => (d as { region: string }).region)).toEqual(['cart', 'pay', 'ship', 'stepper']);
  });
  it('keeps keyboard navigation available before inactive regions attach', async () => {
    const s = await mount({ hydration: 'progressive', hydrateOn: 'interaction' });
    const first = s.shadowRoot!.querySelector('[data-header="cart"]') as unknown as HTMLElement;
    first.focus();
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect((s.shadowRoot!.activeElement as unknown as HTMLElement).dataset.header).toBe('pay');
    expect(s.isRegionHydrated('pay')).toBe(false);
  });
});

describe('STEP-A11-F22 post hydration persistence', () => {
  it('reads only after hydrated, preserves URL precedence and uses replace history', async () => {
    const order: string[] = [];
    const write = vi.fn();
    const s = document.createElement('war-stepper');
    Object.assign(s, { steps, persistKey: 'checkout', persistence: { restoreTiming: 'afterHydration' },
      storage: { get: () => { order.push('read'); return JSON.stringify({ version: 1, at: Date.now(), active: 'ship', completed: [], skipped: [], visited: [], values: {} }); }, set() {}, remove() {} },
      router: { read: () => 'pay', write },
    });
    s.addEventListener('war-hydrated', () => order.push('hydrated'));
    document.body.append(s);
    await vi.waitFor(() => expect(s.activeStep).toBe(1));
    expect(order).toEqual(['hydrated', 'read']);
    expect(write).toHaveBeenCalledWith('pay', 'replace');
  });
  it('cancels a slow restore when the user navigates', async () => {
    let resolve!: (value: string) => void;
    const s = await mount({ persistKey: 'checkout', storage: { get: () => new Promise<string>((r) => { resolve = r; }), set() {}, remove() {} } });
    await s.goTo(1);
    resolve(JSON.stringify({ version: 1, at: Date.now(), active: 'ship', completed: [], skipped: [], visited: [], values: {} }));
    await new Promise((r) => setTimeout(r, 0));
    expect(s.activeStep).toBe(1);
  });
});

describe('STEP-A13-F20 static fallback and URL reconciliation', () => {
  it('provides keyboard reachable anchors and clamps unknown URLs', async () => {
    const write = vi.fn();
    const s = await mount({ noJsFallback: true });
    const links = s.shadowRoot!.querySelectorAll('nav a');
    expect(links).toHaveLength(3);
    expect(links[0]!.getAttribute('aria-current')).toBe('step');
    for (const link of links) expect(s.shadowRoot!.getElementById(link.getAttribute('href')!.slice(1))).not.toBeNull();
    s.router = { read: () => 'missing', write };
    const error = vi.fn(); s.addEventListener('war-error', error);
    s.fromUrl();
    expect(write).toHaveBeenCalledWith('cart', 'replace');
    expect((error.mock.calls[0]![0] as unknown as CustomEvent<{ code: string }>).detail.code).toBe('RANGE');
  });
});
