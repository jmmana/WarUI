import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A10-F06',
  'Forms and state integration',
  'The layout is plain data that a form or store can keep and apply.',
  {
    setup: ({ s, stage, log, button, el }) => {
      const field = el('input', '', {
        'aria-label': 'Saved layout',
        style: 'inline-size:100%',
      }) as HTMLInputElement;
      stage.append(field);
      s.addEventListener('war-resize-end', () => {
        field.value = JSON.stringify(s.getLayout());
      });
      button('Move', () => {
        s.nudge(0, 70);
      });
      button('Reset', () => {
        s.reset();
      });
      button('Apply the field', async () => {
        if (field.value) s.setLayout(JSON.parse(field.value) as never);
        await s.updateComplete;
        log(s.getState().pixels.join('|'));
      });
    },
    code: "const field = el('input', '', { 'aria-label': 'Saved layout', style: 'inline-size:100%' }) as HTMLInputElement;\nstage.append(field);\ns.addEventListener('war-resize-end', () => { field.value = JSON.stringify(s.getLayout()); });\nbutton('Move', () => { s.nudge(0, 70); });\nbutton('Reset', () => { s.reset(); });\nbutton('Apply the field', async () => { if (field.value) s.setLayout(JSON.parse(field.value) as never); await s.updateComplete; log(s.getState().pixels.join('|')); });",
  },
);
