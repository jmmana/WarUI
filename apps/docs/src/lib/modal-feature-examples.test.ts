import { describe, expect, it } from 'vitest';
import { modalAreas } from './modal-feature-examples.js';

const cases = modalAreas.flatMap((area) =>
  area.ids.map((id) => [id, area] as const),
);

describe('WarModal feature examples', () => {
  it.each(cases)('%s opens a real war-modal', async (id, area) => {
    const target = document.body.appendChild(document.createElement('div'));
    const demo = area.build(id);
    await demo.render(
      target,
      Object.fromEntries(demo.controls.map((c) => [c.name, c.default])),
    );
    const modal = target.querySelector('war-modal')!;
    target.querySelector('button')!.click();
    await modal.updateComplete;
    await modal.updateComplete;
    const opened = document.querySelector('war-modal[data-depth]');
    expect(opened?.shadowRoot!.querySelector('dialog')!.open).toBe(true);
    document.querySelectorAll('war-modal').forEach((one) => one.remove());
    target.remove();
  });
});
