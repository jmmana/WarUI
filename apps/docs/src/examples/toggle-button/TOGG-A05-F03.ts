import {
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A05-F03',
    title: 'Accessible labelling',
    description:
      'labelled-by names the button from other elements, aria-label is honoured and described-by adds a description.',
    expectedBehavior:
      'A screen reader reads the name and then the description.',
    controls: [
      {
        name: 'description',
        label: 'Description',
        type: 'text',
        default: 'Applies to the selected text',
      },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      const name = doc.createElement('span');
      name.id = 'a11y-name';
      name.textContent = 'Toggle bold';
      const help = doc.createElement('span');
      help.id = 'a11y-help';
      help.textContent = String(v.description);
      const t = toggleButton(doc, 'B', [
        ['labelled-by', 'a11y-name'],
        ['described-by', 'a11y-help'],
      ]);
      target.append(name, ' ', help, ' ', t);
    },
  },
  (frame) =>
    toggleButtonSource(frame, 'Bold', [
      ['labelled-by', 'title-id'],
      ['described-by', 'help-id'],
    ]),
);
