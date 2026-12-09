import {
  buttonGroupExample,
  check,
  choice,
  groupOf,
  groupSource,
} from '../../lib/button-group-example.js';

const labels = ['Alpha', 'Beta', 'Gamma'] as const;

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A06-F05',
    title: 'Exposed parts',
    description:
      'Exposes group, header, label, button, trigger, clear, separator, indicator, panel, tooltip and empty as named CSS parts.',
    expectedBehavior:
      'Selecting a part styles only that named shadow part from outside without touching internals.',
    controls: [
      choice('partName', 'Part', 'group', [
        'group',
        'label',
        'button',
        'separator',
      ]),
      check('accent', 'Accent style', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const wrap = doc.createElement('div');
      const partName = String(values.partName ?? 'group');
      const accent = values.accent === true;
      const style = doc.createElement('style');
      if (accent) {
        style.textContent = `
          war-button-group[data-part-demo]::part(${partName}) {
            outline: 2px dashed var(--war-color-primary);
            outline-offset: 2px;
          }
        `;
      }
      const group = groupOf(doc, labels, [
        ['label', 'Parts preview'],
        ['mode', 'single'],
        ['value', 'Alpha'],
        ['clearable', true],
        ['separator', 'all'],
        ['data-part-demo', ''],
      ]);
      wrap.append(style, group);
      target.append(wrap);
    },
  },
  (frame) =>
    groupSource(frame, labels, [
      ['label', 'Parts preview'],
      ['mode', 'single'],
      ['value', 'Alpha'],
      ['clearable', true],
      ['separator', 'all'],
    ]),
);
