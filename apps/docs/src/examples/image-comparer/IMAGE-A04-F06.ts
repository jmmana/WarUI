import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A04-F06',
  'Measurement tool',
  'Two taps measure a distance in screen pixels.',
  {
    attributes: [['measure', true]],
    setup: async ({ s, stage, log, button }) => {
      const pointer = (
        type: string,
        x: number,
        y = 0.5,
        on = '[part=stage]',
      ) => {
        const area = s.shadowRoot!.querySelector('[part=stage]')!;
        const box = area.getBoundingClientRect();
        s.shadowRoot!.querySelector(on)!.dispatchEvent(
          new PointerEvent(type, {
            pointerId: 1,
            clientX: box.left + (box.width || 400) * x,
            clientY: box.top + (box.height || 250) * y,
            bubbles: true,
            composed: true,
          }),
        );
      };
      button('Measure a span', async () => {
        pointer('pointerdown', 0.2);
        pointer('pointerdown', 0.7);
        await s.updateComplete;
        log(`${s.distance} px`);
      });
    },
    code: "const pointer = (type: string, x: number, y = 0.5, on = '[part=stage]') => { const area = s.shadowRoot!.querySelector('[part=stage]')!; const box = area.getBoundingClientRect(); s.shadowRoot!.querySelector(on)!.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX: box.left + (box.width || 400) * x, clientY: box.top + (box.height || 250) * y, bubbles: true, composed: true })); };\nbutton('Measure a span', async () => { pointer('pointerdown', 0.2); pointer('pointerdown', 0.7); await s.updateComplete; log(`${s.distance} px`); });",
  },
);
