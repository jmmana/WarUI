import type { WarTextArea } from '@warlockcode/warui';
import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A11-F11',
    title: 'Deterministic output and fake time',
    description:
      'Produces identical timestamps, counts, and formatted numbers across environments using an injected `clock` function and `fixedLocale`.',
    expectedBehavior:
      'Selecting a simulated clock offset produces repeatable version and date formatting across machines.',
    controls: [
      choice('time', 'Fake clock time', '2026-01-15T12:00:00Z', [
        '2026-01-15T12:00:00Z',
        '2026-06-01T18:30:00Z',
      ]),
    ],
    render(target, { time }) {
      const doc = target.ownerDocument;
      const epoch = Date.parse(String(time));
      const el = textArea(doc, '', [
        ['label', 'Deterministic field'],
        ['fixed-locale', 'en-US'],
        ['date', String(time)],
        ['time-zone', 'UTC'],
        ['show-count', true],
        ['value', '12345 characters deterministic test'],
      ]) as WarTextArea;
      el.clock = () => epoch;

      const info = readout(doc, '');
      void el.saveVersion('deterministic-snap').then((ver) => {
        info.textContent = `clock=${ver.timestamp} | formattedDate="${el.formattedDate ?? ''}" | formattedNum="${el.formatNumber(12345.67)}"`;
      });
      target.append(stack(doc, el, info));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Deterministic field'],
      ['fixed-locale', 'en-US'],
      ['date', '2026-01-15T12:00:00Z'],
      ['time-zone', 'UTC'],
    ]),
);
