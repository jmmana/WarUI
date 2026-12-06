import {
  buttonGroupExample,
  check,
  richGroup,
  richSource,
  when,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Decrement', [['value', 'dec'], ['repeat', true]]],
  ['Reset', [['value', 'reset'], ['confirm', 'Reset value?']]],
  ['Help', [['value', 'help'], ['tooltip', 'Keyboard shortcut: F1']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A05-F07',
    title: 'Pointer-free alternatives',
    description:
      'Provides keyboard alternatives for click, hover tooltips, press-and-hold repeat, and multi-step confirm.',
    expectedBehavior:
      'With pointer-disabled active, every button action remains reachable and operable by keyboard.',
    controls: [check('pointerDisabled', 'Pointer disabled', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Stepper controls'],
        ...when('pointer-disabled', values.pointerDisabled !== false),
      ]);
      const list = doc.createElement('ul');
      list.style.marginBlockStart = '0.5rem';
      void (group as unknown as { updateComplete: Promise<unknown> }).updateComplete.then(
        () => {
          const alts = (
            group as unknown as {
              keyboardAlternatives?: readonly {
                pointerAction: string;
                keyboardAlternative: string;
              }[];
            }
          ).keyboardAlternatives;
          list.replaceChildren(
            ...(alts ?? []).map((alt) => {
              const li = doc.createElement('li');
              li.textContent = `${alt.pointerAction}: ${alt.keyboardAlternative}`;
              return li;
            }),
          );
        },
      );
      target.append(group, list);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Stepper controls'],
      ['pointer-disabled', true],
    ]),
);
