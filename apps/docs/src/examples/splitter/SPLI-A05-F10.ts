import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A05-F10',
  'Performance with heavy content',
  'Deferred resizing changes the layout once, so heavy panes redraw once.',
  {
    setup: ({ s, log, button, el }) => {
      let redraws = 0;
      s.lastElementChild!.replaceChildren(
        ...Array.from({ length: 2000 }, (_, i) => el('div', `row ${i}`)),
      );
      s.addEventListener('war-resize', () => redraws++);
      const run = async (mode: 'live' | 'deferred') => {
        s.resizeMode = mode;
        s.reset();
        await s.updateComplete;
        redraws = 0;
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
        for (let i = 1; i <= 20; i++)
          bar.dispatchEvent(
            new PointerEvent('pointermove', {
              pointerId: 9,
              clientX: x + i * 4,
            }),
          );
        bar.dispatchEvent(
          new PointerEvent('pointerup', { pointerId: 9, clientX: x + 80 }),
        );
        log(`${mode}: ${redraws} layout changes for 20 pointer moves`);
      };
      button('Live', () => run('live'));
      button('Deferred', () => run('deferred'));
    },
    code: "let redraws = 0;\ns.lastElementChild!.replaceChildren(...Array.from({ length: 2000 }, (_, i) => el('div', `row ${i}`)));\ns.addEventListener('war-resize', () => redraws++);\nconst run = async (mode: 'live' | 'deferred') => {\n  s.resizeMode = mode; s.reset(); await s.updateComplete; redraws = 0;\n  const bar = s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;\n  const x = bar.getBoundingClientRect().x;\n  bar.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 9, button: 0, clientX: x }));\n  for (let i = 1; i <= 20; i++) bar.dispatchEvent(new PointerEvent('pointermove', { pointerId: 9, clientX: x + i * 4 }));\n  bar.dispatchEvent(new PointerEvent('pointerup', { pointerId: 9, clientX: x + 80 }));\n  log(`${mode}: ${redraws} layout changes for 20 pointer moves`);\n};\nbutton('Live', () => run('live'));\nbutton('Deferred', () => run('deferred'));",
  },
);
