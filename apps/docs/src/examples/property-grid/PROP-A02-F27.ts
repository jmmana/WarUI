import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

interface Job {
  readonly startPage: number;
  readonly first: string;
  readonly last: string;
}

const example: Example = {
  featureId: 'PROP-A02-F27',
  title: 'Derived limits and defaults',
  description:
    'descriptor.constraints and descriptor.defaultValue can be functions of the object. With descriptor.dependsOn they run again only when those keys change, without it after every change, and war-metadata-recomputed lists the keys that ran.',
  expectedBehavior:
    'Raising the start page past the end page marks the end page. Changing a name keeps the display name and marks it as modified; reset gives the new one. The counter shows what ran.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'dependsOn',
      label: 'Declare dependsOn',
      type: 'boolean',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.showModifiedIndicator = true;\ngrid.descriptors = {\n  startPage: { type: 'number' },\n  endPage: {\n    type: 'number',\n    dependsOn: ['startPage'],\n    constraints: (job) => ({ min: job.startPage }),\n  },\n  first: {},\n  last: {},\n  displayName: {\n    dependsOn: ['first', 'last'],\n    defaultValue: (job) => `${job.first} ${job.last}`,\n  },\n};\ngrid.value = { startPage: 1, endPage: 4, first: 'Ana', last: 'Ruiz', displayName: 'Ana Ruiz' };",
  ),
  async render(target, values) {
    const declared = values['dependsOn'] !== false;
    const reads = (...keys: string[]) => (declared ? { dependsOn: keys } : {});
    let show: (text: string) => void = () => undefined;
    let runs = 0;
    await renderPropertyGrid(
      target,
      {
        showModifiedIndicator: true,
        descriptors: {
          startPage: { label: 'Start page', type: 'number' },
          endPage: {
            label: 'End page',
            type: 'number',
            ...reads('startPage'),
            constraints: (job: Job) => ({ min: job.startPage }),
          },
          first: { label: 'First name' },
          last: { label: 'Last name' },
          displayName: {
            label: 'Display name',
            ...reads('first', 'last'),
            defaultValue: (job: Job) => `${job.first} ${job.last}`,
          },
        },
        value: {
          startPage: 1,
          endPage: 4,
          first: 'Ana',
          last: 'Ruiz',
          displayName: 'Ana Ruiz',
        },
      },
      {
        'war-metadata-recomputed': (event) => {
          const { keys } = (event as CustomEvent<{ keys: string[] }>).detail;
          runs += keys.length;
          show(`Recomputed ${keys.join(', ')} (${runs} in total)`);
        },
      },
    );
    show = addPanel(target, 'Recomputed', true);
  },
};

export default example;
