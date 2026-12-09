import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A06-F19',
  'Async Panel Content with Loading State',
  'A panel can show a placeholder and fill in when data arrives.',
  {
    attributes: [['panel-mode', 'lazy']],
    setup: ({ s, log, button, el }) => {
      s.panelTemplate = ({ step }) => {
        const box = el('p', 'Loading…');
        setTimeout(() => {
          box.textContent = `${step.label} data loaded`;
        }, 500);
        return box;
      };
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        const box = () =>
          s
            .shadowRoot!.querySelector('.panel:not([hidden])')!
            .textContent!.trim();
        log(box());
        await new Promise((done) => setTimeout(done, 700));
        log(box());
      });
    },
    code: "s.panelTemplate = ({ step }) => { const box = el('p', 'Loading…'); setTimeout(() => { box.textContent = `${step.label} data loaded`; }, 500); return box; };\nbutton('Next', async () => { await s.next(); await s.updateComplete; const box = () => s.shadowRoot!.querySelector('.panel:not([hidden])')!.textContent!.trim(); log(box()); await new Promise((done) => setTimeout(done, 700)); log(box()); });",
  },
);
