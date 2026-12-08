import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A02-F05',
  'Interaction with the target',
  'An interactive step lets the target be used and advances on that action; blocking is the default.',
  {
    setup: ({ s, stage, log, show }) => {
      const save = stage.querySelector('[data-part="save"]')!;
      s.steps = [
        {
          title: 'Click Save',
          text: 'The target is live in this step.',
          target: save,
          interactive: true,
          advanceOn: 'click',
        },
        { title: 'Saved' },
      ];
      save.addEventListener('click', () => log('Save clicked'));
      show();
    },
    code: "const save = stage.querySelector('[data-part=\"save\"]')!;\ns.steps = [{ title: 'Click Save', text: 'The target is live in this step.', target: save, interactive: true, advanceOn: 'click' }, { title: 'Saved' }];\nsave.addEventListener('click', () => log('Save clicked'));\nshow();",
  },
);
