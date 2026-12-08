import type { WarSlider, WarSliderAnnounceDetail } from '@warlockcode/warui';
import {
  actionButton,
  choice,
  readout,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A07-F04',
    title: 'Screen-reader announcements',
    description:
      'Announces meaningful changes through a single polite live region, groups rapid bursts into one message, and supports configurable verbosity.',
    expectedBehavior:
      'Changing verbosity or triggering a rapid burst logs the single grouped polite announcement.',
    controls: [
      choice('verbosity', 'Announce level', 'normal', [
        'off',
        'minimal',
        'normal',
        'verbose',
      ]),
    ],
    render(target, { verbosity }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Notification level'],
        ['min', '0'],
        ['max', '100'],
        ['value', '30'],
        ['announce-change', true],
        ['announce-level', String(verbosity)],
        ['show-value', true],
      ]) as WarSlider;

      const out = readout(doc, 'Announcement log: none yet');
      el.addEventListener('war-slider-announce', (event) => {
        const detail = (event as CustomEvent<WarSliderAnnounceDetail>).detail;
        out.textContent = `[${detail.level}] "${detail.message}" (grouped=${detail.grouped}, count=${detail.count})`;
      });

      const burstBtn = actionButton(doc, 'Burst +3 steps', () => {
        el.setValue(el.getRawValue() + 1);
        el.setValue(el.getRawValue() + 1);
        el.setValue(el.getRawValue() + 1);
        el.announce();
      });

      target.append(stack(doc, el, row(doc, burstBtn), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Notification level'],
      ['min', '0'],
      ['max', '100'],
      ['value', '30'],
      ['announce-change', true],
      ['announce-level', 'normal'],
      ['show-value', true],
    ]),
);
