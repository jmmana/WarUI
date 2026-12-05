import type { WarChip } from '@warlockcode/warui';
import {
  chip,
  chipExample,
  chipSource,
  choice,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A09-F10',
    title: 'Test hooks and stable selectors',
    description:
      'Exposes stable data-testid selectors on shadow parts, a complete plain-object getState() snapshot and a bounded eventLog. Hooks can be disabled in production via warChipTestHooks.enabled = false.',
    expectedBehavior:
      'Triggering an action updates both the state snapshot and event log without altering accessible names.',
    controls: [
      choice('action', 'Action', 'toggle', ['none', 'toggle', 'pin']),
    ],
    async render(target, { action }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'Inspectable'],
        ['variant', 'filter'],
        ['pinnable', true],
        ['count', '3'],
      ]) as WarChip;
      const snapshot = readout(doc, '');
      target.append(row(doc, el), snapshot);
      await el.updateComplete;
      if (action === 'toggle') el.click();
      else if (action === 'pin')
        el.shadowRoot?.querySelector<HTMLButtonElement>('[part="pin"]')?.click();
      await el.updateComplete;
      const state = el.getState();
      snapshot.textContent = `testid: ${el.shadowRoot?.querySelector('[part="base"]')?.getAttribute('data-testid') ?? 'off'} · selected: ${String(state.selected)} · pinned: ${String(state.pinned)} · events: [${el.eventLog.map((e) => e.type).join(', ')}]`;
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Inspectable'],
      ['variant', 'filter'],
      ['pinnable', true],
    ]),
);
