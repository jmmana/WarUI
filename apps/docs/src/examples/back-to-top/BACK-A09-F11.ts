import {
  createBackToTopFakeClock,
  type WarBackToTop,
} from '@warlockcode/warui';
import {
  backToTop,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A09-F11',
    title: 'Deterministic output and fake time',
    description:
      'Supports injectable fake clocks via clock and deterministic formatting via fixed-locale so animations, delays and number formatting produce identical output across engines.',
    expectedBehavior:
      'Advance fake time or switch fixedLocale; output stays completely deterministic.',
    controls: [
      {
        name: 'timeMs',
        label: 'Fake clock (ms)',
        type: 'number',
        default: 500,
        min: 0,
        max: 5000,
      },
      choice('fixedLocale', 'Fixed locale', 'en-US', ['en-US', 'de-DE', 'fr-FR']),
    ],
    async render(target, { timeMs, fixedLocale }) {
      const doc = target.ownerDocument;
      const clock = createBackToTopFakeClock(0);
      const el = backToTop(doc, '', [
        ['mode', 'inline'],
        ['visible', 'true'],
        ['fixed-locale', String(fixedLocale)],
      ]) as WarBackToTop;
      el.clock = clock;
      clock.tick(Number(timeMs) || 0);
      const status = doc.createElement('p');
      status.setAttribute('role', 'status');
      target.append(el, status);
      await el.updateComplete;
      status.textContent = `clock: ${clock.now()} ms · locale: ${el.effectiveLocale} · sample number: ${el.formatNumber(12345.67)}`;
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['mode', 'inline'],
      ['visible', 'true'],
      ['fixed-locale', 'en-US'],
    ]),
);
