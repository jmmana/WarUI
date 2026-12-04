import { alertExample, check, choice } from '../../lib/alert-example.js';

const brand =
  '<svg slot="icon" viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3z"></path></svg>';

export default alertExample({
  featureId: 'ALER-A01-F03',
  title: 'Show, hide or replace the icon',
  description: 'Replace the severity icon with a glyph or a named slot.',
  expectedBehavior:
    'Toggle the icon, switch to a custom mark, or change density. The space beside the text remains reserved.',
  controls: [
    check('show', 'Show icon', true),
    choice('icon', 'Icon source', 'severity', ['severity', 'property', 'slot']),
    choice('density', 'Density', 'comfortable', [
      'compact',
      'comfortable',
      'spacious',
    ]),
  ],
  message: 'A branded alert with a stable message position.',
  attributes: [
    ['severity', 'warning'],
    ['icon-label', 'Featured'],
  ],
  markup: brand,
  configure(alert, _, values) {
    alert.setAttribute('show-icon', String(values.show));
    alert.setAttribute('density', String(values.density));
    if (values.icon !== 'slot') alert.querySelector('[slot="icon"]')?.remove();
    if (values.icon === 'property') alert.setAttribute('icon', '✦');
    if (values.icon === 'severity') alert.removeAttribute('icon-label');
  },
});
