import {
  check,
  chip,
  chipExample,
  chipSource,
  choice,
  logOf,
  pressKey,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A05-F08',
    title: 'Tooltips and hover content',
    description:
      'Tooltip details appear on both focus and hover using role="tooltip" and aria-describedby, persist while hovered, and can be dismissed with Escape. show-on-focus and show-on-hover control triggers individually.',
    expectedBehavior:
      'Focusing or hovering the chip opens the tooltip according to the trigger option; Escape dismisses it without closing surrounding UI.',
    controls: [
      choice('trigger', 'Trigger', 'both', [
        'both',
        'focus-only',
        'hover-only',
      ]),
      check('longContent', 'Long tooltip content', false),
    ],
    render(target, { trigger, longContent }) {
      const doc = target.ownerDocument;
      const tipText = longContent
        ? 'WCAG 1.4.13 requires hover/focus content to be dismissible, hoverable, and persistent until dismissed or unfocused.'
        : 'Keyboard accessible tooltip details';
      const attrs: [string, string | true][] = [
        ['variant', 'filter'],
        ['label', 'Hover or focus me'],
        ['tooltip', tipText],
      ];
      if (trigger === 'hover-only') attrs.push(['show-on-focus', 'false']);
      if (trigger === 'focus-only') attrs.push(['show-on-hover', 'false']);

      const el = chip(doc, '', attrs);
      const log = logOf(doc);
      el.addEventListener('war-chip-tooltip-toggle', (event) => {
        const { open, placement } = (
          event as CustomEvent<{ open: boolean; placement: string }>
        ).detail;
        log.add(`tooltip ${open ? 'open' : 'closed'} (${placement})`);
      });

      const dismiss = doc.createElement('button');
      dismiss.type = 'button';
      dismiss.textContent = 'Dismiss (Escape)';
      dismiss.addEventListener('click', () => pressKey(el, 'Escape'));

      target.append(row(doc, el, dismiss), log.element);
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['variant', 'filter'],
      ['label', 'Hover or focus me'],
      ['tooltip', 'Keyboard accessible tooltip details'],
    ]),
);
