import {
  check,
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

const FIXED: readonly (readonly [string, string | true])[] = [
  ['aria-label', 'Dark mode'],
];
/** Control name, attribute name, control kind. `x@c` applies to the container. */
const MAP: readonly (readonly [string, string, string])[] = [
  ['locale', 'locale', 'choice'],
  ['pressed', 'default-pressed', 'check'],
];
const LABEL = 'Dark mode';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A07-F12',
    title: 'Localized helper labels',
    description:
      'Explicit label and aria-label survive locale changes while state text localizes.',
    expectedBehavior:
      'The label is stable and the spoken state follows the locale.',
    controls: [
      choice('locale', 'Locale', 'de', ['en', 'es', 'fr', 'de', 'ar', 'ja']),
      check('pressed', 'Pressed', false),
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
  (frame) =>
    toggleButtonSource(frame, 'Dark mode', [['aria-label', 'Dark mode']]),
);
