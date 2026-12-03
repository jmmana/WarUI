import {
  buttonGroupExample,
  check,
  choice,
  logEvents,
  richGroup,
  richSource,
  when,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [['Save'], ['Fail']];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A03-F07',
    title: 'Async action handling',
    description:
      'An actionHandler that returns a promise shows the busy state, ignores duplicate clicks and reports errors.',
    expectedBehavior:
      'Save succeeds after one second; Fail rejects and marks the button with an error and a message.',
    controls: [check('timeout', 'Time out after 500 ms', false)],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Async actions'],
        ...(values.timeout === true
          ? ([['action-timeout', '500']] as const)
          : []),
      ]);
      (
        group as unknown as {
          actionHandler: (detail: {
            value: unknown;
            signal: AbortSignal;
          }) => Promise<void>;
        }
      ).actionHandler = ({ value }) =>
        new Promise((resolve, reject) =>
          setTimeout(
            () => (value === 'Fail' ? reject(new Error('Failed')) : resolve()),
            1000,
          ),
        );
      logEvents(doc, target, group, ['war-action', 'war-action-settled']);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Async actions'],
      ['action-timeout', '500'],
    ]),
);
