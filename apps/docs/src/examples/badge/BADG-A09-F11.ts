import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A09-F11',
  title: 'Deterministic output and fake time',
  description:
    'fixed-locale wins over every other locale source and clock replaces the time source and timers, so the same input gives the same output in every environment and tests never wait on real time.',
  expectedBehavior: 'The same input gives the same output and timestamps.',
  controls: [
    {
      name: 'time',
      label: 'Fake time (ms)',
      type: 'number',
      default: 1000,
      min: 0,
      max: 100000,
    },
    {
      name: 'locale',
      label: 'Page locale',
      type: 'select',
      default: 'en-US',
      options: [
        { value: 'en-US', label: 'en-US' },
        { value: 'fr-FR', label: 'fr-FR' },
        { value: 'ja-JP', label: 'ja-JP' },
      ],
    },
  ],
  apiName: 'clock, fixedLocale',
  label: '',
  attributes: (v) => [
    ['value', '1234567'],
    ['max', '10000000'],
    ['format', 'locale'],
    ['locale', String(v.locale)],
    ['fixed-locale', 'de-DE'],
  ],
  setup: async (el, v) => {
    let now = Number(v.time);
    el.clock = {
      now: () => now,
      setTimeout: (callback, delay) => globalThis.setTimeout(callback, delay),
      clearTimeout: (handle) => globalThis.clearTimeout(handle as number),
    };
    el.increment();
    now += 250;
    el.increment();
  },
  readout: (el, v) => [
    `shown: ${el.shadowRoot?.querySelector('[part="label"]')?.textContent?.trim()}`,
    `log: ${el.eventLog.map((entry) => `${entry.type}@${entry.at}`).join(', ')}`,
  ],
  sourceAttributes: [
    ['value', '1234567'],
    ['format', 'locale'],
    ['fixed-locale', 'de-DE'],
  ],
  sourceExtra: 'badge.clock = createFakeClock(0);',
});
