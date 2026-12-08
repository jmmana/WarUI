import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A04-F10',
    title: 'Data-driven configuration',
    description:
      'One options object sets sizes, labels and layout; unknown keys are reported.',
    expectedBehavior:
      'The pager takes the options; the bad key appears in the log.',
    controls: [
      {
        name: 'bad',
        label: 'Add an unknown key',
        type: 'checkbox',
        default: true,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [['total', '200']]);
      const log = target.ownerDocument.createElement('p');
      target.append(log);
      pager.addEventListener('war-config-error', (e: Event) => {
        log.textContent = `unknown keys: ${(e as CustomEvent).detail.keys.join(', ')}`;
      });
      pager.config = {
        pageSizes: [5, 20, 'all'],
        layout: 'summary nav size',
        numbered: true,
        ...(values.bad ? { theme: 'x' } : {}),
      };
    },
  },
  (frame) => dataPagerSource(frame, [['total', '200']]),
);
