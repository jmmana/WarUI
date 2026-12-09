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
      inner.actions = true;
      inner.on('step-change', (event) =>
        log(`inside the drawer: ${event.detail.step}`),
      );
      button('Open drawer', () => {
        drawer.open = true;
        log('Use Next inside the drawer.');
      });
    },
    code: "const drawer = el('war-drawer', '', { label: 'Setup' }) as HTMLElement & { open: boolean };\nconst inner = make({ orientation: 'vertical' });\ndrawer.append(inner);\nstage.append(drawer);\ninner.actions = true;\ninner.on('step-change', (event) => log(`inside the drawer: ${event.detail.step}`));\nbutton('Open drawer', () => { drawer.open = true; log('Use Next inside the drawer.'); });",
  },
);
