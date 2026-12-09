import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A02-F03',
  'Double click to reset or collapse',
  'dblclick-action resets, collapses or equalises on double click.',
  {
    setup: ({ s, log, button }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      const dbl = () =>
        s
          .shadowRoot!.querySelector('[role=separator]')!
          .dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
      for (const action of ['reset', 'collapse', 'equalize'] as const)
        button(action, async () => {
          s.dblclickAction = action;
          s.reset();
          s.nudge(0, 60);
          await s.updateComplete;
          dbl();
          await s.updateComplete;
          sizes();
        });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\nconst dbl = () => s.shadowRoot!.querySelector('[role=separator]')!.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));\nfor (const action of ['reset', 'collapse', 'equalize'] as const) button(action, async () => { s.dblclickAction = action; s.reset(); s.nudge(0, 60); await s.updateComplete; dbl(); await s.updateComplete; sizes(); });",
  },
);
