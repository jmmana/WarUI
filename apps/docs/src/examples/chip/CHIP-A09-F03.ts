import type { WarChip } from '@warlockcode/warui';
import {
  check,
  chip,
  chipExample,
  chipSource,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A09-F03',
    title: 'Incremental updates and animation',
    description:
      'Applies incremental changes via updateData() while reusing existing DOM nodes. Animation can be toggled off with animated="false" (respecting reduced motion) and pause()/resume() coalesce burst updates into one render.',
    expectedBehavior:
      'Only changed text updates in place, turning animation off sets data-no-animate, and pausing halts rendering until resumed.',
    controls: [
      {
        name: 'burst',
        label: 'Burst updates',
        type: 'number',
        default: 10,
        min: 1,
        max: 100,
      },
      check('animated', 'Animated', true),
      check('paused', 'Paused', false),
    ],
    async render(target, { burst, animated, paused }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'Live feed'],
        ['count', '1'],
        ['animated', animated ? 'true' : 'false'],
      ]) as WarChip;
      const status = readout(doc, '');
      target.append(row(doc, el), status);
      await el.updateComplete;
      const beforeNode = el.shadowRoot?.querySelector('[part="control"]');
      const rendersBefore = el.perf.renders;
      if (paused) el.pause();
      const total = Math.max(1, Number(burst) || 1);
      for (let i = 1; i <= total; i += 1) {
        void el.updateData({ count: i });
      }
      await el.updateComplete;
      const afterNode = el.shadowRoot?.querySelector('[part="control"]');
      status.textContent = `reusedControl: ${String(beforeNode === afterNode)} · paused: ${String(el.paused)} · animated: ${String(el.animated)} · rendersDelta: ${el.perf.renders - rendersBefore}`;
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Live feed'],
      ['count', '1'],
      ['animated', 'false'],
    ]),
);
