import { evaluateGradientContrast } from '@warlockcode/warui';
import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

const intents = [
  'primary',
  'secondary',
  'neutral',
  'success',
  'warning',
  'danger',
  'info',
];

export default buttonExample(
  {
    featureId: 'BUTT-A01-F07',
    title: 'Gradient variant',
    description:
      'Linear gradient surface derived from the intent or custom start/end stops with worst-case contrast evaluation.',
    expectedBehavior:
      'The gradient updates live, highlights on hover, and reports the worst-case label contrast across both stops.',
    controls: [
      choice('intent', 'Intent', 'primary', intents),
      {
        name: 'gradientFrom',
        label: 'Gradient from',
        type: 'text',
        default: '#2563eb',
      },
      {
        name: 'gradientTo',
        label: 'Gradient to',
        type: 'text',
        default: '#7c3aed',
      },
      {
        name: 'angle',
        label: 'Angle (deg)',
        type: 'number',
        default: 135,
        min: 0,
        max: 360,
      },
      check('showContrast', 'Show contrast readout', true),
    ],
    render(target, { intent, gradientFrom, gradientTo, angle, showContrast }) {
      const doc = target.ownerDocument;
      const from = String(gradientFrom || '').trim();
      const to = String(gradientTo || '').trim();
      const attrs: [string, string][] = [
        ['variant', 'gradient'],
        ['intent', String(intent)],
        ['gradient-angle', String(angle)],
      ];
      if (from) attrs.push(['gradient-from', from]);
      if (to) attrs.push(['gradient-to', to]);
      target.append(button(doc, 'Start free', attrs));

      if (showContrast && from && to) {
        const evalResult = evaluateGradientContrast(from, to, {
          intent: String(intent),
        });
        const info = doc.createElement('div');
        info.style.marginTop = 'var(--war-space-sm)';
        info.style.fontSize = 'var(--war-font-size-sm)';
        info.textContent = evalResult
          ? `Worst-case stop contrast: ${evalResult.worstRatio}:1${evalResult.warning ? ' (below 4.5:1 warning)' : ' (AA pass)'}`
          : 'Invalid gradient color (falling back to intent default)';
        target.append(info);
      }
    },
  },
  (frame) =>
    buttonSource(frame, 'Start free', [
      ['variant', 'gradient'],
      ['intent', 'primary'],
      ['gradient-angle', '135'],
    ]),
);
