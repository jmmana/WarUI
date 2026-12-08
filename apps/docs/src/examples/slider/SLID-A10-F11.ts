import {
  estimateSliderBundleSize,
  loadWarSlider,
  type WarSlider,
  type WarSliderFeatureKey,
} from '@warlockcode/warui';
import {
  choice,
  preformatted,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

const FEATURE_PRESETS: Readonly<Record<string, readonly WarSliderFeatureKey[]>> = {
  'core-only': ['core'],
  'core+model': ['core', 'model'],
  'core+i18n+theme': ['core', 'model', 'i18n', 'theme'],
  all: ['core', 'model', 'i18n', 'theme', 'integrations', 'testing'],
};

export default sliderExample(
  {
    featureId: 'SLID-A10-F11',
    title: 'Lazy loading and bundlers',
    description:
      'Supports dynamic import(), side-effect-free feature modules, tree-shaking, and CDN ESM entrypoints while keeping labels accessible during loading.',
    expectedBehavior:
      'Selecting feature subsets updates the tree-shaken bundle-size estimate.',
    controls: [
      choice('features', 'Loaded features', 'core-only', [
        'core-only',
        'core+model',
        'core+i18n+theme',
        'all',
      ]),
    ],
    render(target, { features }) {
      const doc = target.ownerDocument;
      const selected = FEATURE_PRESETS[String(features)] ?? ['core'];
      const estimate = estimateSliderBundleSize(selected);

      const el = slider(doc, '', [
        ['label', 'Lazy-loaded control'],
        ['min', '0'],
        ['max', '100'],
        ['value', '50'],
        ['show-value', true],
      ]) as WarSlider;

      const out = readout(
        doc,
        `Estimated footprint: ${(estimate.totalBytes / 1024).toFixed(1)} KB (${estimate.treeShakenPercent}% tree-shaken)`,
      );
      const list = preformatted(
        doc,
        estimate.modules
          .map(
            (m) =>
              `${m.key}: ${m.entrypoint} (sideEffects=${m.sideEffects}, ~${m.approxBytes} B)`,
          )
          .join('\n'),
      );
      void loadWarSlider().then(() => {
        out.textContent = `Loaded lazily · ${(estimate.totalBytes / 1024).toFixed(1)} KB (${estimate.treeShakenPercent}% tree-shaken)`;
      });

      target.append(stack(doc, el, list, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Lazy-loaded control'],
      ['min', '0'],
      ['max', '100'],
      ['value', '50'],
      ['show-value', true],
    ]),
);
