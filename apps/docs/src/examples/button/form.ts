import {
  button,
  buttonExample,
  buttonSource,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'form',
    title: 'Button form submit and reset',
    description: 'Use a WarButton to submit or reset a native form.',
    expectedBehavior:
      'Save displays the submitted value. Reset restores the initial input value.',
    controls: [
      {
        name: 'initial',
        label: 'Initial value',
        type: 'text',
        default: 'WarUI',
      },
    ],
    render(target, { initial }) {
      const doc = target.ownerDocument;
      const form = doc.createElement('form');
      const label = doc.createElement('label');
      const input = doc.createElement('input');
      const output = doc.createElement('output');
      input.name = 'value';
      input.defaultValue = String(initial);
      label.append('Name ', input);
      output.setAttribute('aria-label', 'Saved name');
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        output.value = String(
          new FormData(form, event.submitter).get('value') ?? '',
        );
      });
      form.append(
        label,
        button(doc, 'Save', [['type', 'submit']]),
        button(doc, 'Reset', [
          ['type', 'reset'],
          ['variant', 'secondary'],
        ]),
        output,
      );
      target.append(form);
    },
  },
  (frame) => {
    const initial = frame === 'react' ? 'defaultValue' : 'value';
    return [
      '<form action="/" method="get">',
      `  <label>Name <input name="value" ${initial}="WarUI" /></label>`,
      '  ' + buttonSource(frame, 'Save', [['type', 'submit']]),
      '  ' +
        buttonSource(frame, 'Reset', [
          ['type', 'reset'],
          ['variant', 'secondary'],
        ]),
      '</form>',
    ].join('\n');
  },
);
