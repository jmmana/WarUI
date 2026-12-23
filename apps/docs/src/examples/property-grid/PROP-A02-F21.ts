import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A02-F21',
  title: 'Diagnostics of descriptors',
  description:
    'Mistakes get stable codes (WPG-D001 unknown editor, D002 contradictory limits, D003 default breaks a rule, D004 repeated key, D005 invalid pattern, D006 unknown key, D007 empty merged range, D008 unsupported keyword, D009 invalid schema, D010 type conflict, D011 unknown type), a severity and a hint, in an event and in an overlay. validateDescriptors finds them without a grid.',
  expectedBehavior:
    'The overlay lists each mistake once; the arrow keys move along it and Escape closes it. Strict mode shows only the first error.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'level',
      label: 'diagnosticsLevel',
      type: 'select',
      default: 'warning',
      options: ['off', 'error', 'warning', 'info'].map((value) => ({
        label: value,
        value,
      })),
    },
    { name: 'editor', label: 'Wrong editor', type: 'checkbox', default: true },
    { name: 'range', label: 'min above max', type: 'checkbox', default: true },
    { name: 'pattern', label: 'Bad pattern', type: 'checkbox', default: true },
    { name: 'strict', label: 'Strict', type: 'checkbox', default: false },
  ],
  sources: propertyGridSources(
    "grid.showDiagnosticsOverlay = true;\ngrid.diagnosticsLevel = 'warning';\ngrid.addEventListener('war-descriptor-diagnostics', ({ detail }) =>\n  console.log(detail.diagnostics),\n);\ngrid.descriptors = { volume: { editor: 'sldier', min: 5, max: 1 } };",
  ),
  async render(target, values) {
    await renderPropertyGrid(target, {
      showDiagnosticsOverlay: true,
      diagnosticsLevel: values['level'] as 'off' | 'error' | 'warning',
      strictDescriptors: Boolean(values['strict']),
      descriptors: {
        volume: values['editor'] ? { editor: 'sldier' } : {},
        count: values['range'] ? { constraints: { min: 5, max: 1 } } : {},
        code: values['pattern'] ? { pattern: '(' } : {},
        level: { defaultValue: 2, constraints: { min: 5 } },
        mood: { type: 'feeling' },
      },
      value: { volume: 1, count: 2, code: 'a', level: 7, mood: 'calm' },
    });
  },
};

export default example;
