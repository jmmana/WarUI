import {
  check,
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

const FIXED: readonly (readonly [string, string | true])[] = [
  ['icon', '✉'],
  ['badge', '3'],
];
/** Control name, attribute name, control kind. `x@c` applies to the container. */
const MAP: readonly (readonly [string, string, string])[] = [
  ['dir', 'dir@c', 'choice'],
  ['gap', 'gap', 'number'],
];
const LABEL = 'Inbox';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A07-F11',
    title: 'Logical icon and badge gap',
    description:
      '--war-togg-gap spaces icon, label and badge the same in both directions.',
    expectedBehavior:
      'Spacing mirrors with dir and collapses for absent parts.',
    controls: [
      choice('dir', 'Direction', 'ltr', ['ltr', 'rtl', 'auto']),
      {
        name: 'gap',
        label: 'Gap (px)',
        type: 'number',
        default: 8,
        min: 1,
        max: 500,
      },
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
    toggleButtonSource(frame, 'Inbox', [
      ['icon', '✉'],
      ['badge', '3'],
    ]),
);
