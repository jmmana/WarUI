import type { WarTextArea } from '@warlockcode/warui';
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
    featureId: 'TEXTA-A11-F06',
    title: 'Lazy loading of features',
    description:
      'Loads optional modules such as editing tools, version history, and export helpers on demand via `import()`, showing a polite placeholder and falling back cleanly if offline.',
    expectedBehavior:
      'With `lazy` enabled, activating an optional feature loads its module on demand or shows a recoverable offline fallback.',
    controls: [check('lazy', 'Lazy loading enabled', true)],
    render(target, { lazy }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'On-demand editor'],
        ['value', 'Base editor ready immediately'],
        ...(lazy ? [['lazy', true] as const] : []),
        ['emoji-picker', true],
      ]) as WarTextArea;

      const status = readout(doc, `lazy=${String(lazy)} | status=idle`);
      const bar = actions(doc, [
        {
          label: 'Load editing tools',
          onClick: () => {
            void el.loadFeature('editing').then((ok) => {
              status.textContent = `editing loaded=${String(ok)} | state=${JSON.stringify(el.getLazyStatus().editing)}`;
            });
          },
        },
        {
          label: 'Simulate offline failure',
          onClick: () => {
            el.featureLoader = () => Promise.reject(new Error('Network offline'));
            void el.loadFeature('collaboration').then((ok) => {
              status.textContent = `collaboration loaded=${String(ok)} (fallback shown)`;
            });
          },
        },
      ]);

      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'On-demand editor'],
      ['lazy', true],
      ['emoji-picker', true],
    ]),
);
