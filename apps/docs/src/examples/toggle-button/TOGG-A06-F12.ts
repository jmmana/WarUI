import {
  check,
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A06-F12',
    title: 'Read-only visual state',
    description:
      'readOnly keeps the state visible and focusable while blocking edits; disabled mutes and leaves the tab order.',
    expectedBehavior: 'Read-only blocks edits and counts them.',
    controls: [
      check('read-only', 'readOnly', true),
      check('disabled', 'disabled'),
    ],
    render(target, v) {
      const doc = target.ownerDocument;
      const out = doc.createElement('output');
      out.textContent = 'Blocked attempts: 0';
      let n = 0;
      const t = toggleButton(doc, 'Locked', [['default-pressed', true]]);
      if (v['read-only']) t.setAttribute('read-only', '');
      if (v.disabled) t.setAttribute('disabled', '');
      t.addEventListener('click', () => {
        if (v['read-only'] || v.disabled) {
          n += 1;
          out.textContent = `Blocked attempts: ${n}`;
        }
      });
      target.append(t, out);
    },
  },
  (frame) => toggleButtonSource(frame, 'Locked', [['read-only', true]]),
);
