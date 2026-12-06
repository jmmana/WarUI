import {
  buttonGroupExample,
  check,
  logEvents,
  richGroup,
  richSource,
  when,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Save', [['value', 'save']]],
  ['Share', [['value', 'share']]],
  ['API Key', [['value', 'secret-key'], ['data-private', true]]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A04-F11',
    title: 'Analytics-free hooks',
    description:
      'Reports plain JSON-serializable interaction events locally to the host while the library sends nothing over the network.',
    expectedBehavior:
      'Clicking buttons emits war-button-group-interaction with plain fields; data-private redacts values and disabled/readonly clicks emit nothing.',
    controls: [check('readonly', 'Read only', false)],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Telemetry-free actions'],
        ['interaction', true],
        ...when('readonly', values.readonly === true),
      ]);
      logEvents(doc, target, group, ['war-button-group-interaction']);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Telemetry-free actions'],
      ['interaction', true],
    ]),
);
