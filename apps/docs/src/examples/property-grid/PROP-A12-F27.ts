import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

interface Service {
  readonly name: string;
  readonly timeout: number;
  readonly limit: number;
}

const SERVICES: readonly Service[] = [
  { name: 'api', timeout: 10, limit: 200 },
  { name: 'auth', timeout: 20, limit: 300 },
  { name: 'db', timeout: 30, limit: 60 },
  { name: 'queue', timeout: 40, limit: 90 },
  { name: 'web', timeout: 50, limit: 600 },
];

const example: Example = {
  featureId: 'PROP-A12-F27',
  title: 'Validation of several objects',
  description:
    'The rules run against each selected object, and the row says how many refuse the value and which. multiObjectAggregation says when a row is invalid; multiObjectCommitPolicy blocks the write or applies it to the valid ones and fires war-partial-apply. getErrorsByObject lists what each one has.',
  expectedBehavior:
    'Timeout shows mixed values and no error. Writing 120 is refused for 2 of 5 objects; with valid-only the other three change.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'aggregation',
      label: 'Aggregation',
      type: 'select',
      default: 'any-fails',
      options: ['any-fails', 'all-fail'].map((value) => ({
        label: value,
        value,
      })),
    },
    {
      name: 'policy',
      label: 'Commit policy',
      type: 'select',
      default: 'block',
      options: ['block', 'valid-only'].map((value) => ({
        label: value,
        value,
      })),
    },
    {
      name: 'count',
      label: 'Objects selected',
      type: 'number',
      default: 5,
    },
  ],
  sources: propertyGridSources(
    "grid.multiObjectCommitPolicy = 'valid-only';\ngrid.descriptors = {\n  timeout: {\n    type: 'number',\n    constraints: (service) => ({ max: service.limit }),\n  },\n};\ngrid.objects = services;\ngrid.addEventListener('war-partial-apply', (e) => console.log(e.detail.skipped));",
  ),
  async render(target, values) {
    const count = Math.min(5, Math.max(1, Number(values['count']) || 5));
    let show: (text: string) => void = () => undefined;
    await renderPropertyGrid(
      target,
      {
        multiObjectAggregation: values['aggregation'] as 'any-fails',
        multiObjectCommitPolicy: values['policy'] as 'block',
        objects: SERVICES.slice(0, count).map((one) => ({ ...one })),
        descriptors: {
          name: { label: 'Name', readOnly: true },
          limit: { label: 'Limit', hidden: true },
          timeout: {
            label: 'Timeout',
            type: 'number',
            constraints: (service: Service) => ({ max: service.limit }),
          },
        },
      },
      {
        'war-partial-apply': (event) => {
          const { detail } = event as CustomEvent<{
            applied: number[];
            skipped: { name: string }[];
          }>;
          show(
            `Applied to ${detail.applied.length}; skipped ${detail.skipped.map((one) => one.name).join(', ')}`,
          );
        },
      },
    );
    show = addPanel(target, 'Result', true);
  },
};

export default example;
