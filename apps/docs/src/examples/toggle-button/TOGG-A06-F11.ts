import {
  check,
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A06-F11',
    title: 'Disabled visual state',
    description: 'disabled mutes the button and blocks every toggle.',
    expectedBehavior: 'Activation attempts do not change state or the counter.',
    controls: [check('disabled', 'disabled', true)],
    render(target, v) {
      const doc = target.ownerDocument;
      const out = doc.createElement('output');
      let n = 0;
      out.textContent = 'Activations: 0';
      for (const on of [false, true]) {
        const t = toggleButton(doc, on ? 'Pressed' : 'Unpressed', []);
        if (on) t.setAttribute('default-pressed', '');
        if (v.disabled) t.setAttribute('disabled', '');
        t.addEventListener('war-change', () => {
          n += 1;
          out.textContent = `Activations: ${n}`;
        });
        target.append(t);
      }
      target.append(out);
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', [['disabled', true]]),
);
