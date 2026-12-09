import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
  textControl,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A08-F01',
    title: 'Plain JavaScript usage',
    description:
      'Works as a standard custom element with properties, attributes, events and methods, loaded from a script or module without a build step, supporting multiple instances and moved/cloned nodes.',
    expectedBehavior:
      'Changing attributes or properties keeps the element in sync and dispatches standard bubbling war-copy / war-copy-success / war-copy-error CustomEvents.',
    controls: [
      textControl('value', 'Value', 'npm install @warlockcode/warui'),
      choice('size', 'Size', 'md', ['xs', 'sm', 'md', 'lg', 'xl']),
      choice('variant', 'Variant', 'outlined', ['filled', 'outlined', 'ghost']),
    ],
    api: [
      {
        kind: 'element',
        name: '<war-copy-button>, addEventListener',
        description:
          'Standard W3C custom element with attribute/property reflection and standard CustomEvents.',
      },
    ],
    render(target, state) {
      const doc = target.ownerDocument;
      const el = copyButton(target, 'Copy snippet', [
        ['value', String(state.value)],
        ['size', String(state.size)],
        ['variant', String(state.variant)],
      ]);

      const log = doc.createElement('pre');
      log.textContent = `attr[size]=${el.getAttribute('size') ?? ''} | value=${String(el.value)}`;
      for (const name of ['war-copy', 'war-copy-success', 'war-copy-error']) {
        el.addEventListener(name, (ev) => {
          const detail = (ev as CustomEvent).detail;
          log.textContent = `${name}: ${JSON.stringify(detail)}\n${log.textContent ?? ''}`;
        });
      }
      target.append(log);
    },
  },
  (frame) => {
    const base = copyButtonSource(frame, 'Copy snippet', [
      ['value', 'npm install @warlockcode/warui'],
      ['size', 'md'],
      ['variant', 'outlined'],
    ]);
    return frame === 'html'
      ? `${base}\n<script type="module">\n  const btn = document.querySelector('war-copy-button');\n  btn.addEventListener('war-copy-success', (e) => console.log(e.detail));\n</script>`
      : base;
  },
);
