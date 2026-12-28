import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

type Options = {
  format: 'object' | 'jsonPatch' | 'list';
  against: 'original' | 'default';
};

const example: Example = {
  featureId: 'PROP-A15-F17',
  title: 'Export the changes',
  description:
    'getChanges() gives what changed, getNonDefaultValues() only the preferences, and applyPatch() takes a patch back. In the object format null takes a key away.',
  expectedBehavior:
    'The output follows each edit. Applying a pasted patch changes the grid as one step, or not at all.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'format',
      label: 'format',
      type: 'select',
      default: 'object',
      options: [
        { value: 'object', label: 'object' },
        { value: 'jsonPatch', label: 'jsonPatch' },
        { value: 'list', label: 'list' },
      ],
    },
    {
      name: 'against',
      label: 'against',
      type: 'select',
      default: 'original',
      options: [
        { value: 'original', label: 'original' },
        { value: 'default', label: 'default' },
      ],
    },
  ],
  sources: propertyGridSources(
    "const patch = grid.getChanges({ format: 'jsonPatch' });\nawait grid.applyPatch(patch);",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    const grid = await renderPropertyGrid(target, {
      value: { size: 14, label: 'Total', box: { width: 1 } },
      descriptors: {
        size: { type: 'number', defaultValue: 12 },
        box: { defaultValue: { width: 1 } },
      },
    });
    const read = () => grid.getChanges(values as Options);
    const update = () => show(JSON.stringify(read(), null, 2));
    grid.addEventListener('war-value-change', () => queueMicrotask(update));
    const input = target.ownerDocument.createElement('textarea');
    input.setAttribute('aria-label', 'Patch to apply');
    input.value = '{ "label": "Sum" }';
    target.append(input);
    addButton(target, 'applyPatch', () => {
      try {
        void grid.applyPatch(JSON.parse(input.value));
      } catch {
        show('That is not JSON.');
      }
    });
    addButton(target, 'Copy', () => {
      void navigator.clipboard
        ?.writeText(JSON.stringify(read()))
        .then(() => show('Copied.'));
    });
    show = addPanel(target, 'Changes');
    update();
  },
};

export default example;
