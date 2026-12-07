import {
  check,
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A06-F09',
    title: 'Light-DOM slots',
    description:
      'Slots default, icon, pressed-icon, unpressed-icon and suffix project content into fixed regions.',
    expectedBehavior: 'Icons swap with the state and the suffix is optional.',
    controls: [
      check('pressed', 'Pressed'),
      check('suffix', 'Suffix badge', true),
    ],
    render(target, v) {
      const doc = target.ownerDocument;
      const t = toggleButton(doc, 'Star', []);
      t.setAttribute('pressed', String(Boolean(v.pressed)));
      const on = doc.createElement('span');
      on.slot = 'pressed-icon';
      on.textContent = '\u2605';
      const off = doc.createElement('span');
      off.slot = 'unpressed-icon';
      off.textContent = '\u2606';
      t.append(on, off);
      if (v.suffix) {
        const s = doc.createElement('span');
        s.slot = 'suffix';
        s.textContent = '12';
        t.append(s);
      }
      target.append(t);
    },
  },
  (frame) => toggleButtonSource(frame, 'Star', []),
);
