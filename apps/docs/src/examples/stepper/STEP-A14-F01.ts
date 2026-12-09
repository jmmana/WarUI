import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A14-F01',
  'Typed Stepper Configuration',
  'Configuration is typed and an adapter converts rows.',
  {
    setup: async ({ s, log, button }) => {
      const { warStepperRowsAdapter } = await import('@warlockcode/warui');
      s.adapter = warStepperRowsAdapter;
      s.steps = [
        { key: 'a', name: 'From a row' },
        { key: 'b', name: 'Second row' },
      ] as never;
      button('Read', async () => {
        await s.updateComplete;
        log(s.asText());
      });
    },
    code: "const { warStepperRowsAdapter } = await import('@warlockcode/warui');\ns.adapter = warStepperRowsAdapter;\ns.steps = [{ key: 'a', name: 'From a row' }, { key: 'b', name: 'Second row' }] as never;\nbutton('Read', async () => { await s.updateComplete; log(s.asText()); });",
  },
);
