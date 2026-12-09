import {
  check,
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A06-F05',
    title: 'CSS Shadow Parts (::part)',
    description:
      'Style base, button, icon, label and badge from outside with ::part().',
    expectedBehavior:
      'The preset restyles sub-parts and the button stays toggleable.',
    controls: [
      choice('preset', 'Preset', 'default', [
        'default',
        'pill',
        'uppercase',
        'badge',
      ]),
    ],
    render(target, v) {
      const doc = target.ownerDocument;
      const style = doc.createElement('style');
      const rules: Record<string, string> = {
        default: '',
        pill: '.parts-demo::part(button) { border-radius: 999px; }',
        uppercase:
          '.parts-demo::part(label) { text-transform: uppercase; letter-spacing: 0.1em; }',
        badge: '.parts-demo::part(badge) { border-radius: 0; }',
      };
      style.textContent = rules[String(v.preset)] ?? '';
      const t = toggleButton(doc, 'Notify', [['badge', '3']]);
      t.classList.add('parts-demo');
      target.append(style, t);
    },
  },
  (frame) => toggleButtonSource(frame, 'Notify', [['badge', '3']]),
);
