import { warMasonryExample, summary } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A08-F14',
  'Worker-assisted packing for extreme cases',
  'With use-worker the packing runs in a Web Worker and the main thread only applies the positions; without Worker support, or if the worker fails, packing falls back to the main thread.',
  {
    attributes: [['use-worker', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      const state = () =>
        `worker: ${s.useWorker ? 'on' : 'off'}, columns ${s.columnCount}, ${summary(s)}`;
      s.addEventListener('war-error', (e) =>
        log((e as CustomEvent<{ message: string }>).detail.message),
      );
      button('Worker on', () => {
        s.useWorker = true;
        s.invalidate();
        log(state());
      });
      button('Worker off', () => {
        s.useWorker = false;
        s.invalidate();
        log(state());
      });
      button('Heavy update', () => {
        s.batch(() => {
          for (let i = 0; i < 200; i++)
            s.appendItems([
              {
                id: `x${Date.now()}-${i}`,
                title: `Tile ${i}`,
                height: 40 + (i % 7) * 15,
              },
            ]);
        });
        log(`200 tiles added; ${state()}`);
      });
      log(state());
    },
    code: "await s.updateComplete;\ns.layout();\nconst state = () => `worker: ${s.useWorker ? 'on' : 'off'}, columns ${s.columnCount}, ${summary(s)}`;\ns.addEventListener('war-error', (e) => log(e.detail.message));\nbutton('Worker on', () => { s.useWorker = true; s.invalidate(); log(state()); });\nbutton('Worker off', () => { s.useWorker = false; s.invalidate(); log(state()); });\nbutton('Heavy update', () => {\n  s.batch(() => { for (let i = 0; i < 200; i++) s.appendItems([{ id: 'x' + Date.now() + i, title: 'Tile ' + i, height: 40 + (i % 7) * 15 }]); });\n  log('200 tiles added; ' + state());\n});\nlog(state());",
  },
);
