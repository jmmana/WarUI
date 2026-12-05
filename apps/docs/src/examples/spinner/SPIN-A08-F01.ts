import {
  action,
  card,
  check,
  choice,
  eventLog,
  liveSpinner,
  num,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A08-F01',
    title: 'Plain JavaScript & TypeScript Custom Element API',
    description:
      'Works natively with zero framework dependencies as a W3C Custom Element (<war-spinner>), exposing declarative HTML attributes (size, variant, color, value, spinning, label, mode), typed JS properties, and full HTMLElementTagNameMap definitions.',
    expectedBehavior:
      'Setting attributes or properties updates the spinner synchronously with full TypeScript autocomplete and emits bubbling war-cancel events.',
    controls: [
      num('value', 'Value', 75, 0, 100),
      check('spinning', 'Spinning', true),
      choice('variant', 'Variant', 'primary', [
        'primary',
        'neutral',
        'success',
        'warning',
        'danger',
      ]),
    ],
    api: [
      {
        kind: 'element',
        name: '<war-spinner>, WarSpinner, HTMLElementTagNameMap',
        description:
          'Standard custom element with pre-upgrade property capture, attribute reflection, and typed CustomEvents.',
      },
    ],
    async render(target, { value, spinning, variant }) {
      const doc = target.ownerDocument;
      const el = liveSpinner(doc, [
        ['size', 'lg'],
        ['variant', String(variant)],
        ['determinate', true],
        ['value', String(value)],
        ['cancelable', true],
        ['label', 'Loading records...'],
        ['label-placement', 'end'],
      ]);
      el.spinning = Boolean(spinning);

      const status = paragraph(doc, '');
      const log = eventLog(doc);
      const sync = (): void => {
        status.textContent = `value=${String(el.value)} | spinning=${String(el.spinning)} | attr[variant]=${el.getAttribute('variant') ?? ''} | role=${el.getAttribute('role') ?? ''}`;
      };

      el.addEventListener('war-cancel', (ev) => {
        const detail = (ev as CustomEvent<{ elapsed: number }>).detail;
        log.add(`war-cancel -> elapsed=${String(detail.elapsed)}ms`);
      });

      const moveBtn = action(doc, 'Move Across Containers', () => {
        altBox.append(el);
        sync();
      });
      const altBox = card(doc);

      target.append(panel(doc, card(doc, el), status, moveBtn, altBox, log.element));
      await el.updateComplete;
      sync();
    },
  },
  (frame) => {
    const base = spinnerSource(frame, '', [
      ['size', 'lg'],
      ['variant', 'primary'],
      ['determinate', true],
      ['value', '75'],
      ['label', 'Loading records...'],
    ]);
    return frame === 'html'
      ? `${base}\n<script>\n  const spinner = document.querySelector('war-spinner');\n  spinner.value = 75;\n</script>`
      : base;
  },
);
