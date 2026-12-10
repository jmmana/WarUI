import { afterEach, describe, expect, it, vi } from 'vitest';
import './radial.js';
import { setDevMode } from '../../base/dev-warn.js';
import { loadedGaugeShapes } from './gauge-geometry.js';
import type { WarGauge } from './gauge-element.js';

async function mount(attributes: Record<string, string>): Promise<WarGauge> {
  const gauge = document.createElement('war-gauge');
  for (const [name, value] of Object.entries(attributes))
    gauge.setAttribute(name, value);
  document.body.append(gauge);
  await gauge.updateComplete;
  return gauge;
}

afterEach(() => document.body.replaceChildren());

describe('modular gauge entries', () => {
  it('registers only the shape of the entry that was imported', () => {
    expect(loadedGaugeShapes()).toEqual(['radial']);
  });

  it('draws the shape whose module is loaded', async () => {
    const gauge = await mount({ label: 'CPU', value: '40' });
    expect(gauge.shadowRoot!.querySelector('[part~="track"]')).not.toBeNull();
    expect(gauge.shadowRoot!.querySelector('[part~="fill"]')).not.toBeNull();
  });

  it('draws nothing and says which module is missing for the other shape', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const gauge = await mount({ label: 'Disk', value: '40', type: 'linear' });
    expect(gauge.shadowRoot!.querySelector('[part~="fill"]')).toBeNull();
    // The semantics stay: the host is still a meter with its value.
    expect(
      gauge
        .shadowRoot!.querySelector('[role="meter"]')
        ?.getAttribute('aria-valuenow'),
    ).toBe('40');
    const messages = warn.mock.calls.map((call) => String(call[0]));
    expect(messages.some((m) => m.includes('gauge/linear'))).toBe(true);
    warn.mockRestore();
    setDevMode(false);
  });
});
