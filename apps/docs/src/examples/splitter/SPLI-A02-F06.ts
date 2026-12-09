import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A02-F06',
  'Collapse to edge by dragging',
  'Dragging a collapsible pane below collapse-threshold closes it to the edge.',
  {
    attributes: [['collapse-threshold', '100']],
    setup: ({ s, log, button }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      s.collapseThreshold = 100;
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
      button('Drag far left', async () => {
        await drag(-400);
        sizes();
      });
      button('Expand', async () => {
        s.expand(0);
        await s.updateComplete;
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.collapseThreshold = 100;\nconst drag = async (dx: number, dy = 0, type = 'mouse') => {\n  const bar = s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;\n  const box = bar.getBoundingClientRect();\n  const fire = (name: string, x: number, y: number) => bar.dispatchEvent(new PointerEvent(name, { pointerId: 9, pointerType: type, button: 0, clientX: x, clientY: y, bubbles: true }));\n  fire('pointerdown', box.x, box.y);\n  fire('pointermove', box.x + dx, box.y + dy);\n  fire('pointerup', box.x + dx, box.y + dy);\n  await s.updateComplete;\n};\nbutton('Drag far left', async () => { await drag(-400); sizes(); });\nbutton('Expand', async () => { s.expand(0); await s.updateComplete; sizes(); });",
  },
);
