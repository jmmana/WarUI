import { createFilterPresets } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';

const source =
  "const { filters, demo } = mountFilterDemo(target);\nconst presets = createFilterPresets([\n  { name: 'Expensive', state: JSON.stringify({ columns: { price: { field: 'price', type: 'number', op: 'greaterThan', value: 400 } }, quick: '' }) },\n]);\nconst status = demo.output('Preset status', 'No preset');\nconst apply = (name: string) => {\n  const preset = presets.get(name);\n  if (preset && filters.restore(preset.state)) status.textContent = `Applied ${name}`;\n};\ndemo.button('Expensive', () => apply('Expensive'));\ndemo.input('Search', { type: 'search' }, (text) => filters.setQuick(text));\ndemo.button('Save as Mine', () => (status.textContent = presets.save('Mine', filters.serialize()) ? 'Saved Mine' : 'Not saved'));\ndemo.button('Apply Mine', () => apply('Mine'));\ndemo.button('Remove Expensive', () => (status.textContent = presets.remove('Expensive') ? 'Removed' : 'Built-in presets stay'));";

export default {
  featureId: 'GRID-A10-F22',
  title: 'Filter presets',
  description:
    "Named, saved combinations of filters can be applied with one click. Presets can be developer-defined (read-only) or user-saved through a pluggable storage adapter. They capture recurring views such as 'Overdue this week'.",
  expectedBehavior:
    'One click applies a preset; saved presets can be removed, built-in ones cannot.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createFilterPresets',
      description: 'Named states',
    },
    { kind: 'Option', name: 'built-in ones are read only.', description: '' },
    { kind: 'Method', name: 'serialize', description: 'State as JSON.' },
    { kind: 'Method', name: 'restore', description: 'Validates and applies.' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const { filters, demo } = mountFilterDemo(target);
    const presets = createFilterPresets([
      {
        name: 'Expensive',
        state: JSON.stringify({
          columns: {
            price: {
              field: 'price',
              type: 'number',
              op: 'greaterThan',
              value: 400,
            },
          },
          quick: '',
        }),
      },
    ]);
    const status = demo.output('Preset status', 'No preset');
    const apply = (name: string) => {
      const preset = presets.get(name);
      if (preset && filters.restore(preset.state))
        status.textContent = `Applied ${name}`;
    };
    demo.button('Expensive', () => apply('Expensive'));
    demo.input('Search', { type: 'search' }, (text) => filters.setQuick(text));
    demo.button(
      'Save as Mine',
      () =>
        (status.textContent = presets.save('Mine', filters.serialize())
          ? 'Saved Mine'
          : 'Not saved'),
    );
    demo.button('Apply Mine', () => apply('Mine'));
    demo.button(
      'Remove Expensive',
      () =>
        (status.textContent = presets.remove('Expensive')
          ? 'Removed'
          : 'Built-in presets stay'),
    );
  },
} satisfies Example;
