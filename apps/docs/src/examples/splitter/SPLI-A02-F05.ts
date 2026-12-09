import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A02-F05',
  'Snap points and presets',
  'The divider snaps to snap-points, and presets apply named layouts.',
  {
    setup: ({ s, log, button }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      s.snapPoints = ['25%', '50%', '75%'];
      s.snapRange = 30;
      s.presets = [{ name: 'wide editor', sizes: ['15%', '85%'] }];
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
      button('Drag near the middle', async () => {
        s.setSizes(['30%', '70%']);
        await s.updateComplete;
        const width = s.getState().pixels.reduce((a, b) => a + b, 0);
        await drag(width * 0.18);
        log(`${s.getState().percent.join('% | ')}%`);
      });
      button('Preset', async () => {
        s.applyPreset('wide editor');
        await s.updateComplete;
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.snapPoints = ['25%', '50%', '75%'];\ns.snapRange = 30;\ns.presets = [{ name: 'wide editor', sizes: ['15%', '85%'] }];\nconst drag = async (dx: number, dy = 0, type = 'mouse') => {\n  const bar = s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;\n  const box = bar.getBoundingClientRect();\n  const fire = (name: string, x: number, y: number) => bar.dispatchEvent(new PointerEvent(name, { pointerId: 9, pointerType: type, button: 0, clientX: x, clientY: y, bubbles: true }));\n  fire('pointerdown', box.x, box.y);\n  fire('pointermove', box.x + dx, box.y + dy);\n  fire('pointerup', box.x + dx, box.y + dy);\n  await s.updateComplete;\n};\nbutton('Drag near the middle', async () => { s.setSizes(['30%', '70%']); await s.updateComplete; const width = s.getState().pixels.reduce((a, b) => a + b, 0); await drag(width * 0.18); log(`${s.getState().percent.join('% | ')}%`); });\nbutton('Preset', async () => { s.applyPreset('wide editor'); await s.updateComplete; sizes(); });",
  },
);
