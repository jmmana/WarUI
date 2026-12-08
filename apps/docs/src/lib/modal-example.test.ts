import { describe, expect, it } from 'vitest';
import { modalExample, modalFeatureIds } from './modal-example.js';

describe('WarModal live examples', () => {
  it.each(modalFeatureIds)('%s renders a working dialog', async (id) => {
    const target = document.body.appendChild(document.createElement('div'));
    const demo = modalExample(id);
    await demo.render(
      target,
      Object.fromEntries(demo.controls.map((c) => [c.name, c.default])),
    );
    const modal = target.querySelector('war-modal')!;
    target.querySelector('war-button')!.click();
    await modal.updateComplete;
    expect(modal.shadowRoot!.querySelector('dialog')!.open).toBe(true);
    target.remove();
  });
  it('covers 18 features and rejects unknown ids', () => {
    expect(modalFeatureIds).toHaveLength(18);
    expect(() => modalExample('MODA-X')).toThrow('Unknown modal feature');
  });
});
