import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A02-F20',
  title: 'Where each descriptor field comes from',
  description:
    'getDescriptorProvenance(grid, key) lists every field with the source that gave it and what it overrode. The inspector is its own import: a grid that does not use it downloads and records nothing.',
  expectedBehavior:
    'Focusing a row shows its fields, overridden values struck through. The view follows a change of precedence.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'inspector',
      label: 'showProvenanceInspector',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'overridden',
      label: 'Show overridden values',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'first',
      label: 'First in precedence',
      type: 'select',
      default: 'explicit',
      options: ['explicit', 'schema'].map((value) => ({ label: value, value })),
    },
  ],
  sources: propertyGridSources(
    "import { showProvenanceInspector } from '@warlockcode/warui/components/property-grid/provenance';\n\nconst remove = showProvenanceInspector(grid, document.querySelector('#inspector'));",
  ),
  async render(target, values) {
    const first = values['first'] as 'explicit' | 'schema';
    const grid = await renderPropertyGrid(target, {
      schema: {
        properties: {
          timeout: { type: 'integer', title: 'Timeout (schema)', maximum: 60 },
          name: { type: 'string' },
        },
      },
      descriptors: { timeout: { label: 'Timeout', description: 'Seconds.' } },
      sourcePrecedence: [first],
      value: { timeout: 30, name: 'job' },
    });
    const { getDescriptorProvenance, showProvenanceInspector } =
      await import('@warlockcode/warui/components/property-grid/provenance');
    if (values['inspector']) {
      const box = target.ownerDocument.createElement('div');
      target.append(box);
      showProvenanceInspector(grid, box, {
        showOverridden: Boolean(values['overridden']),
      });
    }
    let show: (text: string) => void = () => undefined;
    addButton(target, 'Copy provenance as JSON', () => {
      const text = JSON.stringify(getDescriptorProvenance(grid, 'timeout'));
      show(text);
      return target.ownerDocument.defaultView?.navigator.clipboard
        ?.writeText(text)
        .catch(() => undefined);
    });
    show = addPanel(target, 'Provenance JSON');
  },
};

export default example;
