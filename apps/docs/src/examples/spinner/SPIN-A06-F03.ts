import {
  card,
  choice,
  panel,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

const PART_SKINS: Readonly<Record<string, string>> = {
  default: '',
  'neon-ring': `
    .part-scope war-spinner::part(indicator) {
      filter: drop-shadow(0 0 6px var(--war-color-primary));
    }
    .part-scope war-spinner::part(track) {
      stroke: var(--war-color-border-subtle);
      stroke-dasharray: 4 4;
    }
    .part-scope war-spinner::part(label) {
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }
  `,
  'minimal-track': `
    .part-scope war-spinner::part(track) {
      opacity: 0.15;
    }
    .part-scope war-spinner::part(progress-arc) {
      stroke-linecap: butt;
    }
    .part-scope war-spinner::part(cancel-button) {
      border-radius: var(--war-radius-full);
    }
  `,
  'frosted-card': `
    .part-scope war-spinner::part(base) {
      padding: var(--war-space-sm);
      border-radius: var(--war-radius-lg);
      background: color-mix(in srgb, var(--war-color-primary) 10%, var(--war-color-surface));
    }
    .part-scope war-spinner::part(overlay) {
      backdrop-filter: blur(6px);
    }
    .part-scope war-spinner::part(label) {
      color: var(--war-color-primary);
    }
  `,
};

export default spinnerExample(
  {
    featureId: 'SPIN-A06-F03',
    title: 'CSS Shadow Parts styling',
    description:
      'Exposes `::part(base)`, `::part(indicator)`, `::part(track)`, `::part(progress-arc)`, `::part(label)`, `::part(overlay)`, and `::part(cancel-button)` for external styling.',
    expectedBehavior:
      'Selecting a skin applies external `::part()` CSS rules cleanly while keeping ARIA attributes and focus rings intact.',
    controls: [
      choice('skin', 'CSS Part skin', 'neon-ring', [
        'default',
        'neon-ring',
        'minimal-track',
        'frosted-card',
      ]),
    ],
    render(target, { skin }) {
      const doc = target.ownerDocument;
      const scope = doc.createElement('div');
      scope.className = 'part-scope';
      const css = PART_SKINS[String(skin)] ?? '';
      if (css) {
        const style = doc.createElement('style');
        style.textContent = css;
        scope.append(style);
      }
      scope.append(
        card(
          doc,
          spinner(doc, [
            ['size', 'xl'],
            ['determinate', true],
            ['value', '68'],
            ['show-value', true],
            ['cancelable', true],
            ['label', 'Part styled'],
            ['label-placement', 'bottom'],
          ]),
        ),
      );
      target.append(panel(doc, scope));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['size', 'xl'],
      ['determinate', true],
      ['value', '68'],
      ['cancelable', true],
      ['label', 'Part styled'],
      ['label-placement', 'bottom'],
    ]),
);
