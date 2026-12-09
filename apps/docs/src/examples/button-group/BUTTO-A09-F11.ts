import type { WarButtonGroup } from '@warlockcode/warui';
import {
  buttonGroupExample,
  choice,
  groupOf,
  groupSource,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A09-F11',
    title: 'Deterministic output and fake time',
    description:
      'Supports an injectable fake clock (createButtonGroupFakeClock) and fixed-locale so formatting, tooltips, undo timers and event timestamps are identical in every environment.',
    expectedBehavior:
      'Advancing the fake clock by the same delta always produces identical event timestamps and locale-formatted output.',
    controls: [
      {
        name: 'advance',
        label: 'Clock advance (ms)',
        type: 'number',
        default: 250,
        min: 0,
        max: 5000,
      },
      choice('locale', 'Fixed locale', 'en-US', ['en-US', 'de-DE', 'es-ES']),
    ],
    async render(target, { advance, locale }) {
      const { createButtonGroupFakeClock } = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const clock = createButtonGroupFakeClock(1000);
      const group = groupOf(
        doc,
        ['One', 'Two', 'Three', 'Four', 'Five'],
        [
          ['label', 'Steps'],
          ['mode', 'single'],
          ['max-points', '3'],
          ['fixed-locale', String(locale)],
        ],
      ) as WarButtonGroup;
      group.clock = clock;
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.style.marginBlockStart = '0.5rem';
      target.append(group, out);
      await group.updateComplete;
      clock.tick(Math.max(0, Number(advance) || 0));
      out.textContent = `clock.now(): ${clock.now()} ms · effectiveLocale: ${group.effectiveLocale}`;
    },
  },
  (frame) =>
    groupSource(
      frame,
      ['One', 'Two', 'Three'],
      [
        ['label', 'Steps'],
        ['mode', 'single'],
        ['fixed-locale', 'en-US'],
      ],
    ),
);
