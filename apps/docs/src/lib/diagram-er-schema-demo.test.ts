import { afterEach, expect, test } from 'vitest';
import demo from '../examples/diagram/DIAG-ER-A02.js';

afterEach(() => document.body.replaceChildren());

test('the ER schema demo draws 18 tables, collapses the long one and keeps waypoints', async () => {
  const target = document.createElement('div');
  document.body.append(target);
  await demo.render(target, Object.fromEntries(demo.controls.map((c) => [c.name, c.default])));
  const diagram = target.querySelector('war-diagram') as HTMLElement & { updateComplete: Promise<unknown> };
  await diagram.updateComplete;
  await expect.poll(() => diagram.shadowRoot!.querySelectorAll('.er-node')).toHaveLength(18);
  await expect.poll(() => diagram.shadowRoot!.querySelectorAll('[data-node-id="t5"] .er-row')).toHaveLength(6);
  await expect.poll(() => diagram.shadowRoot!.querySelectorAll('.war-waypoint')).toHaveLength(2);
});
