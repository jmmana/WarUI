import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F13',
  'Resume Interrupted Wizard Prompt',
  'resume="ask" offers to continue or start over.',
  {
    setup: ({ s, stage, log, button, make }) => {
      const key = `wizard-${stage.className}`;
      const open = async (attributes: Record<string, string> = {}) => {
        const other = make({ 'persist-key': key, ...attributes });
        await other.updateComplete;
        await new Promise((done) => setTimeout(done, 60));
        return other;
      };
      button('Leave one half done', async () => {
        const a = await open();
        await a.next();
        a.remove();
      });
      button('Come back', async () => {
        const b = await open({ resume: 'ask' });
        log(
          b
            .shadowRoot!.querySelector('.warnings')
            ?.textContent?.replace(/\s+/g, ' ')
            .trim() ?? 'nothing saved',
        );
      });
      button('Resume', async () => {
        const b = stage.querySelector<typeof s>('war-stepper[resume]');
        b?.answerResume(true);
        await b?.updateComplete;
        log(b?.getState().id);
      });
    },
    code: "const key = `wizard-${stage.className}`;\nconst open = async (attributes: Record<string, string> = {}) => { const other = make({ 'persist-key': key, ...attributes }); await other.updateComplete; await new Promise((done) => setTimeout(done, 60)); return other; };\nbutton('Leave one half done', async () => { const a = await open(); await a.next(); a.remove(); });\nbutton('Come back', async () => { const b = await open({ resume: 'ask' }); log(b.shadowRoot!.querySelector('.warnings')?.textContent?.replace(/\\s+/g, ' ').trim() ?? 'nothing saved'); });\nbutton('Resume', async () => { const b = stage.querySelector<typeof s>('war-stepper[resume]'); b?.answerResume(true); await b?.updateComplete; log(b?.getState().id); });",
  },
);
