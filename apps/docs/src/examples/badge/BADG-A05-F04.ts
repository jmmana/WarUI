import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  readout,
  row,
} from '../../lib/badge-example.js';

type Counter = HTMLElement & { text: string; updateComplete: Promise<boolean> };

export default badgeExample(
  {
    featureId: 'BADG-A05-F04',
    title: 'Screen-reader announcements',
    description:
      'With announce, changes to the name are sent to one polite live region. A burst of changes is grouped into one message. announce-level sets the verbosity: concise (the name), verbose (the full description) or off (muted).',
    expectedBehavior:
      'Each burst of changes adds a single message to the log; off adds nothing.',
    controls: [choice('level', 'Verbosity', 'concise', ['off', 'concise', 'verbose'])],
    async render(target, { level }) {
      const doc = target.ownerDocument;
      const el = badge(doc, '', [
        ['text', '1'],
        ['placement', 'top-end'],
        ['announce', true],
        ['announce-level', String(level)],
      ]) as Counter;
      const log = readout(doc, 'announcements:');
      target.append(row(doc, el), log);
      el.addEventListener('war-announce', (event) => {
        log.textContent += `\n"${(event as CustomEvent<{ message: string }>).detail.message}"`;
      });
      await el.updateComplete;
      for (const value of ['2', '3', '4']) {
        el.text = value;
        await el.updateComplete;
      }
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', '1'],
      ['announce', true],
      ['announce-level', 'concise'],
    ]),
);
