import {
  action,
  card,
  choice,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A08-F08',
    title: 'Zero-CLS Server-Side Rendering (SSR) & Declarative Shadow DOM',
    description:
      'Executes safely in Node.js, Deno, and Edge SSR environments without referencing window or document at module evaluation, outputting Declarative Shadow DOM <template shadowrootmode="open"> with exact preset dimensions (xs–xl) so CLS = 0.',
    expectedBehavior:
      'Initial SSR HTML renders exact indicator size and ARIA attributes with zero layout shift during client hydration.',
    controls: [choice('size', 'Size preset', 'lg', ['xs', 'sm', 'md', 'lg', 'xl'])],
    api: [
      {
        kind: 'function',
        name: 'renderSpinnerToString, <template shadowrootmode="open">',
        description:
          'Zero-CLS SSR markup generator with Declarative Shadow DOM and localized ARIA attributes.',
      },
    ],
    async render(target, { size }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const html = m.renderSpinnerToString({
        size: String(size),
        variant: 'primary',
        label: 'Loading feed...',
        labelPlacement: 'end',
      });

      const host = doc.createElement('div');
      host.innerHTML = html;
      const el = host.firstElementChild as InstanceType<typeof m.WarSpinner>;

      const pre = doc.createElement('pre');
      pre.style.margin = '0';
      pre.style.fontSize = 'var(--war-font-size-xs)';
      pre.style.whiteSpace = 'pre-wrap';
      pre.style.wordBreak = 'break-all';
      pre.textContent = html;

      const status = paragraph(
        doc,
        `SSR ready: size=${String(size)}, role=${el.getAttribute('role') ?? ''}, CLS=0`,
      );

      const hydrateBtn = action(doc, 'Simulate Client Hydration', () => {
        void el.updateComplete.then(() => {
          status.textContent = `Hydrated in place: size=${el.size}, role=${el.getAttribute('role') ?? ''}, shadowRoot=${String(Boolean(el.shadowRoot))}, CLS=0`;
        });
      });

      target.append(panel(doc, card(doc, el), hydrateBtn, status, pre));
    },
  },
  (frame) =>
    frame === 'html'
      ? `// Server:\nconst html = renderSpinnerToString({ size: 'lg', variant: 'primary', label: 'Loading feed...' });\n${spinnerSource(frame, '', [['size', 'lg'], ['label', 'Loading feed...']])}`
      : spinnerSource(frame, '', [['size', 'lg'], ['label', 'Loading feed...']]),
);
