import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
  textControl,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A08-F02',
    title: 'React integration',
    description:
      'Provides @warlockcode/warui-react (<WarCopyButton />) with typed props, refs, controlled/uncontrolled modes, camelCase event callbacks, and React 18/19 StrictMode safety.',
    expectedBehavior:
      'State updates and onCopySuccess callbacks synchronize cleanly with React component state.',
    controls: [
      toggle('controlled', 'Controlled mode', true),
      textControl('value', 'React state value', 'REACT_API_KEY_DEMO'),
    ],
    api: [
      {
        kind: 'component',
        name: '<WarCopyButton />, onCopySuccess, ref',
        description:
          'Generated React wrapper forwarding refs, slots, and typed event callbacks.',
      },
    ],
    render(target, state) {
      const doc = target.ownerDocument;
      let copiedCount = 0;
      const el = copyButton(target, 'Copy from React state', [
        ['value', String(state.value)],
      ]);
      const panel = doc.createElement('pre');
      const sync = () => {
        panel.textContent = `controlled=${String(state.controlled)} | value="${String(el.value)}" | onCopySuccess calls=${copiedCount}`;
      };
      el.addEventListener('war-copy-success', () => {
        copiedCount += 1;
        sync();
      });
      sync();
      target.append(panel);
    },
  },
  (frame) =>
    frame === 'react'
      ? `<WarCopyButton\n  value={apiKey}\n  variant="outlined"\n  onCopySuccess={(e) => setCopiedCount((c) => c + 1)}\n>\n  Copy from React state\n</WarCopyButton>`
      : copyButtonSource(frame, 'Copy from React state', [
          ['value', 'REACT_API_KEY_DEMO'],
          ['variant', 'outlined'],
        ]),
);
