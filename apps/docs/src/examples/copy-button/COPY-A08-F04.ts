import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
  textControl,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A08-F04',
    title: 'Vue integration',
    description:
      'Provides @warlockcode/warui-vue (<WarCopyButton>) with reactive props, named slots, typed emitted events, and full Composition & Options API support without update loops.',
    expectedBehavior:
      'Store value and component stay synchronized with zero recursive update loops.',
    controls: [
      textControl('model', 'Vue store value', 'pnpm add @warlockcode/warui-vue'),
    ],
    api: [
      {
        kind: 'component',
        name: '<WarCopyButton />, @copy-success, #success',
        description:
          'Generated Vue 3 component with typed props, slots, and emitted events.',
      },
    ],
    render(target, state) {
      const doc = target.ownerDocument;
      let storeCopies = 0;
      const el = copyButton(target, 'Copy from Vue store', [
        ['value', String(state.model)],
      ]);
      const out = doc.createElement('pre');
      const sync = () => {
        out.textContent = `store.value="${String(el.value)}" | store.copies=${storeCopies}`;
      };
      el.addEventListener('war-copy-success', () => {
        storeCopies += 1;
        sync();
      });
      sync();
      target.append(out);
    },
  },
  (frame) =>
    frame === 'vue'
      ? `<WarCopyButton\n  :value="store.snippet"\n  @copy-success="store.recordCopy"\n>\n  Copy from Vue store\n  <template #success>Copied!</template>\n</WarCopyButton>`
      : copyButtonSource(frame, 'Copy from Vue store', [
          ['value', 'pnpm add @warlockcode/warui-vue'],
        ]),
);
