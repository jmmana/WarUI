import { toolingExample } from '../../lib/tooling-example.js';

export default toolingExample({
  featureId: 'BUTT-A12-F18',
  title: 'Evergreen browser support matrix with live feature detection',
  description:
    'The last two major versions of Chromium, Firefox and Safari are targeted; this checks yours.',
  tag: 'war-button',
  markup: '<war-button>Check this browser</war-button>',
  code: "'attachInternals' in HTMLElement.prototype;",
  actions: [
    [
      'Detect features',
      (element) => {
        const view = element.ownerDocument.defaultView!;
        const checks: [string, boolean][] = [
          ['Custom elements', 'customElements' in view],
          ['Shadow DOM', 'attachShadow' in view.Element.prototype],
          [
            'Form-associated elements',
            'attachInternals' in view.HTMLElement.prototype,
          ],
          [':focus-visible', !!view.CSS?.supports('selector(:focus-visible)')],
          [
            'color-mix()',
            !!view.CSS?.supports('color', 'color-mix(in srgb, red, blue)'),
          ],
        ];
        return checks
          .map(([name, ok]) => `${ok ? 'yes' : 'NO '}  ${name}`)
          .join('\n');
      },
    ],
  ],
});
