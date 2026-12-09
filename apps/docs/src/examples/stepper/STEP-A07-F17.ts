import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F17',
  'Composition with drawers (side panel wizard)',
  'The stepper works inside war-drawer.',
  {
    setup: ({ stage, log, button, el, make }) => {
      const drawer = el('war-drawer', '', { label: 'Setup' }) as HTMLElement & {
        open: boolean;
      };
      const inner = make({ orientation: 'vertical' });
      drawer.append(inner);
      stage.append(drawer);
      button('Open drawer', () => {
        drawer.open = true;
      });
      button('Next inside', async () => {
        await inner.next();
        log(inner.getState().id);
      });
      button('Close drawer', () => {
        drawer.open = false;
      });
    },
    code: "const drawer = el('war-drawer', '', { label: 'Setup' }) as HTMLElement & { open: boolean };\nconst inner = make({ orientation: 'vertical' });\ndrawer.append(inner);\nstage.append(drawer);\nbutton('Open drawer', () => { drawer.open = true; });\nbutton('Next inside', async () => { await inner.next(); log(inner.getState().id); });\nbutton('Close drawer', () => { drawer.open = false; });",
  },
);
