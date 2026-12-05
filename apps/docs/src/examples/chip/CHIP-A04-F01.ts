import {
  chip,
  chipExample,
  chipSource,
  logEvents,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A04-F01',
    title: 'Value and label separation',
    description:
      'Each chip separates its human-readable label from its machine value and arbitrary data payload. Numbers stringify cleanly and object values move to data while keeping the label as the string key.',
    expectedBehavior:
      'Activating a chip logs its clean machine value and structured data payload independently of the visible label.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const a = chip(doc, '', [
        ['label', 'United States'],
        ['value', 'US'],
        ['clickable', true],
      ]) as HTMLElement & { data?: unknown };
      a.data = { iso: 'US', currency: 'USD' };

      const b = chip(doc, '', [
        ['label', 'Priority 1'],
        ['value', '101'],
        ['clickable', true],
      ]) as HTMLElement & { data?: unknown };
      b.data = { tier: 1, slaHours: 4 };

      const container = row(doc, a, b);
      target.append(container);
      logEvents(target, container, ['war-click']);
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'United States'],
      ['value', 'US'],
      ['clickable', true],
    ]),
);
