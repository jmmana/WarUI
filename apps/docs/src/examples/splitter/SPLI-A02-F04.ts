import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A02-F04',
  'Live and deferred resizing',
  'Live resizes while dragging; deferred shows a ghost line and resizes on release.',
  {
    setup: ({ s, log, button }) => {
      const watch = async (mode: 'live' | 'deferred') => {
        s.resizeMode = mode;
        await s.updateComplete;
        const bar =
          s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;
        const x = bar.getBoundingClientRect().x;
        const fire = (name: string, dx: number) =>
          bar.dispatchEvent(
            new PointerEvent(name, {
              pointerId: 9,
              button: 0,
              clientX: x + dx,
              bubbles: true,
            }),
          );
        fire('pointerdown', 0);
        fire('pointermove', 90);
        await s.updateComplete;
        log(
          `${mode} mid drag: ${s.getState().pixels.join('|')}, ghost ${Boolean(s.shadowRoot!.querySelector('.ghost'))}`,
        );
        fire('pointerup', 90);
        await s.updateComplete;
        log(`released: ${s.getState().pixels.join('|')}`);
      };
      button('Live', () => watch('live'));
      button('Deferred', () => watch('deferred'));
    },
    code: "const watch = async (mode: 'live' | 'deferred') => {\n  s.resizeMode = mode;\n  await s.updateComplete;\n  const bar = s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;\n  const x = bar.getBoundingClientRect().x;\n  const fire = (name: string, dx: number) => bar.dispatchEvent(new PointerEvent(name, { pointerId: 9, button: 0, clientX: x + dx, bubbles: true }));\n  fire('pointerdown', 0);\n  fire('pointermove', 90);\n  await s.updateComplete;\n  log(`${mode} mid drag: ${s.getState().pixels.join('|')}, ghost ${Boolean(s.shadowRoot!.querySelector('.ghost'))}`);\n  fire('pointerup', 90);\n  await s.updateComplete;\n  log(`released: ${s.getState().pixels.join('|')}`);\n};\nbutton('Live', () => watch('live'));\nbutton('Deferred', () => watch('deferred'));",
  },
);
