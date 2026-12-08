import type { WarSlider } from '@warlockcode/warui';
import {
  actionButton,
  check,
  choice,
  preformatted,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A08-F12',
    title: 'Token export and strict style policies',
    description:
      'Exports all base and --war-slider-* tokens with contrast audit data via exportTokens() / exportSliderTokens(), uses CSSOM and constructable stylesheets without inline style attributes, and supports CSP nonces.',
    expectedBehavior:
      'Clicking Export tokens prints plain CSS custom properties and contrast results.',
    controls: [
      choice('theme', 'Theme', 'light', ['light', 'dark', 'high-contrast']),
      check('components', 'Include slider tokens', true),
      check('contrast', 'Include contrast report', true),
    ],
    render(target, { theme, components, contrast }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Strict CSP slider'],
        ['min', '0'],
        ['max', '100'],
        ['value', '60'],
        ['theme', String(theme)],
        ['nonce', 'demo-csp-nonce'],
        ['show-value', true],
      ]) as WarSlider;

      const output = preformatted(doc, 'Click Export tokens to inspect CSS output.');
      const exportBtn = actionButton(doc, 'Export tokens', async () => {
        const { exportSliderTokens } = await import('@warlockcode/warui');
        output.textContent = exportSliderTokens(
          String(theme) as 'light' | 'dark' | 'high-contrast',
          ':root',
          {
            components: Boolean(components),
            contrast: Boolean(contrast),
          },
        );
      });

      target.append(stack(doc, el, exportBtn, output));
    },
  },
  (frame) =>
    `${sliderSource(frame, '', [
      ['label', 'Strict CSP slider'],
      ['min', '0'],
      ['max', '100'],
      ['value', '60'],
      ['nonce', 'csp-nonce'],
    ])}\n/* exportSliderTokens('light', ':root', { components: true, contrast: true }) */`,
);
