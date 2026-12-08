import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';
import {
  createIconButtonBatcher,
  frameBudget,
  type WarIconButton,
} from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A09-F01',
    title: 'Rendering cost and frame budget',
    description:
      'Writes are batched into one render; the budget is 16.7 ms per frame.',
    expectedBehavior: 'Frame time stays within the budget.',
    controls: [number('updates', 'Updates per frame', 50, 1, 500)],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['toggle', true],
      ]) as HTMLElement & WarIconButton;
      const log = readout(doc, '');
      const batch = createIconButtonBatcher(btn);
      const t0 = performance.now();
      for (let i = 0; i < Number(v.updates); i += 1)
        batch.set({ label: `Pin ${i}` });
      void Promise.resolve().then(() => {
        const r = frameBudget([performance.now() - t0]);
        log.textContent = `flushes=${batch.flushes} frame=${r.average.toFixed(2)}ms ok=${String(r.ok)}`;
      });
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['icon', 'star'],
      ['toggle', true],
    ]),
);
