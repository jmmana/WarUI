import {
  check,
  chip,
  chipExample,
  chipSource,
  logOf,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A08-F02',
    title: 'React integration',
    description:
      'The generated WarChip React wrapper maps props to properties, exposes the underlying element via forwardRef, and delivers typed CustomEvents to onChange and onClick in controlled or uncontrolled mode.',
    expectedBehavior:
      'Clicking the chip updates the React state panel in controlled mode or lets the chip manage its own selected state in uncontrolled mode.',
    controls: [check('controlled', 'Controlled mode', true)],
    api: [
      {
        kind: 'component',
        name: '<WarChip />, onChange',
        description:
          'Generated React wrapper with forwardRef and typed CustomEvent callbacks.',
      },
    ],
    async render(target, { controlled }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'React Filter'],
        ['variant', 'filter'],
        ['value', 'react-filter'],
      ]) as InstanceType<typeof m.WarChip>;
      let reactSelected = false;
      const stateLine = readout(doc);
      const log = logOf(doc, 4);

      const syncReadout = (): void => {
        stateLine.textContent = `mode: ${controlled ? 'controlled' : 'uncontrolled'} | React state: ${String(reactSelected)} | chip.selected: ${String(el.selected)}`;
      };

      m.listenChip(el, 'war-change', (event) => {
        log.add(`onChange -> selected=${String(event.detail.selected)}`);
        if (controlled) {
          reactSelected = event.detail.selected;
          el.selected = reactSelected;
        }
        syncReadout();
      });

      target.append(row(doc, el), stateLine, log.element);
      await el.updateComplete;
      syncReadout();
    },
  },
  (frame) => {
    const base = chipSource(frame, '', [
      ['label', 'React Filter'],
      ['variant', 'filter'],
      ['value', 'react-filter'],
    ]);
    return frame === 'react'
      ? `// const [selected, setSelected] = useState(false);\n<WarChip label="React Filter" variant="filter" selected={selected} onChange={(e) => setSelected(e.detail.selected)} />`
      : base;
  },
);
