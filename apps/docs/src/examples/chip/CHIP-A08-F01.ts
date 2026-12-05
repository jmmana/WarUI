import {
  chip,
  chipExample,
  chipSource,
  choice,
  logEvents,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A08-F01',
    title: 'Plain JavaScript usage',
    description:
      'war-chip is a standard custom element whose attributes and properties stay in sync. Events are standard bubbling composed CustomEvents, and cloned or moved nodes keep working with no build step.',
    expectedBehavior:
      'Changing the variant or interacting with the chip updates its properties and logs the standard events it fired.',
    controls: [
      choice('variant', 'Variant attribute', 'filter', [
        'filter',
        'choice',
        'input',
        'suggestion',
      ]),
      choice('tone', 'Tone attribute', 'primary', [
        'primary',
        'success',
        'info',
      ]),
    ],
    api: [
      {
        kind: 'element',
        name: '<war-chip>, addEventListener',
        description:
          'Standard custom element with attribute/property reflection and bubbling composed CustomEvents.',
      },
    ],
    async render(target, { variant, tone }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'Plain JS chip'],
        ['variant', String(variant)],
        ['tone', String(tone)],
        ['value', 'plain-js'],
      ]);
      const syncLine = readout(doc);
      const updateSync = (): void => {
        syncLine.textContent = `property variant=${String((el as { variant?: string }).variant)} | attr tone=${el.getAttribute('tone') ?? ''} | selected=${String((el as { selected?: boolean }).selected)}`;
      };
      el.addEventListener('war-change', updateSync);
      el.addEventListener('war-click', updateSync);
      target.append(row(doc, el), syncLine);
      logEvents(target, el, ['war-click', 'war-change', 'war-remove', 'war-suggest']);
      await (el as { updateComplete?: Promise<unknown> }).updateComplete;
      updateSync();
    },
  },
  (frame) => {
    const base = chipSource(frame, '', [
      ['label', 'Plain JS chip'],
      ['variant', 'filter'],
      ['tone', 'primary'],
      ['value', 'plain-js'],
    ]);
    return frame === 'html'
      ? `${base}\n<script>\n  const chip = document.querySelector('war-chip');\n  chip.addEventListener('war-change', (e) => console.log(e.detail));\n</script>`
      : base;
  },
);
