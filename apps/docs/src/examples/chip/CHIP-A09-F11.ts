import type { WarChip } from '@warlockcode/warui';
import {
  chip,
  chipExample,
  chipSource,
  choice,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A09-F11',
    title: 'Deterministic output and fake time',
    description:
      'Supports fixed-locale for identical number formatting across environments and an injectable fake clock (createChipFakeClock) so timer delays, event timestamps and render durations are completely repeatable.',
    expectedBehavior:
      'Advancing the fake clock produces exact timestamps and deterministic tooltip opening across every machine.',
    controls: [
      {
        name: 'time',
        label: 'Clock advance (ms)',
        type: 'number',
        default: 300,
        min: 0,
        max: 2000,
      },
      choice('fixedLocale', 'Fixed locale', 'de-DE', ['de-DE', 'en-US', 'fr-FR']),
    ],
    async render(target, { time, fixedLocale }) {
      const { createChipFakeClock } = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const clock = createChipFakeClock(1000);
      const el = chip(doc, '', [
        ['label', 'Requests'],
        ['variant', 'filter'],
        ['count', '1234567'],
        ['count-max', '10000000'],
        ['fixed-locale', String(fixedLocale)],
      ]) as WarChip;
      el.clock = clock;
      const info = readout(doc, '');
      target.append(row(doc, el), info);
      await el.updateComplete;
      clock.tick(Math.max(0, Number(time) || 0));
      el.click();
      await el.updateComplete;
      const shownCount =
        el.shadowRoot?.querySelector('[part="count"]')?.textContent?.trim() ??
        '';
      info.textContent = `fixedLocale: ${el.effectiveLocale} · count: ${shownCount} · clock.now(): ${clock.now()} ms · lastEventAt: ${el.eventLog.at(-1)?.at ?? 0} ms`;
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Requests'],
      ['count', '1234567'],
      ['fixed-locale', 'de-DE'],
    ]),
);
