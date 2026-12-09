import {
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A04-F09',
    title: 'Compact and spacious toolbar spacing',
    description:
      'density compact or spacious sets the padding, and a wrapping group keeps an even row rhythm.',
    expectedBehavior: 'Narrow the window: buttons wrap with even gaps.',
    controls: [
      choice('density', 'Density', 'compact', ['compact', 'spacious']),
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      const g = doc.createElement('war-toggle-group');
      g.setAttribute('wrap', '');
      for (const name of [
        'Bold',
        'Italic',
        'Underline',
        'Strike',
        'Code',
        'Link',
      ])
        g.append(toggleButton(doc, name, [['density', String(v.density)]]));
      target.append(g);
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', [['density', 'compact']]),
);
