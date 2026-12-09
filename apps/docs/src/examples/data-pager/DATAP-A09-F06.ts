import {
  button,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A09-F06',
    title: 'Lazy loading of features',
    description:
      'Optional controls and helpers are created only when first used.',
    expectedBehavior: 'Features appear when first turned on.',
    controls: [
      {
        name: 'lazy',
        label: 'Start without extras',
        type: 'checkbox',
        default: true,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [['total', '95']]);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      const count = () => {
        note.textContent = `parts rendered: ${pager.diagnostics().parts}`;
      };
      if (!values.lazy) pager.tooltip = true;
      void pager.updateComplete.then(count);
      button(target, 'Use export', () => {
        pager.exportOptions = '';
        void pager.updateComplete.then(count);
      });
    },
  },
  (frame) => dataPagerSource(frame, [['total', '95']]),
);
