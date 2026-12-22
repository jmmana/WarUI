import { afterEach, expect, it } from 'vitest';
import './war-stepper.js';
import '../text-area/war-text-area.js';
import '../text-box/war-text-box.js';
import type { WarStepper } from './war-stepper.js';

afterEach(() => document.body.replaceChildren());

async function mount(): Promise<WarStepper> {
  const stepper = document.createElement('war-stepper') as WarStepper;
  stepper.steps = [
    { id: 'a', label: 'Origen' },
    { id: 'b', label: 'Destino' },
  ];
  document.body.append(stepper);
  await stepper.updateComplete;
  return stepper;
}

it('gives every instance its own ids and names each panel by its header', async () => {
  for (const [tag, label] of [
    ['war-text-area', 'Pregunta'],
    ['war-text-box', 'Respuesta'],
  ] as const)
    document.body.append(
      Object.assign(document.createElement(tag), { label }),
    );
  const steppers = [await mount(), await mount()];
  const ids: string[] = [];
  for (const stepper of steppers) {
    const root = stepper.shadowRoot!;
    ids.push(...[...root.querySelectorAll('[id]')].map((node) => node.id));
    for (const panel of root.querySelectorAll('.panel')) {
      const header = root.getElementById(
        panel.getAttribute('aria-labelledby')!,
      );
      expect(header?.getAttribute('data-header')).toBe(
        panel.getAttribute('data-panel'),
      );
    }
  }
  expect(ids.length).toBeGreaterThan(4);
  expect(new Set(ids).size).toBe(ids.length);
});

it('keeps an explicit id-prefix', async () => {
  const stepper = await mount();
  stepper.idPrefix = 'alta';
  await stepper.updateComplete;
  expect(stepper.shadowRoot!.querySelector('#alta-panel-a')).not.toBeNull();
});
