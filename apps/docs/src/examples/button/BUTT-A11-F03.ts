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
    featureId: 'BUTT-A11-F03',
    title: 'Opt-in compound patterns',
    description:
      'The group, split and toggle-group modules import the core button; the core never imports them.',
    expectedBehavior:
      'The graph check reports no problems for the shipped graph and names the broken edge when core imports a compound module.',
    controls: [check('broken', 'Make core import split', false)],
    render(target, values) {
      const doc = target.ownerDocument;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'polite');
      target.append(button(doc, 'Save'));
      const graph: Record<string, string[]> = {
        core: ['css'],
        css: [],
        ripple: ['core'],
        icons: [],
        group: ['core'],
        split: ['core'],
        'toggle-group': ['core'],
      };
      if (values.broken) graph.core.push('split');
      const problems = bundle.warButtonCheckCompoundGraph(graph);
      output.textContent = problems.length
        ? problems.join('; ')
        : 'Graph OK: compound modules share the core without duplicating it.';
      target.append(output);
    },
  },
  (frame) =>
    buttonSource(frame, 'Save') +
    "\nconst { WarSplitButton } = await import('@warlockcode/warui/components/split-button');",
);
