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

const buttons: readonly ButtonSpec[] = [['Save'], ['Export'], ['Share']];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A03-F02',
    title: 'Loading state per button',
    description:
      'Mark one button as loading while its action runs; only that button is blocked and its width stays stable.',
    expectedBehavior:
      'Clicking Save shows a spinner on Save only for two seconds; the other buttons stay usable.',
    controls: [check('all', 'Whole group loading', false)],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Document actions'],
        ...when('loading', values.all === true),
      ]);
      logEvents(doc, target, group, ['war-action', 'war-loading-change']);
      group.addEventListener('war-action', (event) => {
        const index = (event as CustomEvent<{ index: number }>).detail.index;
        const api = group as unknown as {
          setLoading(index: number, on?: boolean): boolean;
        };
        api.setLoading(index, true);
        setTimeout(() => api.setLoading(index, false), 2000);
      });
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Document actions'],
      ['loading', true],
    ]),
);
