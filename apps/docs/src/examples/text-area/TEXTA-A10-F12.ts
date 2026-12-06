import {
  warTextAreaTestUtils,
  type WarTextArea,
} from '@warlockcode/warui';
import {
  actions,
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A10-F12',
    title: 'Testing utilities per framework',
    description:
      'Framework-agnostic and per-framework testing utilities (`warTextAreaTestUtils`) locate elements by accessible label, set data, run interactions, and assert state without internal selectors.',
    expectedBehavior:
      'Running the selected helper executes the action through accessible queries and logs the resulting state snapshot.',
    controls: [
      choice('helper', 'Helper', 'type', [
        'type',
        'paste',
        'setData',
        'clear',
        'reset',
      ]),
    ],
    render(target, { helper }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Testable notes'],
        ['default-value', 'Initial draft'],
        ['value', 'Initial draft'],
        ['clearable', true],
      ]) as WarTextArea;

      const log = readout(doc, 'Click "Run helper" to execute warTextAreaTestUtils');

      const bar = actions(doc, [
        {
          label: 'Run helper',
          onClick: () => {
            void (async () => {
              const found = warTextAreaTestUtils.findByLabel(
                target,
                'Testable notes',
              );
              const kind = String(helper);
              const state =
                kind === 'paste'
                  ? await warTextAreaTestUtils.interact(found, {
                      type: 'paste',
                      text: ' + pasted',
                    })
                  : kind === 'setData'
                    ? await warTextAreaTestUtils.setData(found, {
                        value: 'Set via setData()',
                        hint: 'Updated cleanly',
                      })
                    : kind === 'clear'
                      ? await warTextAreaTestUtils.interact(found, {
                          type: 'clear',
                        })
                      : kind === 'reset'
                        ? await warTextAreaTestUtils.interact(found, {
                            type: 'reset',
                          })
                        : await warTextAreaTestUtils.interact(found, {
                            type: 'type',
                            text: 'Typed via helper',
                          });
              log.textContent = `${kind} -> value="${state.value}" dirty=${String(state.dirty)} chars=${state.charCount}`;
            })();
          },
        },
      ]);

      target.append(stack(doc, el, bar, log));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Testable notes'],
      ['default-value', 'Initial draft'],
      ['clearable', true],
    ]),
);
