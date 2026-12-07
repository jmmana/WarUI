import {
  actions,
  check,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A06-F12',
    title: 'Testing and debugging helpers',
    description:
      'Provides test simulation helpers (type, paste, assert) and an optional live debug panel alongside getState() for inspecting value, selection, and counts.',
    expectedBehavior:
      'Toggling Debug mode reveals the live state bar; clicking Inspect state reads getState() directly.',
    controls: [check('debug', 'Show debug view', true)],
    render(target, { debug }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Instrumented field'],
        ['testing', Boolean(debug)],
        ['value', 'Testing snapshot'],
      ]) as HTMLElement & { getState?: () => unknown };
      const status = readout(doc, 'Click Inspect state to read getState().');
      const bar = actions(doc, [
        {
          label: 'Inspect state',
          onClick: () => {
            status.textContent = JSON.stringify(el.getState?.() ?? {});
          },
        },
      ]);
      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Instrumented field'],
      ['testing', true],
    ]),
);
