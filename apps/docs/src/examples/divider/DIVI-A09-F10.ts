import {
  button,
  mountDivider,
  panel,
  reliabilityExample,
} from '../../lib/divider-reliability-example.js';

export default reliabilityExample(
  'DIVI-A09-F10',
  'Test hooks and stable selectors',
  'Run an action. The state snapshot and the event log update. Hooks exist only while test-hooks is set.',
  'data-testid / getState() / eventLog',
  'Test identifiers are plain attributes and never change accessible names.',
  [],
  (target) => {
    const view = mountDivider(target, { collapsible: true, testHooks: true });
    const output = panel(target, 'State snapshot');
    const show = () => {
      output.value = `${JSON.stringify(view.getState(), null, 1)}\nlog: ${view.eventLog.map((entry) => entry.name).join(', ')}`;
    };
    show();
    button(target, 'Toggle', () => {
      view.toggle();
      void view.updateComplete.then(show);
    });
  },
  '<war-divider label="Section" collapsible test-hooks></war-divider>\n<script>console.log(d.getState(), d.eventLog);</script>',
);
