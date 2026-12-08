import {
  check,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A04-F03',
    title: 'Programmatic focus() and blur()',
    description:
      'focus(options) and blur() reach the inner button across the shadow boundary.',
    expectedBehavior: 'Press the helper buttons to move focus.',
    controls: [check('prevent-scroll', 'Prevent scroll', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      const t = toggleButton(doc, 'Bold', []) as HTMLElement;
      const f = doc.createElement('button');
      f.textContent = 'focus()';
      f.addEventListener('click', () =>
        t.focus({ preventScroll: Boolean(v['prevent-scroll']) }),
      );
      const bl = doc.createElement('button');
      bl.textContent = 'blur()';
      bl.addEventListener('click', () => t.blur());
      target.append(t, f, bl);
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', []),
);
