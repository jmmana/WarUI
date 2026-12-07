import {
  check,
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

const FIXED: readonly (readonly [string, string | true])[] = [];
/** Control name, attribute name, control kind. `x@c` applies to the container. */
const MAP: readonly (readonly [string, string, string])[] = [
  ['dir', 'dir@c', 'choice'],
  ['label', 'label', 'choice'],
];
const LABEL = '';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A07-F02',
    title: 'Bidirectional text isolation',
    description:
      'Mixed-script labels are isolated so punctuation does not flip.',
    expectedBehavior: 'Mixed Arabic and Latin labels keep their natural order.',
    controls: [
      choice('dir', 'Direction', 'ltr', ['ltr', 'rtl', 'auto']),
      choice('label', 'Sample label', 'عرض فلاتر SQL', [
        'عرض فلاتر SQL',
        '100% تفعيل',
        '(Beta) عرض',
        'Enable العربية',
      ]),
    ],
    render(target, v) {
      const doc = target.ownerDocument;
      const wrap = doc.createElement('div');
      const attrs: [string, string | true][] = [...FIXED];
      for (const [name, attr, kind] of MAP) {
        const value = v[name];
        const onWrap = attr.endsWith('@c');
        const key = onWrap ? attr.slice(0, -2) : attr;
        if (onWrap) wrap.setAttribute(key, String(value));
        else if (kind === 'check') {
          if (value === true) attrs.push([key, true]);
        } else if (String(value) !== '') attrs.push([key, String(value)]);
      }
      const count = Number(v.count ?? 1);
      const buttons = Array.from(
        { length: Math.min(500, Math.max(1, count)) },
        () => toggleButton(doc, String(v.label ?? LABEL) || 'Bold', attrs),
      );
      const out = doc.createElement('pre');
      const show = (): void => {
        const first = buttons[0];
        out.textContent = [
          `pressed: ${buttons.filter((b) => b.hasAttribute('data-war-pressed') && b.getAttribute('data-war-pressed') === 'true').length} of ${buttons.length}`,
          ...attrs.map(([a, b]) => `${a}=${String(b)}`),
          `data-war-pressed=${first?.getAttribute('data-war-pressed') ?? 'pending'}`,
        ].join('\n');
      };
      for (const b of buttons)
        b.addEventListener('war-change', () => queueMicrotask(show));
      wrap.append(...buttons);
      target.append(wrap, out);
      show();
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', []),
);
