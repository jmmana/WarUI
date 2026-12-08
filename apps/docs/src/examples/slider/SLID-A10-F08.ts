import type { WarSlider, WarSliderEventMap } from '@warlockcode/warui';
import {
  choice,
  preformatted,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

const EVENT_TYPE_SIGNATURES: Readonly<Record<string, string>> = {
  'war-slider-change':
    'CustomEvent<WarSliderEventDetail> // { value, rawValue, previousValue, previousRawValue, source, cause }',
  'war-slider-input':
    'CustomEvent<WarSliderEventDetail> // { value, rawValue, previousValue, previousRawValue, source, cause }',
  'war-slider-zone-change':
    'CustomEvent<WarSliderZoneChangeDetail> // { zone, previousZone, value, rawValue }',
  'war-slider-hydrate':
    'CustomEvent<WarSliderHydrateDetail> // { value, rawValue, min, max, matched }',
};

export default sliderExample(
  {
    featureId: 'SLID-A10-F08',
    title: 'Typed API and events',
    description:
      'Ships complete TypeScript declarations, HTMLElementEventMap augmentation, slot/part/token unions, and generic adapter types across every framework.',
    expectedBehavior:
      'Selecting an event displays its typed CustomEvent<T> signature and live emitted detail.',
    controls: [
      choice('event', 'Event', 'war-slider-change', [
        'war-slider-change',
        'war-slider-input',
        'war-slider-zone-change',
        'war-slider-hydrate',
      ]),
    ],
    render(target, { event }) {
      const doc = target.ownerDocument;
      const eventName = String(event) as keyof WarSliderEventMap;
      const el = slider(doc, '', [
        ['label', 'Typed slider'],
        ['min', '0'],
        ['max', '100'],
        ['value', '55'],
        ['show-value', true],
      ]) as WarSlider;
      el.zones = [
        { from: 0, to: 50, label: 'Normal', tone: 'success' },
        { from: 50, to: 100, label: 'High', tone: 'warning' },
      ];

      const sig = preformatted(
        doc,
        `el.addEventListener('${eventName}', (e: WarSliderEventMap['${eventName}']) => e.detail)\n${EVENT_TYPE_SIGNATURES[eventName] ?? ''}`,
      );
      const out = readout(doc, `Listening for ${eventName}...`);
      el.addEventListener(eventName, (ev) => {
        out.textContent = `${eventName}: ${JSON.stringify((ev as CustomEvent).detail)}`;
      });

      target.append(stack(doc, el, sig, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Typed slider'],
      ['min', '0'],
      ['max', '100'],
      ['value', '55'],
      ['show-value', true],
    ]),
);
