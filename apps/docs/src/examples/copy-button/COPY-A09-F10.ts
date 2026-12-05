import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A09-F10',
    title: 'Test hooks and stable selectors',
    description:
      'Exposes stable data-testid selectors, a complete getState() snapshot and a recent eventLog that can be stripped in production builds.',
    expectedBehavior:
      'Click Copy or Inspect state: the snapshot and event log update live. Disable test hooks to see selectors and logs omitted.',
    controls: [toggle('testHooks', 'Enable test hooks', true)],
    render(target, state) {
      const doc = target.ownerDocument;
      const el = copyButton(target, 'Copy & inspect', [
        ['value', 'test-hook-payload'],
        ['show-count', true],
      ]);
      el.testHooks = Boolean(state.testHooks);

      const snapshotEl = doc.createElement('pre');
      const inspectBtn = doc.createElement('button');
      inspectBtn.type = 'button';
      inspectBtn.textContent = 'Refresh state snapshot';

      const refresh = () => {
        const snap = (el as unknown as { getState: () => unknown }).getState();
        const events = el.eventLog as readonly unknown[];
        snapshotEl.textContent = JSON.stringify(
          { snapshot: snap, eventCount: events.length },
          null,
          2,
        );
      };

      inspectBtn.addEventListener('click', refresh);
      el.addEventListener('war-copy-success', refresh);
      el.addEventListener('war-copy-error', refresh);
      target.append(doc.createElement('br'), inspectBtn, snapshotEl);
      refresh();
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy & inspect', [
      ['value', 'test-hook-payload'],
      ['show-count', true],
    ]),
);
