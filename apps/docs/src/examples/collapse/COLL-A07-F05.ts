import { collapseExample } from '../../lib/collapse-example.js';

const samples: Readonly<Record<string, string>> = {
  arabic: 'مرحبا Acme Cloud (النسخة 2.0)',
  hebrew: 'משלוח 24/7 - WarUI!',
  latin: 'Shipping and returns (EU)',
  numbers: 'الطلب 12345-67',
};

export default collapseExample(
  'COLL-A07-F05',
  'Bidirectional text',
  'Each label is isolated and keeps a stable order; long labels are shortened in the middle without altering the accessible name.',
  {
    name: 'sample',
    label: 'Sample',
    type: 'select',
    default: 'arabic',
    options: Object.keys(samples).map((value) => ({ value, label: value })),
  },
  { 'max-label-length': '24' },
  (panel, value) => {
    panel.label = samples[String(value)] ?? '';
  },
);
