import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A11-F07',
  'Error boundaries and recovery',
  'A failing adapter or handler is contained; the element reports it and keeps working.',
  {
    setup: async ({ s, log, button }) => {
      button('Broken adapter', async () => {
        s.adapter = () => {
          throw new Error('bad shape');
        };
        s.setStrokes([
          {
            color: 'currentColor',
            width: 3,
            points: [
              [40, 40, 0.5, 0],
              [200, 100, 0.5, 16],
            ],
          },
        ]);
        await new Promise((done) => setTimeout(done, 10));
        log(`still has ${s.getState().strokes} stroke`);
      });
    },
    code: "button('Broken adapter', async () => { s.adapter = () => { throw new Error('bad shape'); }; s.setStrokes([{ color: 'currentColor', width: 3, points: [[40, 40, 0.5, 0], [200, 100, 0.5, 16]] }]); await new Promise((done) => setTimeout(done, 10)); log(`still has ${s.getState().strokes} stroke`); });",
  },
);
