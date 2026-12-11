import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';
import * as bundle from '../../../../../packages/components/src/components/button/button-bundle.js';
export default buttonExample(
  {
    featureId: 'BUTT-A11-F01',
    title: 'Per-component entry with only CSS side effects',
    description:
      'Import graph and package.json checks prove the core entry drags in no ripple, icon or compound module.',
    expectedBehavior:
      'Switching to the root barrel reports the optional modules it pulls in; the per-component entry reports none. The sideEffects verdict lists only CSS violations.',
    controls: [
      choice('entry', 'Import style', 'per-component', [
        'per-component',
        'barrel',
      ]),
      check('ripple', 'Include ripple module', false),
      check('icons', 'Include icon module', false),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'polite');
      target.append(button(doc, 'Save'));
      const graph = {
        core: [
          'css',
          ...(values.ripple ? ['ripple'] : []),
          ...(values.icons ? ['icons'] : []),
        ],
        css: [],
        ripple: [],
        icons: [],
        group: ['core'],
        split: ['core'],
        'toggle-group': ['core'],
        barrel: ['core', 'ripple', 'icons', 'group', 'split', 'toggle-group'],
      };
      const entry = values.entry === 'barrel' ? 'barrel' : 'core';
      const reachable = bundle.warButtonReachable(graph, entry);
      const extra = bundle.warButtonUnexpectedModules(graph, entry);
      const side = bundle.warButtonCheckSideEffects({ sideEffects: ['*.css'] });
      const table = doc.createElement('table');
      for (const name of reachable)
        table.insertRow().insertCell().textContent = name;
      output.textContent = `Unexpected optional modules: ${extra.join(', ') || 'none'}. sideEffects problems: ${side.length}.`;
      target.append(table, output);
    },
  },
  (frame) =>
    buttonSource(frame, 'Save') +
    "\nimport { WarButton } from '@warlockcode/warui/components/button';  // core only",
);
