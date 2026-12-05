import {
  buttonGroupExample,
  check,
  richGroup,
  richSource,
  when,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['List', [['value', 'list']]],
  ['Board', [['value', 'board']]],
  ['Grid', [['value', 'grid'], ['disabled', true]]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A05-F09',
    title: 'High contrast and forced colours',
    description:
      'Uses CSS system colours and non-colour check markers so borders, focus, disabled, and selection states remain clear.',
    expectedBehavior:
      'Toggling forced-colors preview applies system Highlight/CanvasText/GrayText tokens while keeping check markers visible.',
    controls: [check('forcedColors', 'Forced colours preview', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'View layout'],
        ['mode', 'single'],
        ['value', 'list'],
        ['indicator', 'check'],
        ['separator', 'all'],
        ...when('forced-colors', values.forcedColors !== false),
      ]);
      target.append(group);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'View layout'],
      ['mode', 'single'],
      ['value', 'list'],
      ['indicator', 'check'],
      ['forced-colors', true],
    ]),
);
