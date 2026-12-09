import {
  choice,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

const CREDENTIAL_ITEMS = [
  { id: 'pub', label: 'Publishable key', value: 'pk_live_warui_019283' },
  {
    id: 'sec',
    label: 'Secret key',
    value: 'sk_live_warui_secret_9911',
    mask: true,
  },
  {
    id: 'wh',
    label: 'Webhook signing secret',
    value: 'whsec_warui_448822',
    mask: '••••••',
  },
];

export default copyButtonExample(
  {
    featureId: 'COPY-A04-F09',
    title: 'Data-driven lists of copy fields',
    description:
      'Renders keyed label-and-value rows each with its own copy button, supporting masking, empty states, and efficient updates.',
    expectedBehavior:
      'Switch between credentials, duplicates, and empty datasets, then click individual row buttons to copy each value.',
    controls: [
      choice('dataset', 'Dataset', 'credentials', [
        'credentials',
        'duplicates',
        'empty',
      ]),
    ],
    render(target, state) {
      const doc = target.ownerDocument;
      const el = doc.createElement('war-copy-button') as HTMLElement &
        Record<string, unknown>;
      const dataset = String(state.dataset);
      if (dataset === 'empty') {
        el.items = [];
      } else if (dataset === 'duplicates') {
        el.items = [
          { id: 'env', label: 'Primary region', value: 'us-east-1' },
          { id: 'env', label: 'Failover region', value: 'eu-west-1' },
        ];
      } else {
        el.items = CREDENTIAL_ITEMS;
      }
      const status = doc.createElement('output');
      status.setAttribute('role', 'status');
      status.textContent = 'Select any row to copy.';
      el.addEventListener('war-copy-success', (event) => {
        const d = (
          event as CustomEvent<{ itemId?: string; text: string; masked?: boolean }>
        ).detail;
        status.textContent = `Copied row "${d.itemId ?? ''}" (${d.masked ? 'masked' : d.text}).`;
      });
      target.append(el, doc.createElement('br'), status);
    },
  },
  (frame) =>
    copyButtonSource(
      frame,
      '',
      [],
      "// el.items = [{ id: 'pub', label: 'Publishable key', value: 'pk_live_...' }];",
    ),
);
