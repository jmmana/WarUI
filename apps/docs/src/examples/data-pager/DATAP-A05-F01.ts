import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A05-F01',
    title: 'Role and accessible name',
    description:
      'The navigation landmark takes its name from aria-labelledby, aria-label or label, and describes pages and page size.',
    expectedBehavior: 'The readout shows the computed name and description.',
    controls: [
      {
        name: 'labelled',
        label: 'Custom label',
        type: 'checkbox',
        default: true,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [['total', '95']]);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      pager.label = values.labelled ? 'Orders pages' : '';
      void pager.updateComplete.then(() => {
        note.textContent = `name: ${pager.accessibleName}; description: ${pager.accessibleDescription}`;
      });
    },
  },
  (frame) => dataPagerSource(frame, [['total', '95']]),
);
