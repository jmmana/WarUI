import type { WarSlider, WarSliderSeekDetail } from '@warlockcode/warui';
import { formatMediaTime } from '@warlockcode/warui';
import {
  actionButton,
  check,
  readout,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A06-F02',
    title: 'Video seek and scrub bar',
    description:
      'Seeks through media with buffered ranges, chapter marks, keyboard seek, and formatted time labels while pausing live updates during drag.',
    expectedBehavior:
      'Dragging scrubs smoothly without jumping back on incoming playback ticks; releasing commits the seek position and active chapter.',
    controls: [check('liveStream', 'Live stream mode', false)],
    render(target, { liveStream }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Playback position'],
        ['min', '0'],
        ['max', '180'],
        ['value', '32'],
        ['seek', true],
        ['show-value', true],
      ]) as WarSlider;
      el.liveStream = Boolean(liveStream);
      el.buffered = [
        { start: 0, end: 95 },
        { start: 110, end: 145 },
      ];
      el.chapters = [
        { time: 0, label: 'Intro' },
        { time: 45, label: 'Verse' },
        { time: 95, label: 'Chorus' },
        { time: 140, label: 'Outro' },
      ];

      let playing = false;
      const out = readout(doc, `Position: ${formatMediaTime(32)} / 3:00`);

      el.addEventListener('war-slider-input', () => {
        out.textContent = `Scrubbing: ${formatMediaTime(el.getRawValue())}`;
      });
      el.addEventListener('war-slider-seek', (event) => {
        const detail = (event as CustomEvent<WarSliderSeekDetail>).detail;
        const chapter = detail.chapter ? ` (${detail.chapter.label})` : '';
        out.textContent = `Seek committed: ${formatMediaTime(detail.time)}${chapter}`;
      });

      const playBtn = actionButton(doc, 'Play / Pause', () => {
        playing = !playing;
        playBtn.textContent = playing ? 'Pause' : 'Play / Pause';
      });

      const timer = setInterval(() => {
        if (!el.isConnected) {
          clearInterval(timer);
          return;
        }
        if (!playing) return;
        const next = (el.getRawValue() + 1) % 181;
        el.pushStreamValue(next);
        out.textContent = `Playing: ${formatMediaTime(el.getRawValue())} / 3:00`;
      }, 1000);

      target.append(stack(doc, el, row(doc, playBtn), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Playback position'],
      ['min', '0'],
      ['max', '180'],
      ['value', '32'],
      ['seek', true],
      ['show-value', true],
    ]),
);
