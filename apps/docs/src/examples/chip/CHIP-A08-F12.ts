import {
  chip,
  chipExample,
  chipSource,
  choice,
  logOf,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A08-F12',
    title: 'Testing utilities per framework',
    description:
      'setChipData, interactWithChip, and readChip drive and inspect any WarChip through its public API and accessible state without touching internal shadow DOM selectors.',
    expectedBehavior:
      'Choosing a test helper runs it against the live chip and logs the resulting state or event detail.',
    controls: [
      choice('helper', 'Helper', 'interactWithChip', [
        'setChipData',
        'interactWithChip',
        'readChip',
      ]),
    ],
    api: [
      {
        kind: 'function',
        name: 'setChipData, interactWithChip, readChip',
        description:
          'Framework-agnostic headless testing helpers using public properties and accessible state.',
      },
    ],
    async render(target, { helper }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'Test Target'],
        ['variant', 'filter'],
        ['value', 'target'],
      ]) as InstanceType<typeof m.WarChip>;
      const log = logOf(doc, 4);
      target.append(row(doc, el), log.element);
      await el.updateComplete;

      if (helper === 'setChipData') {
        await m.setChipData(el, {
          label: 'Updated Target',
          selected: true,
        });
        log.add(
          `setChipData -> ${JSON.stringify(m.readChip(el))}`,
        );
      } else if (helper === 'interactWithChip') {
        const result = m.interactWithChip(el, 'toggle');
        log.add(`interactWithChip(toggle) -> ${JSON.stringify(result)}`);
      } else {
        log.add(`readChip -> ${JSON.stringify(m.readChip(el))}`);
      }
    },
  },
  (frame) => {
    const base = chipSource(frame, '', [
      ['label', 'Test Target'],
      ['variant', 'filter'],
      ['value', 'target'],
    ]);
    return frame === 'html'
      ? `${base}\n// await setChipData(chip, { selected: true }); interactWithChip(chip, 'toggle'); readChip(chip);`
      : base;
  },
);
