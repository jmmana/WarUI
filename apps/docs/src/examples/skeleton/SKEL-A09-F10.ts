import {
  check,
  choice,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A09-F10',
    title: 'Cross-browser verification',
    description:
      'Shows the capabilities of this browser and the live loading transition.',
    expectedBehavior:
      'Shapes, animations and loading transitions behave the same in Chromium, Firefox and Safari.',
    controls: [
      check('loading', 'loading', true),
      choice('animation', 'animation', 'wave', ['wave', 'pulse', 'none']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [
        ['variant', 'card'],
        ['animation', String(values.animation)],
      ]);
      el.loading = values.loading === true;
      const win = doc.defaultView;
      const report = readout(doc, '');
      report.style.whiteSpace = 'pre';
      void el.updateComplete.then(() => {
        const rows: [string, boolean][] = [
          ['adoptedStyleSheets', Array.isArray(el.shadowRoot?.adoptedStyleSheets)],
          ['constructable CSSStyleSheet', typeof win?.CSSStyleSheet === 'function'],
          ['CSS color-mix()', win?.CSS?.supports?.('color', 'color-mix(in oklab, red, blue)') === true],
          ['prefers-reduced-motion query', typeof win?.matchMedia === 'function'],
          ['aria-busy matches loading', el.getAttribute('aria-busy') === String(el.loading)],
        ];
        report.textContent = rows
          .map(([name, ok]) => `${ok ? 'yes' : 'no '}  ${name}`)
          .join('\n');
      });
      target.append(stack(doc, el, report));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['variant', 'card'],
      ['animation', 'wave'],
      ['loading', true],
    ]),
);
