import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A02-F11',
  'Interaction events and cancelation',
  'war-resize-start can be prevented, and Escape cancels a drag.',
  {
    setup: ({ s, log, button }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      s.addEventListener('war-resize-start', () => log('war-resize-start'));
      button('Veto the next move', () =>
        s.addEventListener(
          'war-resize-start',
          (event) => event.preventDefault(),
          { once: true },
        ),
      );
      button('Move', async () => {
        log(`moved: ${s.nudge(0, 50)}`);
        await s.updateComplete;
        sizes();
      });
      button('Drag then Escape', async () => {
        const bar =
          s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;
        const x = bar.getBoundingClientRect().x;
        bar.dispatchEvent(
          new PointerEvent('pointerdown', {
            pointerId: 9,
            button: 0,
            clientX: x,
          }),
        );
        bar.dispatchEvent(
          new PointerEvent('pointermove', { pointerId: 9, clientX: x + 90 }),
        );
        bar.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        await s.updateComplete;
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.addEventListener('war-resize-start', () => log('war-resize-start'));\nbutton('Veto the next move', () => s.addEventListener('war-resize-start', (event) => event.preventDefault(), { once: true }));\nbutton('Move', async () => { log(`moved: ${s.nudge(0, 50)}`); await s.updateComplete; sizes(); });\nbutton('Drag then Escape', async () => { const bar = s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!; const x = bar.getBoundingClientRect().x; bar.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 9, button: 0, clientX: x })); bar.dispatchEvent(new PointerEvent('pointermove', { pointerId: 9, clientX: x + 90 })); bar.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await s.updateComplete; sizes(); });",
  },
);
