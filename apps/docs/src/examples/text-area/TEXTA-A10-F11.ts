import {
  getTextAreaCdnUrl,
  WAR_TEXT_AREA_BUNDLE_MODULES,
} from '@warlockcode/warui';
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
    featureId: 'TEXTA-A10-F11',
    title: 'Lazy loading and bundlers',
    description:
      'Tree-shakeable per-feature helper modules (`sideEffects` limited to element registration), dynamic `loadWarTextArea()` import, and CDN URL helpers (`esm.sh`, `unpkg`, `jsdelivr`).',
    expectedBehavior:
      'Selecting feature modules updates the estimated bundle size readout and shows the corresponding CDN ES module import path.',
    controls: [
      choice('features', 'Features', 'core', [
        'core',
        'core+editing',
        'core+editing+collaboration',
        'full',
      ]),
    ],
    render(target, { features }) {
      const doc = target.ownerDocument;
      const selected = String(features);
      const activeIds =
        selected === 'core'
          ? new Set(['core'])
          : selected === 'core+editing'
            ? new Set(['core', 'editing'])
            : selected === 'core+editing+collaboration'
              ? new Set(['core', 'editing', 'collaboration'])
              : new Set(WAR_TEXT_AREA_BUNDLE_MODULES.map((m) => m.id));

      const included = WAR_TEXT_AREA_BUNDLE_MODULES.filter((m) =>
        activeIds.has(m.id),
      );
      const totalKb = included.reduce((sum, m) => sum + m.estimatedKb, 0);

      const el = textArea(doc, '', [
        ['label', 'Lazy-loaded WarTextArea'],
        ['placeholder', 'Core bundle stays minimal'],
      ]);

      const sizeReadout = readout(
        doc,
        `Estimated bundle: ${totalKb} kB (${included.map((m) => m.id).join(', ')})`,
      );
      const cdnReadout = readout(
        doc,
        `CDN: ${getTextAreaCdnUrl({ cdn: 'esm.sh', version: 'latest' })}`,
      );

      target.append(stack(doc, el, sizeReadout, cdnReadout));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Lazy-loaded WarTextArea'],
      ['placeholder', 'Core bundle stays minimal'],
    ]),
);
