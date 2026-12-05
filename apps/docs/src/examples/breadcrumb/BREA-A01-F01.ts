import type { Example } from '../../lib/examples.js';

const labels = ['Home', 'Guides', 'Installation'];
const sample = JSON.stringify(labels.map((label) => ({ label })));
const htmlItems = sample.replaceAll('"', '&quot;');

export default {
  featureId: 'BREA-A01-F01',
  element: 'war-breadcrumb',
  title: 'Static item list',
  description:
    'Build a breadcrumb from an ordered array of labels and optional links.',
  expectedBehavior:
    'Change the number of items or edit a label. The existing trail updates in array order.',
  controls: [],
  api: [
    {
      kind: 'property',
      name: 'items',
      type: 'readonly WarBreadcrumbItem[]',
      description:
        'The path from root to current page. Assign a new array to update it.',
    },
    {
      kind: 'field',
      name: 'items[].label',
      type: 'string',
      description: 'Text shown for the step.',
    },
    {
      kind: 'field',
      name: 'items[].href',
      type: 'string | undefined',
      description:
        'Optional destination. Steps without a valid destination are rendered as text.',
    },
  ],
  sources: {
    html: `<war-breadcrumb items="${htmlItems}"></war-breadcrumb>`,
    react: `<WarBreadcrumb items={${sample}} />`,
    angular: `<war-breadcrumb-angular [items]='${sample}' />`,
    vue: `<WarBreadcrumb :items='${sample}' />`,
    blazor: `<WarBreadcrumb Items='@System.Text.Json.JsonDocument.Parse("${sample.replaceAll('"', '\\"')}").RootElement' />`,
  },
  async render(target) {
    await import('@warlockcode/warui');
    const doc = target.ownerDocument;
    const trail = doc.createElement('war-breadcrumb');
    const controls = doc.createElement('fieldset');
    const legend = doc.createElement('legend');
    legend.textContent = 'Edit the breadcrumb';
    controls.append(legend);

    function addInput(text: string, type: string, value: string) {
      const label = doc.createElement('label');
      const input = doc.createElement('input');
      input.type = type;
      input.value = value;
      label.append(text, input);
      controls.append(label);
      return input;
    }

    const count = addInput('Number of items', 'number', String(labels.length));
    count.min = '0';
    count.max = String(labels.length);
    const itemLabels = labels.map((label, index) =>
      addInput(`Item ${index + 1} label`, 'text', label),
    );

    function updateTrail() {
      trail.items = itemLabels
        .slice(0, Math.max(0, count.valueAsNumber))
        .map((input) => ({ label: input.value }));
    }

    controls.addEventListener('input', updateTrail);
    updateTrail();
    target.append(controls, trail);
  },
} satisfies Example;
