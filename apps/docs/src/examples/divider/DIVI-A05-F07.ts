import {
  check,
  divider,
  dividerExample,
  dividerSource,
  readout,
  stage,
  text,
} from '../../lib/divider-example.js';

type Actionable = HTMLElement & {
  keyboardAlternatives: readonly { pointer: string; alternative: string }[];
  toggle(force?: boolean): boolean;
  triggerAction(): void;
};

export default dividerExample(
  {
    featureId: 'DIVI-A05-F07',
    title: 'Pointer-free alternatives',
    description:
      'Every pointer action has a labelled keyboard or method alternative, and each step is announced. Nothing needs precise pointing.',
    expectedBehavior:
      'With the pointer disabled the divider stays fully operable by the buttons below and by keyboard.',
    api: [
      {
        kind: 'property',
        name: 'keyboardAlternatives',
        description: 'Each pointer action with its keyboard path.',
      },
      {
        kind: 'method',
        name: 'triggerAction()',
        description: 'Fires the action without a click.',
      },
    ],
    controls: [check('pointerDisabled', 'Pointer disabled', true)],
    render(target, { pointerDisabled }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Section'],
        ['collapsible', true],
        ['action', 'Go'],
      ]) as Actionable;
      el.style.pointerEvents = pointerDisabled ? 'none' : '';
      const status = readout(doc, 'Result', ['(no action yet)']);
      el.addEventListener('war-divider-interaction', (event) => {
        status.textContent = `Result:\n${(event as CustomEvent<{ type: string }>).detail.type}`;
      });
      const buttons = doc.createElement('div');
      for (const [name, run] of [
        ['Toggle section', () => el.toggle()],
        ['Run action', () => el.triggerAction()],
      ] as const) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.textContent = name;
        button.addEventListener('click', run);
        buttons.append(button);
      }
      const list = readout(
        doc,
        'Alternatives',
        el.keyboardAlternatives.map((a) => `${a.pointer} -> ${a.alternative}`),
      );
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, buttons, status, list),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Section'],
      ['collapsible', true],
      ['action', 'Go'],
    ]),
);
