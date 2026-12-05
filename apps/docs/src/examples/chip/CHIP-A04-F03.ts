import {
  chipGroup,
  chipsOf,
  groupExample,
  groupWithChipsSource,
  readout,
} from '../../lib/chip-example.js';

const labels = ['Frontend', 'Backend', 'Design', 'QA'];

export default groupExample(
  {
    featureId: 'CHIP-A04-F03',
    title: 'Form integration',
    description:
      'A named war-chip-group is form-associated: it submits one FormData entry per active chip value and restores its default selection on native form reset.',
    expectedBehavior:
      'Select chips and submit the form to inspect FormData entries; press Reset to restore the initial selection.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const form = doc.createElement('form');
      const group = chipGroup(doc, '', [
        ['label', 'Teams'],
        ['name', 'teams'],
        ['selection-mode', 'multiple'],
        ['value', 'Frontend,Design'],
      ]);
      group.append(...chipsOf(doc, labels));

      const actions = doc.createElement('div');
      actions.style.display = 'flex';
      actions.style.gap = 'var(--war-space-sm)';
      actions.style.marginBlockStart = 'var(--war-space-sm)';

      const submit = doc.createElement('button');
      submit.type = 'submit';
      submit.textContent = 'Submit form';

      const reset = doc.createElement('button');
      reset.type = 'reset';
      reset.textContent = 'Reset';

      const status = readout(doc, 'FormData: not submitted yet');
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const values = new FormData(form).getAll('teams').map(String);
        status.textContent = `FormData teams=[${values.join(', ')}]`;
      });
      form.addEventListener('reset', () => {
        status.textContent = 'Form reset to initial selection.';
      });

      actions.append(submit, reset);
      form.append(group, actions, status);
      target.append(form);
    },
  },
  (frame) =>
    groupWithChipsSource(frame, labels, [
      ['label', 'Teams'],
      ['name', 'teams'],
      ['selection-mode', 'multiple'],
      ['value', 'Frontend,Design'],
    ]),
);
