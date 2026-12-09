import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A02-F01',
  'Pointer dragging',
  'Drag the divider with a mouse; the panes follow.',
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
      button('Drag 80px right', async () => {
        await drag(80);
        sizes();
      });
      button('Drag 80px left', async () => {
        await drag(-80);
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\nconst drag = async (dx: number, dy = 0, type = 'mouse') => {\n  const bar = s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;\n  const box = bar.getBoundingClientRect();\n  const fire = (name: string, x: number, y: number) => bar.dispatchEvent(new PointerEvent(name, { pointerId: 9, pointerType: type, button: 0, clientX: x, clientY: y, bubbles: true }));\n  fire('pointerdown', box.x, box.y);\n  fire('pointermove', box.x + dx, box.y + dy);\n  fire('pointerup', box.x + dx, box.y + dy);\n  await s.updateComplete;\n};\nbutton('Drag 80px right', async () => { await drag(80); sizes(); });\nbutton('Drag 80px left', async () => { await drag(-80); sizes(); });",
  },
);
