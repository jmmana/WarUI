import {
  chip,
  chipExample,
  chipSource,
  choice,
  readout,
  row,
} from '../../lib/chip-example.js';

const PRESETS: Record<string, string> = {
  'deep ocean (solid)': 'hsl(224, 64%, 33%)',
  'warm sunlight (light)': 'hsl(50, 98%, 64%)',
  'brand token': 'var(--war-color-primary-container)',
  'deep gradient': 'linear-gradient(135deg, hsl(224, 64%, 33%), hsl(175, 77%, 26%))',
  'low-contrast gradient': 'linear-gradient(90deg, hsl(0, 0%, 0%), hsl(0, 0%, 100%))',
  'invalid script': 'hsl(0, 0%, 0%); background: url(javascript:alert(1))',
};

export default chipExample(
  {
    featureId: 'CHIP-A03-F11',
    title: 'Gradient and custom colours',
    description:
      'The color attribute accepts validated CSS colours, tokens and gradients and automatically picks a high-contrast foreground tone. Low-contrast gradients flag data-low-contrast and emit war-chip-color-contrast; unsafe or invalid values are rejected with war-chip-color-invalid. Print and forced-colours modes reset to safe surfaces.',
    expectedBehavior:
      'Selecting a solid or gradient updates the chip background and picks readable text; an invalid value is rejected safely and logged.',
    controls: [choice('preset', 'Colour', 'deep gradient', Object.keys(PRESETS))],
    render(target, { preset }) {
      const doc = target.ownerDocument;
      const value = PRESETS[String(preset)] ?? 'hsl(224, 64%, 33%)';
      const el = chip(doc, '', [['label', String(preset)]]) as HTMLElement & {
        color?: string;
        colorContrast?: {
          contrastRatio?: number;
          passesAA?: boolean;
          foregroundTone?: string;
        };
      };
      const status = readout(doc, '');
      el.addEventListener('war-chip-color-invalid', (event) => {
        const detail = (event as CustomEvent<{ color: string }>).detail;
        status.textContent = `Rejected invalid color: ${detail.color}`;
      });
      el.addEventListener('war-chip-color-contrast', (event) => {
        const detail = (
          event as CustomEvent<{ contrastRatio: number; passesAA: boolean }>
        ).detail;
        status.textContent = `Low contrast warning: ${detail.contrastRatio}:1 (AA requires 4.5:1)`;
      });
      el.setAttribute('color', value);
      target.append(row(doc, el), status);
      void Promise.resolve().then(() => {
        if (!status.textContent && el.colorContrast) {
          const { contrastRatio, passesAA, foregroundTone } = el.colorContrast;
          status.textContent =
            contrastRatio !== undefined
              ? `Accepted (${foregroundTone} tone, ${contrastRatio}:1, AA ${passesAA ? 'pass' : 'fail'})`
              : 'Accepted custom CSS token colour';
        }
      });
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Deep gradient'],
      ['color', 'linear-gradient(135deg, hsl(224, 64%, 33%), hsl(175, 77%, 26%))'],
    ]),
);
