import {
  chip,
  chipExample,
  chipSource,
  choice,
  logOf,
  row,
} from '../../lib/chip-example.js';

interface AnnounceChip extends HTMLElement {
  announce(message: string): void;
  invalid: boolean;
}

export default chipExample(
  {
    featureId: 'CHIP-A05-F04',
    title: 'Screen-reader announcements',
    description:
      'Changes are queued into a single shared polite live region and bursts within 150 ms are grouped into one concise announcement. announce-level can be off, brief, or verbose.',
    expectedBehavior:
      'Clicking the chip or triggering a burst logs the grouped war-announce message unless verbosity is off.',
    controls: [
      choice('verbosity', 'Verbosity (announce-level)', 'brief', [
        'off',
        'brief',
        'verbose',
      ]),
    ],
    render(target, { verbosity }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['variant', 'filter'],
        ['label', 'Accessibility'],
        ['announce-level', String(verbosity)],
      ]) as AnnounceChip;

      const log = logOf(doc);
      el.addEventListener('war-announce', (event) => {
        const { message } = (event as CustomEvent<{ message: string }>).detail;
        log.add(`war-announce: "${message}"`);
      });

      const burst = doc.createElement('button');
      burst.type = 'button';
      burst.textContent = 'Send burst (3 messages)';
      burst.addEventListener('click', () => {
        el.announce('Filter updated');
        el.announce('3 items match');
        el.announce('3 items match');
        if (verbosity === 'off') {
          log.add('Muted (announce-level="off"): nothing queued');
        }
      });

      target.append(row(doc, el, burst), log.element);
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['variant', 'filter'],
      ['label', 'Accessibility'],
      ['announce-level', 'brief'],
    ]),
);
