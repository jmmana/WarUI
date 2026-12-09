import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A02-F09',
  'Touch and pen handling',
  'The divider takes touch and pen pointers and stops the page from scrolling while dragging.',
  {
    setup: ({ s, log, button }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      const drag = async (dx: number, dy = 0, type = 'mouse') => {
        const bar =
          s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;
        const box = bar.getBoundingClientRect();
        const fire = (name: string, x: number, y: number) =>
          bar.dispatchEvent(
            new PointerEvent(name, {
              pointerId: 9,
              pointerType: type,
              button: 0,
              clientX: x,
              clientY: y,
              bubbles: true,
            }),
          );
        fire('pointerdown', box.x, box.y);
        fire('pointermove', box.x + dx, box.y + dy);
        fire('pointerup', box.x + dx, box.y + dy);
        await s.updateComplete;
      };
      button('Touch drag', async () => {
        await drag(60, 0, 'touch');
        sizes();
      });
      button('Pen drag', async () => {
        await drag(-60, 0, 'pen');
        sizes();
      });
      button('touch-action', () =>
        log(
          getComputedStyle(s.shadowRoot!.querySelector('[role=separator]')!)
            .touchAction,
        ),
      );
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\nconst drag = async (dx: number, dy = 0, type = 'mouse') => {\n  const bar = s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;\n  const box = bar.getBoundingClientRect();\n  const fire = (name: string, x: number, y: number) => bar.dispatchEvent(new PointerEvent(name, { pointerId: 9, pointerType: type, button: 0, clientX: x, clientY: y, bubbles: true }));\n  fire('pointerdown', box.x, box.y);\n  fire('pointermove', box.x + dx, box.y + dy);\n  fire('pointerup', box.x + dx, box.y + dy);\n  await s.updateComplete;\n};\nbutton('Touch drag', async () => { await drag(60, 0, 'touch'); sizes(); });\nbutton('Pen drag', async () => { await drag(-60, 0, 'pen'); sizes(); });\nbutton('touch-action', () => log(getComputedStyle(s.shadowRoot!.querySelector('[role=separator]')!).touchAction));",
  },
);
