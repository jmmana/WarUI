import { afterEach, expect, it } from 'vitest';
import './war-signature-pad.js';

afterEach(() => document.body.replaceChildren());

it('records, undoes, validates and exports strokes', async () => {
  const pad = document.createElement('war-signature-pad');
  pad.required = true;
  document.body.append(pad);
  await pad.updateComplete;
  expect(pad.validationText).toBe('A signature is required.');
  pad.addStroke([
    [10, 10],
    [200, 60],
  ]);
  await pad.updateComplete;
  expect(pad.validationText).toBe('');
  expect(JSON.parse(pad.value)).toHaveLength(1);
  expect(pad.toSVG({ trim: true })).toContain('<path');
  pad.undo();
  expect(pad.isEmpty()).toBe(true);
  pad.redo();
  expect(pad.getState().strokes).toBe(1);
});

it('draws from the keyboard', async () => {
  const pad = document.createElement('war-signature-pad');
  document.body.append(pad);
  await pad.updateComplete;
  const surface = pad.shadowRoot!.querySelector('svg')!;
  for (const key of [' ', 'ArrowRight', 'ArrowDown', ' '])
    surface.dispatchEvent(new KeyboardEvent('keydown', { key }));
  expect(pad.getStrokes()[0]!.points).toHaveLength(3);
});
