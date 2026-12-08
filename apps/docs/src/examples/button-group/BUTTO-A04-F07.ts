import {
  buttonGroupExample,
  logEvents,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Align left', [['value', 'left'], ['shortcut', 'Mod+1']]],
  ['Bold', [['value', 'bold'], ['shortcut', 'Mod+B']]],
  ['Bring forward', [['value', 'forward'], ['shortcut', 'Alt+F']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A04-F07',
    title: 'Typeahead and shortcuts',
    description:
      'Focuses buttons by typing their first letters or activates them with configured shortcut keys without IME conflicts.',
    expectedBehavior:
      'Typing letters focuses matching buttons; pressing Mod+1, Mod+B or Alt+F triggers the bound button and logs war-button-group-shortcut.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Shortcut actions'],
        ['shortcuts', true],
        ['roving', true],
      ]);
      logEvents(doc, target, group, ['war-button-group-shortcut', 'war-action']);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Shortcut actions'],
      ['shortcuts', true],
      ['roving', true],
    ]),
);
