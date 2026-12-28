import { afterEach, describe, expect, it } from 'vitest';
import { createDesigner, handlePress } from './editing-test-setup.js';

afterEach(() => document.body.replaceChildren());

describe('war-workflow-designer arranging', () => {
  it('keeps the shape of a selection nudged into the bounds', async () => {
    const bounds = { x: 0, y: 0, width: 5000, height: 5000 };
    const designer = await createDesigner({ bounds });
    await designer.moveStep('a', { x: 0, y: 100 });
    await designer.moveStep('e', { x: 47, y: 300 });
    await designer.select(['a', 'e']);
    await designer.nudge('left', { large: true });
    const x = (id: string) =>
      designer.value.steps.find((step) => step.id === id)!.position!.x;
    expect(x('e') - x('a')).toBe(47);
  });

  it('does not reorder when AltGr types a bracket', async () => {
    const designer = await createDesigner();
    await designer.moveStep('a', { x: 0, y: 0 });
    await designer.moveStep('e', { x: 10, y: 10 });
    await designer.select('a');
    let count = 0;
    designer.addEventListener('war-z-order-change', () => count++);
    const target = designer.shadowRoot!.querySelector<HTMLElement>('.main')!;
    const press = (key: string, altKey: boolean) =>
      handlePress(target, key, {
        code: key === ']' ? 'BracketRight' : 'BracketLeft',
        ctrlKey: true,
        altKey,
      });
    press(']', false);
    await designer.updateComplete;
    expect(count).toBe(1);
    press('[', true);
    await designer.updateComplete;
    expect(count).toBe(1);
  });
});
