import {
  card,
  choice,
  panel,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

const PRESET_DIMENSIONS: Readonly<Record<string, string>> = {
  xs: '16px (1rem)',
  sm: '24px (1.5rem)',
  md: '32px (2rem)',
  lg: '48px (3rem)',
  xl: '64px (4rem)',
};

export default spinnerExample(
  {
    featureId: 'SPIN-A06-F04',
    title: 'Size presets and stroke scaling',
    description:
      'Provides five balanced size presets (`xs`, `sm`, `md`, `lg`, `xl`) that scale diameter, stroke thickness, and label sizing harmoniously.',
    expectedBehavior:
      'Each preset updates indicator dimensions and proportional stroke/spacing cleanly without closing the ring center on small sizes.',
    controls: [choice('size', 'Size', 'md', ['xs', 'sm', 'md', 'lg', 'xl'])],
    render(target, { size }) {
      const doc = target.ownerDocument;
      const selected = String(size);
      const row = card(
        doc,
        ...(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((preset) =>
          spinner(doc, [
            ['size', preset],
            ['label', preset.toUpperCase()],
            ['label-placement', 'bottom'],
            ['variant', preset === selected ? 'primary' : 'neutral'],
          ]),
        ),
      );
      const readout = doc.createElement('div');
      readout.style.fontSize = 'var(--war-font-size-xs)';
      readout.textContent = `Active preset "${selected}": ${PRESET_DIMENSIONS[selected] ?? '32px (2rem)'}`;
      target.append(panel(doc, row, readout));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['size', 'lg'],
      ['label', 'Loading'],
      ['label-placement', 'bottom'],
    ]),
);
