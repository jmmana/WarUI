import { afterEach, describe, expect, it } from 'vitest';
import './war-gauge.js';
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

describe('canvas renderer', () => {
  it('stays on svg for a simple gauge and promotes dense ones in auto mode', async () => {
    const simple = await mount({ label: 'Simple', value: '40' });
    expect(simple.activeRenderer).toBe('svg');
    const dense = await mount({
      label: 'Dense',
      value: '40',
      'major-tick-interval': '1',
      'minor-ticks-per-interval': '3',
      max: '100',
    });
    expect(dense.activeRenderer).toBe('canvas');
    await dense.updateComplete;
    const root = dense.shadowRoot!;
    expect(root.querySelector('canvas[part="canvas"]')).not.toBeNull();
    // 100 majors and 300 minors are not nodes any more.
    expect(root.querySelectorAll('[part~="tick"]').length).toBe(0);
  });

  it('honours an explicit renderer and keeps the same semantics', async () => {
    const forced = await mount({
      label: 'Forced',
      value: '55',
      renderer: 'canvas',
    });
    expect(forced.activeRenderer).toBe('canvas');
    const meter = forced.shadowRoot!.querySelector('[role="meter"]')!;
    expect(meter.getAttribute('aria-valuenow')).toBe('55');
    forced.renderer = 'svg';
    await forced.updateComplete;
    expect(forced.shadowRoot!.querySelector('canvas')).toBeNull();
    expect(forced.shadowRoot!.querySelector('[part~="fill"]')).not.toBeNull();
  });
});
