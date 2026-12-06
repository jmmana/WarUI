import type { WarSlider, WarSliderMuteDetail } from '@warlockcode/warui';
import {
  sliderRatioToVolume,
  type WarSliderVolumeCurve,
} from '@warlockcode/warui';
import {
  actionButton,
  check,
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
    featureId: 'SLID-A06-F01',
    title: 'Audio volume control',
    description:
      'Controls a media element volume with mute toggle, speaker icon, and perceptual curve mapping while staying synced with the player.',
    expectedBehavior:
      'Dragging or toggling mute updates the bound audio element volume perceptually and announces the muted state.',
    controls: [
      choice('volumeCurve', 'Volume curve', 'perceptual', [
        'perceptual',
        'linear',
        'logarithmic',
      ]),
      check('muted', 'Start muted', false),
    ],
    render(target, { volumeCurve, muted }) {
      const doc = target.ownerDocument;
      const curve = String(volumeCurve) as WarSliderVolumeCurve;
      const audio = doc.createElement('audio');
      audio.volume = 0.25;
      audio.muted = Boolean(muted);

      const el = slider(doc, '', [
        ['label', 'Master volume'],
        ['min', '0'],
        ['max', '100'],
        ['volume-curve', curve],
        ['show-value', true],
      ]) as WarSlider;
      el.media = audio;

      const out = readout(doc);
      const refresh = () => {
        const ratio = el.getRawValue() / 100;
        const mapped = sliderRatioToVolume(ratio, curve);
        out.textContent = `Slider: ${el.getRawValue()}% | Audio volume: ${audio.volume.toFixed(3)} (curve=${curve}, mapped=${mapped.toFixed(3)}) | Muted: ${el.muted}`;
      };

      el.addEventListener('war-slider-input', refresh);
      el.addEventListener('war-slider-change', refresh);
      el.addEventListener('war-slider-mute-change', (event) => {
        const detail = (event as CustomEvent<WarSliderMuteDetail>).detail;
        out.textContent = `Mute changed: muted=${detail.muted}, audio.volume=${audio.volume.toFixed(3)}`;
      });

      const externalBtn = actionButton(doc, 'External player 25%', () => {
        audio.volume = 0.25;
        audio.muted = false;
        audio.dispatchEvent(new Event('volumechange'));
        refresh();
      });

      refresh();
      target.append(stack(doc, el, row(doc, externalBtn), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Master volume'],
      ['min', '0'],
      ['max', '100'],
      ['volume-curve', 'perceptual'],
      ['mute-button', true],
      ['show-value', true],
    ]),
);
